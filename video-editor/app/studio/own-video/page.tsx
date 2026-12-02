"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Film, FolderOpen, Mic, UploadCloud, X } from "lucide-react";
import { ACCOUNTS, CONTENT_TYPES, type Account, type ContentType } from "@/lib/studio/config";
import { db, formatDate, studioCall, todayIL } from "@/lib/studio/client";
import { MEDIA_BUCKET } from "@/lib/supabase/env";
import type { MediaAsset, Timeline } from "@/lib/editor/types";
import { NEUTRAL_LOOK } from "@/lib/editor/types";
import { Btn, Field, PageHead, Panel, Select, inputCls, toast } from "@/components/studio/ui";
import { cn } from "@/lib/utils";
import { logEvent } from "@/lib/telemetry";

const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

interface Picked { file: File; url: string; w: number; h: number; seconds: number }

const isVideo = (f: File) => f.type.startsWith("video/") || /\.(mov|mp4|m4v|hevc|webm)$/i.test(f.name);

/** אורך ומידות של סרטון: קודם דרך נגן הדפדפן (מהיר), ואם הוא לא עונה תוך 12 שניות, דרך קריאה ישירה של הקובץ */
async function meta(file: File): Promise<Picked> {
  const url = URL.createObjectURL(file);
  const viaPlayer = new Promise<Picked>((res, rej) => {
    const v = document.createElement("video");
    v.preload = "metadata"; v.muted = true; v.playsInline = true;
    v.onloadedmetadata = () => (Number.isFinite(v.duration) && v.duration > 0 ? res({ file, url, w: v.videoWidth, h: v.videoHeight, seconds: v.duration }) : rej(new Error("no duration")));
    v.onerror = () => rej(new Error("player error"));
    v.src = url;
    setTimeout(() => rej(new Error("player timeout")), 12_000);
  });
  try {
    return await viaPlayer;
  } catch (e) {
    logEvent("own_reel_meta_fallback", { reason: (e as Error).message, mb: +(file.size / 1048576).toFixed(1), type: file.type });
    const { ALL_FORMATS, BlobSource, Input } = await import("mediabunny");
    const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
    try {
      const track = await input.getPrimaryVideoTrack();
      const seconds = await input.computeDuration();
      if (!track || !(seconds > 0)) throw new Error(`${file.name}: הסרטון לא נקרא`);
      return { file, url, w: track.displayWidth, h: track.displayHeight, seconds };
    } finally { input.dispose(); }
  }
}

interface DriveVideo { id: string; name: string; mimeType: string; createdTime?: string }

/** בחירת סרטון מהדרייב (תיקיית "תוכן"): בלי הבורר של הטלפון, שנתקע עם סרטונים כבדים */
function DriveVideos({ onPick, onClose }: { onPick: (f: DriveVideo) => void; onClose: () => void }) {
  const [list, setList] = useState<DriveVideo[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    studioCall<{ configured: boolean; files: DriveVideo[] }>("drive-files", {})
      .then((r) => { if (!r.configured) throw new Error("הדרייב עוד לא מחובר"); setList(r.files.filter((f) => f.mimeType.startsWith("video/"))); })
      .catch((e) => setError((e as Error).message));
  }, []);
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[#2A2622]/40 backdrop-blur-[2px] sm:items-center sm:p-6" onClick={onClose}>
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-t-3xl bg-[#FFFDFB] p-4 pb-8 shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="סרטון מהדרייב">
        <div className="mb-3 flex items-center justify-between">
          <p className="s-serif text-[20px] text-[#5E1D1D]">סרטון מהדרייב</p>
          <button type="button" aria-label="סגירה" onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-[#F2ECE4]"><X className="size-5" /></button>
        </div>
        <div className="min-h-[200px] overflow-y-auto overscroll-contain">
          {error ? <p className="text-[13px] text-[#8A2B2B]">{error}</p> : !list ? <p className="text-[13px] text-[#6A6158]">טוענת את הדרייב...</p> : !list.length ? <p className="text-[13px] text-[#6A6158]">אין סרטונים בתיקייה.</p> : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {list.slice(0, 90).map((f) => (
                <button key={f.id} type="button" onClick={() => onPick(f)} className="relative aspect-[9/16] overflow-hidden rounded-xl border border-[#E3D9CC] bg-[#F2ECE4]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/api/studio/drive-thumb?id=${f.id}&size=400`} alt={f.name} loading="lazy" className="size-full object-cover" />
                  {f.createdTime && <span className="absolute bottom-1 right-1 rounded-full bg-black/60 px-1.5 text-[10px] font-bold text-white">{f.createdTime.slice(8, 10)}.{f.createdTime.slice(5, 7)}</span>}
                </button>
              ))}
            </div>
          )}
        </div>
        <p className="mt-2 text-[11px] text-[#9A8C85]">הסרטון יורד ומוכן ל-1080p עם הקול. בסרטון של דקה זה לוקח בערך דקה או שתיים.</p>
      </div>
    </div>
  );
}

/**
 * ריל מהסרטונים שלי, בלי עורך: מעלים סרטון אחד או כמה.
 * יש דיבור: הכתוביות נכתבות מהדיבור עצמו (Gemini מקשיב), והקול נשאר.
 * אין דיבור: מכל סרטון נלקח רגע קצר, והטקסט נכתב לפי הרעיון.
 * הריל נכנס ללוח ביום שבחרתי, ונפתח לעיצוב בדשבורד (גרסאות, גופנים, גרפיקה).
 */
export default function UploadReelPage() {
  const router = useRouter();
  const [files, setFiles] = useState<Picked[]>([]);
  const [idea, setIdea] = useState("");
  const [account, setAccount] = useState<Account>("plania.il");
  const [type, setType] = useState<ContentType>("story");
  const [day, setDay] = useState(addDays(todayIL(), 1));
  const [step, setStep] = useState("");
  const [err, setErr] = useState("");
  // היום הפנוי הקרוב כברירת מחדל
  useEffect(() => {
    const days = Array.from({ length: 10 }, (_, i) => addDays(todayIL(), i + 1));
    db().from("studio_items").select("planned_date").eq("account", account).in("planned_date", days).then(({ data }) => {
      const used = new Set((data ?? []).map((x) => x.planned_date as string));
      const free = days.find((d) => !used.has(d) && new Date(`${d}T12:00:00`).getDay() !== 6);
      if (free) setDay(free);
    });
  }, [account]);

  const [reading, setReading] = useState(false);
  const [readMsg, setReadMsg] = useState("");
  const [driveOpen, setDriveOpen] = useState(false);
  const [offerDrive, setOfferDrive] = useState(false);
  useEffect(() => { logEvent("own_reel_open", {}); }, []);
  // הבורר של האייפון לפעמים חוזר בלי קובץ (סרטון ששמור רק ב-iCloud ולא ירד לטלפון): אומרים לה מה לעשות
  const pickOpened = useRef(0);
  const gotFiles = useRef(false);
  useEffect(() => {
    const back = () => {
      if (!pickOpened.current || document.visibilityState !== "visible") return;
      const opened = pickOpened.current;
      setTimeout(() => {
        if (pickOpened.current !== opened || gotFiles.current) return;
        pickOpened.current = 0;
        logEvent("own_reel_pick_empty", {});
        setErr("הטלפון לא העביר את הסרטון. זה קורה בעיקר עם סרטונים ארוכים ששמורים ב-iCloud (עיגול חצי מלא על התמונה הממוזערת). הדרך הבטוחה: להעלות אותו לתיקיית \"תוכן\" בדרייב ולבחור אותו מכאן.");
        setOfferDrive(true);
      }, 6000);
    };
    window.addEventListener("focus", back);
    document.addEventListener("visibilitychange", back);
    return () => { window.removeEventListener("focus", back); document.removeEventListener("visibilitychange", back); };
  }, []);
  const fromDrive = async (f: DriveVideo) => {
    setDriveOpen(false); setErr(""); setOfferDrive(false); setReading(true); setReadMsg("מורידה את הסרטון מהדרייב...");
    const t0 = Date.now();
    logEvent("own_reel_drive", { id: f.id });
    try {
      const { driveVideoFile } = await import("@/lib/studio/upload-prep");
      const file = await driveVideoFile(f.id, f.name, (p) => setReadMsg(`מכינה את הסרטון מהדרייב... ${Math.round(p * 100)}% (להשאיר את המסך פתוח)`));
      const picked = await meta(file);
      setFiles((x) => [...x, picked].slice(0, 20));
      logEvent("own_reel_drive_done", { mb: +(file.size / 1048576).toFixed(1), sec: Math.round((Date.now() - t0) / 1000) });
    } catch (e) {
      const msg = (e as Error).message || "הסרטון לא ירד";
      logEvent("own_reel_drive_failed", { error: msg.slice(0, 300) });
      setErr(`לא הצלחתי להביא את הסרטון מהדרייב: ${msg}`);
    } finally { setReading(false); setReadMsg(""); }
  };
  const pick = async (list: FileList | null) => {
    const all = [...(list ?? [])];
    if (!all.length) return;
    const vids = all.filter(isVideo);
    logEvent("own_reel_pick", { n: all.length, videos: vids.length, mb: vids.map((f) => +(f.size / 1048576).toFixed(1)), type: all.map((f) => f.type) });
    if (!vids.length) { setErr("הקובץ שנבחר הוא לא סרטון"); return; }
    setErr(""); setReading(true);
    // כל סרטון לחוד: סרטון אחד שלא נקרא לא מפיל את השאר
    const got = await Promise.allSettled(vids.map(meta));
    const add = got.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    const bad = got.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
    if (add.length) setFiles((x) => [...x, ...add].slice(0, 20));
    logEvent("own_reel_pick_read", { ok: add.map((f) => ({ sec: +f.seconds.toFixed(1), w: f.w, h: f.h })), bad: got.length - add.length });
    if (bad.length) {
      logEvent("own_reel_pick_failed", { bad: bad.length, error: String(bad[0].reason?.message ?? "").slice(0, 200) });
      setErr(bad.length === vids.length ? "לא הצלחתי לקרוא את הסרטון. אפשר לנסות לבחור אותו שוב, או סרטון אחר." : `${bad.length} מהסרטונים לא נקראו, השאר נוספו.`);
    }
    setReading(false);
  };

  const build = async () => {
    if (!files.length) return toast("בוחרים לפחות סרטון אחד", true);
    setErr("");
    let stage = "listen";
    // שהמסך לא ייכבה באמצע (בטלפון נעול הדפדפן עוצר את ההכנה וההעלאה)
    const lock = await (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request("screen").catch(() => null);
    const t0 = Date.now();
    logEvent("own_reel_start", { files: files.length, mb: files.map((f) => +(f.file.size / 1048576).toFixed(1)), sec: files.map((f) => +f.seconds.toFixed(1)), type: files.map((f) => f.file.type) });
    try {
      // 1. מקשיבים לדיבור (אם יש), על כל הסרטונים ברצף
      setStep("מקשיבה אם מדברים בסרטון...");
      const assets: Record<string, MediaAsset> = {};
      let t = 0;
      const clips = files.map((f, i) => {
        const id = `up-${i}`;
        assets[id] = { id, name: f.file.name, url: f.url, thumbnailUrl: null, duration: f.seconds, width: f.w, height: f.h, origin: "upload" };
        const c = { id: `c${i}`, sourceAssetId: id, assetId: id, in: 0, out: f.seconds, look: NEUTRAL_LOOK, activeVariantId: null, volume: 1 };
        t += f.seconds;
        return c;
      });
      const timeline: Timeline = { fps: 30, aspect: "9:16", clips, captions: [], overlays: [], audio: [] };
      let transcript: { start: number; end: number; text: string }[] = [];
      try {
        const { createGeminiTranscriber } = await import("@/lib/ai/gemini-transcriber");
        const caps = await createGeminiTranscriber().transcribe(timeline, assets, (s) => setStep(s));
        transcript = caps.map((c) => ({ start: c.start, end: c.end, text: c.text })).filter((c) => c.text.trim());
      } catch (e) {
        const msg = (e as Error).message;
        if (/מכסה/.test(msg)) toast(msg, true);
      }
      // 2. מעלים את הסרטונים
      stage = "upload";
      logEvent("own_reel_stage", { stage, transcript: transcript.length });
      const { data: u } = await db().auth.getUser();
      if (!u.user) throw new Error("צריך להתחבר מחדש");
      const uploaded = [];
      for (const [i, f] of files.entries()) {
        const n = files.length > 1 ? ` ${i + 1} מתוך ${files.length}` : "";
        // סרטון כבד (סרטון אייפון של דקה): מכינים אותו קודם ל-1080p באיכות גבוהה, כדי שייכנס במגבלת ההעלאה
        const { prepUpload } = await import("@/lib/studio/upload-prep");
        stage = "prep";
        let logged = 0;
        const prep = await prepUpload(f.file, (p) => {
          setStep(`מכינה את הסרטון${n} להעלאה... ${Math.round(p * 100)}% (להשאיר את המסך פתוח)`);
          if (p >= logged + 0.25) { logged = Math.floor(p * 4) / 4; logEvent("own_reel_prep", { p: logged, sec: Math.round((Date.now() - t0) / 1000) }); }
        });
        stage = "upload";
        logEvent("own_reel_stage", { stage, mb: +(prep.blob.size / 1048576).toFixed(1) });
        setStep(`מעלה את הסרטון${n}... (בערך דקה)`);
        const path = `${u.user.id}/studio/uploads/${Date.now()}-${i}.${prep.ext}`;
        const { error } = await db().storage.from(MEDIA_BUCKET).upload(path, prep.blob, { contentType: prep.type });
        if (error) throw new Error(/maximum allowed size|too large|413/i.test(error.message) ? "הסרטון גדול מדי להעלאה. אפשר לחתוך אותו לשני חלקים ולהעלות את שניהם." : error.message);
        uploaded.push({ path, w: prep.w ?? f.w, h: prep.h ?? f.h, seconds: +f.seconds.toFixed(2) });
      }
      // 3. בונים את הריל (כתוביות, כיתוב), ומשבצים ביום
      stage = "build";
      logEvent("own_reel_stage", { stage });
      setStep(transcript.length ? "כותבת כתוביות מהדיבור וכיתוב לפוסט..." : "בונה את הריל וכותבת טקסט...");
      const { draftId } = await studioCall<{ draftId: string; talking: boolean }>("upload-reel", { account, idea, content_type: type, date: day, clips: uploaded, transcript });
      logEvent("own_reel_done", { sec: Math.round((Date.now() - t0) / 1000) });
      router.push(`/studio/reel?id=${draftId}`);
    } catch (e) {
      const msg = (e as Error).message || "משהו נכשל";
      logEvent("own_reel_failed", { stage, error: msg.slice(0, 300) });
      // ההודעה נשארת על המסך (ולא רק הודעה קופצת שנעלמת)
      setErr(`לא הצלחתי לבנות את הריל: ${msg}`); toast(msg, true); setStep("");
    } finally {
      void lock?.release().catch(() => {});
    }
  };

  const total = files.reduce((n, f) => n + f.seconds, 0);
  return (
    <>
      <PageHead label="יצירה" title="ריל" accent="מהסרטונים שלי" sub="מעלים סרטון אחד או כמה. סרטון דיבור מקבל כתוביות מהדיבור. סרטונים בלי דיבור נחתכים לרגעים קצרים, והטקסט נכתב לפי הרעיון." />
      <Panel>
        <div className="space-y-4">
          <label className={cn("flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-5 text-center transition", files.length ? "border-[#E3D9CC]" : "border-[#B5848E] bg-[#FAF6F1] hover:bg-[#F2ECE4]")}>
            <UploadCloud className="size-8 text-[#5E1D1D]" />
            <span className="text-[15px] font-bold text-[#5E1D1D]">{reading ? readMsg || "קוראת את הסרטון..." : files.length ? "+ להוסיף עוד סרטונים" : "לבחור סרטונים מהטלפון"}</span>
            <span className="text-[12px] text-[#6A6158]">אפשר כמה ביחד. הסדר כאן הוא הסדר בריל.</span>
            <input type="file" accept="video/*,.mov,.mp4,.m4v" multiple disabled={reading || !!step} className="sr-only" onClick={() => { pickOpened.current = Date.now(); gotFiles.current = false; logEvent("own_reel_pick_open", {}); }} onChange={(e) => { gotFiles.current = true; pickOpened.current = 0; setOfferDrive(false); void pick(e.target.files); e.target.value = ""; }} />
          </label>
          <button type="button" disabled={reading || !!step} onClick={() => setDriveOpen(true)} className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#E3D9CC] bg-white text-[14px] font-bold text-[#5E1D1D] hover:bg-[#F2ECE4] disabled:opacity-50">
            <FolderOpen className="size-4" />או לבחור סרטון מהדרייב
          </button>
          {offerDrive && err && (
            <div role="alert" className="space-y-2 rounded-xl bg-[#FBEAEA] px-3 py-3 text-[13px] font-medium text-[#8A2B2B]">
              <p>{err}</p>
              <button type="button" onClick={() => setDriveOpen(true)} className="min-h-[40px] w-full rounded-xl bg-[#5E1D1D] text-[14px] font-bold text-[#FAF6F1]">לבחור את הסרטון מהדרייב</button>
            </div>
          )}
          {driveOpen && <DriveVideos onPick={fromDrive} onClose={() => setDriveOpen(false)} />}

          {files.length > 0 && (
            <div>
              <p className="mb-2 text-[13px] font-bold text-[#5E1D1D]">{files.length} סרטונים · {Math.round(total)} שניות</p>
              <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
                {files.map((f, i) => (
                  <div key={f.url} className="relative w-[84px] shrink-0 overflow-hidden rounded-xl border border-[#E3D9CC] bg-black">
                    <video src={f.url} muted playsInline className="aspect-[9/16] w-full object-cover" />
                    <span className="absolute bottom-1 right-1 rounded-full bg-black/60 px-1.5 text-[10px] font-bold text-white">{i + 1} · {Math.round(f.seconds)}ש׳</span>
                    <button type="button" aria-label="להסיר" onClick={() => setFiles((x) => x.filter((_, j) => j !== i))} className="absolute left-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white"><X className="size-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Field label="על מה הריל (לא חובה בסרטון דיבור)">
            <input className={inputCls} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="למשל: איך אני מתכננת ארוחות לשבוע בעשר דקות" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="חשבון"><Select value={account} onChange={setAccount} options={ACCOUNTS} /></Field>
            <Field label="סוג תוכן"><Select value={type} onChange={setType} options={CONTENT_TYPES} /></Field>
            <Field label={`יום (${formatDate(day)})`}><input type="date" className={inputCls} value={day} min={todayIL()} onChange={(e) => setDay(e.target.value)} /></Field>
          </div>

          <div className="grid gap-2 rounded-2xl bg-[#FAF6F1] p-3 text-[12px] leading-relaxed text-[#4E4540] sm:grid-cols-2">
            <p className="flex gap-2"><Mic className="mt-0.5 size-4 shrink-0 text-[#5E1D1D]" />מדברים בסרטון? הכתוביות נכתבות מהדיבור, בדיוק במה שנאמר, והקול נשאר.</p>
            <p className="flex gap-2"><Film className="mt-0.5 size-4 shrink-0 text-[#5E1D1D]" />בלי דיבור? מכל סרטון נלקח רגע קצר, והטקסט נכתב לפי הרעיון.</p>
          </div>

          <Btn busy={!!step} disabled={!files.length || reading} onClick={build} className="min-h-[50px] w-full text-[15px]">{step || "לבנות את הריל"}</Btn>
          {err && !offerDrive && <p role="alert" className="rounded-xl bg-[#FBEAEA] px-3 py-2 text-[13px] font-medium text-[#8A2B2B]">{err}</p>}
          <p className="text-[11px] text-[#9A8C85]">אחרי הבנייה הריל נפתח בדשבורד: גרסאות, גופנים, גרפיקה, קריינות וצילומי מסך. שום דבר לא מתפרסם.</p>
        </div>
      </Panel>
    </>
  );
}
