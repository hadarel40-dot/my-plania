"use client";
import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output } from "mediabunny";

/** מתחת לזה הקובץ עולה כמו שהוא (מגבלת הקובץ באחסון היא 50MB) */
const MAX_BYTES = 45 * 1024 * 1024;

/**
 * סרטון מהטלפון שגדול מדי להעלאה (סרטון אייפון של דקה הוא בדרך כלל מאות MB):
 * ממירים בדפדפן ל-1080p, H.264 עם הקול, בקצב שנכנס במגבלה (עד 10Mbps, כמו שאינסטגרם אוהב).
 */
export async function prepUpload(file: File, onProgress?: (p: number) => void): Promise<{ blob: Blob; type: string; ext: string; w?: number; h?: number }> {
  const ext = (file.name.split(".").pop() || "mp4").toLowerCase();
  if (file.size <= MAX_BYTES) return { blob: file, type: file.type || "video/mp4", ext };
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error("אין וידאו בקובץ");
    const duration = await input.computeDuration();
    // קצב לפי האורך: הקובץ כולו (וידאו + קול) נכנס ב-42MB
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
      // הקול נשמר: AAC כשהדפדפן יודע לקודד אותו, אחרת קודק אחר שנתמך ב-MP4
      audio: { bitrate: 128_000 },
    });
    // סרטון דיבור בלי קול לא שווה כלום: עדיף לעצור עם הודעה
    if (conversion.discardedTracks.some((t) => t.track.type === "audio")) throw new Error("הדפדפן לא הצליח לשמור את הקול בהכנת הסרטון. אפשר לנסות סרטון קצר יותר, מתחת לחצי דקה.");
    if (!conversion.isValid) throw new Error(`לא הצלחתי להכין את הסרטון להעלאה (${conversion.discardedTracks.map((t) => t.reason).join(", ")})`);
    if (onProgress) conversion.onProgress = onProgress;
    await conversion.execute();
    const blob = new Blob([target.buffer!], { type: "video/mp4" });
    if (blob.size > 50 * 1024 * 1024) throw new Error("הסרטון ארוך מדי להעלאה. אפשר לחתוך אותו לשני חלקים ולהעלות את שניהם.");
    return { blob, type: "video/mp4", ext: "mp4", w, h };
  } finally {
    input.dispose();
  }
}
