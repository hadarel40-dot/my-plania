"use client";
import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, CustomSource, Input, Mp4OutputFormat, Output } from "mediabunny";

/** מתחת לזה הקובץ עולה כמו שהוא (מגבלת הקובץ באחסון היא 50MB) */
const MAX_BYTES = 45 * 1024 * 1024;

/**
 * ממיר סרטון לקובץ שנכנס במגבלת ההעלאה: 1080p, H.264, בקצב לפי האורך (עד 10Mbps),
 * והקול מועתק כמו שהוא (AAC של האייפון), כי ספארי לא יודע לקודד קול בדפדפן.
 */
async function convertForUpload(input: Input, onProgress?: (p: number) => void) {
  const track = await input.getPrimaryVideoTrack();
  if (!track) throw new Error("אין וידאו בקובץ");
  const duration = await input.computeDuration();
  const bitrate = Math.max(2_500_000, Math.min(10_000_000, Math.floor((42 * 8 * 1024 * 1024) / Math.max(1, duration)) - 160_000));
  const dw = track.displayWidth, dh = track.displayHeight;
  const scale = Math.min(1, 1920 / Math.max(dw, dh), 1080 / Math.min(dw, dh));
  const w = Math.round((dw * scale) / 2) * 2, h = Math.round((dh * scale) / 2) * 2;
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext("2d")!;
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
  const conversion = await Conversion.init({
    input, output,
    video: {
      codec: "avc", bitrate, frameRate: 30, allowTransformationMetadata: false,
      // ציור על קנבס: HDR של אייפון הופך לצבעים רגילים, והסיבוב נשמר
      process: (sample) => { sample.drawWithFit(ctx, { fit: "cover" }); return canvas; },
      processedWidth: w, processedHeight: h,
    },
    audio: {},
  });
  const lost = conversion.discardedTracks.find((t) => t.track.type === "audio");
  if (lost) throw new Error(`הדפדפן לא הצליח לשמור את הקול בהכנת הסרטון (${lost.reason})`);
  if (!conversion.isValid) throw new Error(`לא הצלחתי להכין את הסרטון (${conversion.discardedTracks.map((t) => t.reason).join(", ")})`);
  if (onProgress) conversion.onProgress = onProgress;
  await conversion.execute();
  const blob = new Blob([target.buffer!], { type: "video/mp4" });
  if (blob.size > 50 * 1024 * 1024) throw new Error("הסרטון ארוך מדי להעלאה. אפשר לחתוך אותו לשני חלקים ולהעלות את שניהם.");
  return { blob, w, h, seconds: duration };
}

/** סרטון מהטלפון: אם הוא כבד מדי, ממירים לפני ההעלאה */
export async function prepUpload(file: File, onProgress?: (p: number) => void): Promise<{ blob: Blob; type: string; ext: string; w?: number; h?: number }> {
  const ext = (file.name.split(".").pop() || "mp4").toLowerCase();
  if (file.size <= MAX_BYTES) return { blob: file, type: file.type || "video/mp4", ext };
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  try {
    const r = await convertForUpload(input, onProgress);
    return { blob: r.blob, type: "video/mp4", ext: "mp4", w: r.w, h: r.h };
  } finally { input.dispose(); }
}

const CHUNK = 3 * 1024 * 1024;
async function fetchRange(id: string, start: number, end: number) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(`/api/studio/drive-stream?id=${encodeURIComponent(id)}`, { headers: { range: `bytes=${start}-${end}` }, cache: "no-store" });
      if (!res.ok) throw new Error(`הדרייב החזיר ${res.status}`);
      return { buf: new Uint8Array(await res.arrayBuffer()), total: Number(res.headers.get("content-range")?.split("/")[1] ?? 0) };
    } catch (e) {
      if (attempt >= 3) throw e;
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
}

/**
 * סרטון שלם מהדרייב, מוכן להעלאה (עם הקול): יורד בחתיכות דרך השרת ומומר בדפדפן.
 * מחזיר קובץ רגיל, כך שמכאן הוא עובר באותה דרך כמו סרטון מהטלפון.
 */
export async function driveVideoFile(id: string, name: string, onProgress?: (p: number) => void): Promise<File> {
  const source = new CustomSource({
    getSize: async () => (await fetchRange(id, 0, 0)).total,
    read: async (start, end) => {
      const out = new Uint8Array(end - start);
      for (let p = start; p < end; p += CHUNK) {
        const { buf } = await fetchRange(id, p, Math.min(end, p + CHUNK) - 1);
        out.set(buf.subarray(0, Math.min(buf.length, end - p)), p - start);
      }
      return out;
    },
    prefetchProfile: "network",
    maxCacheSize: 48 * 1024 * 1024,
  });
  const input = new Input({ source, formats: ALL_FORMATS });
  try {
    const r = await convertForUpload(input, onProgress);
    return new File([r.blob], name.replace(/\.[^.]+$/, "") + ".mp4", { type: "video/mp4" });
  } finally { input.dispose(); }
}
