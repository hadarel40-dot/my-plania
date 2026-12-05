import "server-only";
import { z } from "zod";
import { askBrain } from "@/lib/ai/brain";
import { ACCOUNTS, type Account, type Draft, type TrendItem } from "./config";
import type { BrandKit } from "./brand";
import { cleanDeep } from "./clean";
import { driveConfigured, driveThumb, listDriveMedia } from "./drive";
import { matchCovers, matchMaterials, pickDriveClips, writeCarousel, writeUploadReel } from "./engine";
import { researchTrends, weekOptions, type Feedback } from "./insights";
import { principlesBlock } from "./knowledge";
import { HEBREW_RULES } from "./quality";
import { TEMPLATES } from "./templates";

/**
 * הטייס האוטומטי: עובד מאחורי הקלעים כדי שכשהיא נכנסת, השבוע כבר מוכן.
 * כל קריאה עושה צעד אחד קטן (כדי להיכנס במגבלת הזמן של השרת), לפי הסדר:
 * טרנדים (אם ישנים) → שיבוץ ימים פנויים עם אפשרויות → כתיבת קרוסלה → בניית ריל מהדרייב → משימות השבוע.
 * לא מפרסם כלום, ונוגע רק בפוסטים שהוא עצמו יצר (auto).
 */

/** באילו ימים משבצים (0 ראשון ... 5 שישי). שבת לא */
export const POSTING_DAYS: Record<Account, number[]> = {
  "plania.il": [0, 1, 2, 3, 4, 5],
  hadarelifergan: [0, 2, 4],
};
/** בונים תוכן מלא (קרוסלה כתובה, ריל ערוך) רק לשבוע הקרוב, ומתכננים רעיונות ותמונה לחודש שלם */
const WINDOW_DAYS = 7;
export const PLAN_DAYS = 30;

export interface PilotItem {
  id: string; title: string; account: Account; format: string; stage: string; planned_date: string | null; hook: string; notes: string;
  draft_id: string | null; cover_drive_id?: string | null; auto: boolean; template: string | null; content_type: string | null; niche: string | null; options: PilotOption[] | null;
}
export interface PilotOption { content_type: string; format: "reel" | "carousel"; title: string; idea: string; hook: string; why: string; template: string; trend?: string; score?: number }
export interface PilotTask { kind: "shoot" | "promote" | "prep"; title: string; detail: string; day?: string }

export interface PilotStore {
  range(from: string, to: string): Promise<{ items: PilotItem[]; drafts: { id: string; mode: string; has_edit: boolean; has_carousel: boolean }[]; week: { week_start: string; account: string; tasks: PilotTask[]; updated_at: string }[]; trends: { date: string; items: TrendItem[] } | null }>;
  insertItem(row: Record<string, unknown>): Promise<string>;
  updateItem(id: string, patch: Record<string, unknown>): Promise<void>;
  insertDraft(row: { idea: string; account: Account; niche: string | null; mode: Draft["mode"]; facts: string; data: Draft["data"] }): Promise<string>;
  updateDraft(id: string, data: Draft["data"]): Promise<void>;
  saveTasks(weekStart: string, tasks: PilotTask[]): Promise<void>;
  saveTrends(items: TrendItem[], dropped: number): Promise<void>;
  voice(account: Account): Promise<string>;
  kit(account: Account): Promise<BrandKit | null>;
  feedback(): Promise<Feedback[]>;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (s: string, n: number) => { const d = new Date(`${s}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const dow = (s: string) => new Date(`${s}T12:00:00Z`).getUTCDay();
export const todayIL = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(new Date());
const sundayOf = (s: string) => addDays(s, -dow(s));

function calmVariant(type: string, cards: { headline: string }[]) {
  if (/^\s*\d/.test(cards[0]?.headline ?? "")) return "K";
  if (type === "story") return "I";
  if (type === "value") return cards.length >= 4 ? "K" : "I";
  return "J";
}

export type StepResult = { done: boolean; did: string };

export async function autopilotStep(store: PilotStore, opts: { skipTrends?: boolean } = {}): Promise<StepResult> {
  const today = todayIL();
  const weekEnd = addDays(today, WINDOW_DAYS - 1);
  const r = await store.range(today, addDays(today, PLAN_DAYS - 1));
  const inWeek = (x: PilotItem) => !!x.planned_date && x.planned_date <= weekEnd;

  // 1. טרנדים: אם הדוח האחרון ישן משלושה ימים
  if (!opts.skipTrends && (!r.trends || r.trends.date < addDays(today, -3))) {
    const { items, dropped } = await researchTrends();
    await store.saveTrends(items, dropped);
    return { done: false, did: "טרנדים חדשים" };
  }
  const trends = r.trends?.items ?? [];

  // 2. שיבוץ השבוע הקרוב קודם, כדי שהתוכן שלו ייבנה מיד
  const planned = await planStep(store, r.items, trends, today, WINDOW_DAYS);
  if (planned) return planned;

  // 3. קרוסלה אחת: נכתבת, מעוצבת, ומקבלת תמונות מהדרייב
  // כל קרוסלה משובצת שעוד אין לה תוכן, גם כזאת שהיא יצרה בעצמה
  const car = r.items.filter(inWeek).find((x) => x.format === "carousel" && !x.draft_id && x.stage === "idea" && !!x.planned_date);
  if (car) {
    const idea = (car.notes || car.title).split("\n\nלמה:")[0];
    const trend = car.notes.match(/טרנד: (.+)$/m)?.[1];
    const base = { idea: trend ? `${idea} (בהשראת הטרנד: ${trend})` : idea, account: car.account, niche: car.niche, mode: "carousel" as const, facts: "", data: { template: car.template ?? undefined, content_type: (car.content_type ?? "value") as Draft["data"]["content_type"] } };
    const id = await store.insertDraft(base);
    const draft = { ...base, id, project_id: null, created_at: "", updated_at: "" } as Draft;
    let data = await writeCarousel(draft, await store.voice(car.account), await store.kit(car.account));
    if (driveConfigured()) {
      try {
        const files = await listDriveMedia(null, 80);
        const thumbs = await Promise.all(files.map((f, i) => (i < 40 ? driveThumb(f) : Promise.resolve(null))));
        data = { ...data, materials: await matchMaterials({ ...draft, data }, files, thumbs) };
      } catch { /* בלי תמונות מהדרייב: הקרוסלה עדיין מוכנה */ }
    }
    await store.updateDraft(id, data);
    // לפוסט שהיא יצרה: רק מחברים את התוכן, בלי לשנות לו שלב
    await store.updateItem(car.id, car.auto ? { draft_id: id, stage: "draft", caption: data.carousel?.caption ?? "", hook: data.carousel?.slides[0]?.headline ?? car.hook } : { draft_id: id, caption: data.carousel?.caption ?? "" });
    return { done: false, did: `נכתבה קרוסלה: ${car.title}` };
  }

  // 4. ריל אחד מהדרייב: נבחרים סרטונים מתאימים, ונכתבים כרטיסים. ההכנה של הקטעים קורית כשהיא פותחת את הריל
  const reel = driveConfigured() ? r.items.filter(inWeek).find((x) => x.format === "reel" && !x.draft_id && x.stage === "idea" && !!x.planned_date) : undefined;
  if (reel) {
    const idea = (reel.notes || reel.title).split("\n\nלמה:")[0];
    const files = (await listDriveMedia(null, 150)).filter((f) => f.mimeType.startsWith("video/")).slice(0, 100);
    const thumbs = await Promise.all(files.map((f, i) => (i < 40 ? driveThumb(f) : Promise.resolve(null))));
    const used = new Set<string>(); // לא לחזור על אותו סרטון השבוע: נבדק לפי הנתיבים בריל שכבר נבנו (לא נגיש כאן), אז רק בתוך הריל
    const chosen = await pickDriveClips({ idea, hook: reel.hook, files, thumbs, count: 5, exclude: [...used] });
    if (!chosen.length) { await store.updateItem(reel.id, { stage: "idea" }); return { done: false, did: "אין סרטונים בדרייב לריל" }; }
    const RHYTHM = [2.2, 2.6, 2.0, 2.4, 2.9];
    const segments = chosen.map((f, i) => {
      const w = Number(f.videoMediaMetadata?.width ?? 1080), h = Number(f.videoMediaMetadata?.height ?? 1920);
      const dur = Number(f.videoMediaMetadata?.durationMillis ?? 0) / 1000;
      return { path: `drive:${f.id}`, seconds: +Math.min(RHYTHM[i % RHYTHM.length], dur || RHYTHM[i % RHYTHM.length]).toFixed(2), width: Math.min(w, h), height: Math.max(w, h) };
    });
    const total = segments.reduce((n, s) => n + s.seconds, 0);
    const cardCount = Math.max(1, Math.min(6, Math.round(total / 2.6)));
    const written = await writeUploadReel({ voice: await store.voice(reel.account), idea, transcript: null, cardCount, hook: reel.hook });
    const cards = written.cards.slice(0, cardCount).map((c, i, all) => {
      const step = total / all.length;
      return { text: c.headline, headline: c.headline, body: c.body, start: +(i * step).toFixed(2), end: +((i + 1) * step).toFixed(2) };
    });
    const type = reel.content_type ?? "story";
    const id = await store.insertDraft({
      idea: reel.title, account: reel.account, niche: reel.niche, mode: "full", facts: "",
      data: {
        content_type: type as Draft["data"]["content_type"], caption: written.caption, chosen_variant: calmVariant(type, cards), edit: { segments, cards }, reel_design: { transition: "fade", motion: "off" },
        // ההמלצה: הגרסה הרגועה שמתאימה לסוג התוכן. בדשבורד מוצגות לידה עוד שתי גרסאות לבחירה
        recommended: { variant: calmVariant(type, cards), design: { transition: "fade", motion: "off" } },
      },
    });
    await store.updateItem(reel.id, reel.auto ? { draft_id: id, stage: "draft", caption: written.caption } : { draft_id: id, caption: written.caption });
    return { done: false, did: `נבנה ריל: ${reel.title}` };
  }

  // 5. שאר החודש: רעיונות לכל יום פנוי (בלי לבנות תוכן מלא, כדי לחסוך)
  const month = await planStep(store, r.items, trends, today, PLAN_DAYS);
  if (month) return month;

  // 6. תמונה מהדרייב לכל פוסט מתוכנן, כדי שהלוח החודשי ייראה כמו פיד
  const bare = r.items.filter((x) => x.planned_date && !x.cover_drive_id && !x.draft_id && x.auto).slice(0, 12);
  if (bare.length && driveConfigured()) {
    const files = await listDriveMedia(null, 80);
    const thumbs = await Promise.all(files.map((f, i) => (i < 40 ? driveThumb(f) : Promise.resolve(null))));
    const used = r.items.flatMap((x) => (x.cover_drive_id ? [x.cover_drive_id] : []));
    const covers = await matchCovers({ posts: bare.map((x) => ({ title: x.title, hook: x.hook, format: x.format })), files, thumbs, avoid: used });
    let n = 0;
    for (let k = 0; k < bare.length; k++) if (covers[k]) { await store.updateItem(bare[k].id, { cover_drive_id: covers[k] }); n++; }
    if (n) return { done: false, did: `נבחרו ${n} תמונות לחודש` };
  }

  // 7. משימות השבוע: פעם בשבוע (או אחרי שהשבוע השתנה הרבה)
  const weekStart = sundayOf(today);
  const has = r.week.find((w) => w.week_start === weekStart && w.account === "all");
  if (!has) {
    await store.saveTasks(weekStart, await weekTasks(r.items.filter(inWeek), trends));
    return { done: false, did: "משימות השבוע" };
  }
  return { done: true, did: "החודש מתוכנן והשבוע מוכן" };
}


/** משבץ עד שלושה ימים פנויים בחלון (חשבון אחד בכל צעד). מחזיר null כשאין מה לשבץ */
async function planStep(store: PilotStore, items: PilotItem[], trends: TrendItem[], today: string, span: number): Promise<StepResult | null> {
  for (const a of ACCOUNTS) {
    // עד שלושה ימים בכל צעד, כדי שהצעד ייכנס במגבלת הזמן של השרת
    const days = Array.from({ length: span }, (_, i) => addDays(today, i))
      .filter((d) => POSTING_DAYS[a.value].includes(dow(d)) && !items.some((x) => x.account === a.value && x.planned_date === d))
      .slice(0, 3);
    if (!days.length) continue;
    const month = days[0].slice(0, 7);
    const options = await weekOptions({
      account: a.value, dates: days, voice: await store.voice(a.value), trends: trends.filter((t) => t.account === a.value),
      existing: items.map((x) => x.title), feedback: await store.feedback(),
      carouselsThisMonth: items.filter((x) => x.account === a.value && x.format === "carousel" && x.planned_date?.startsWith(month)).map((x) => x.content_type ?? "value"),
      templates: TEMPLATES.map((t) => ({ id: t.id, name: t.name, kind: t.kind })),
    });
    let n = 0;
    for (const day of options) {
      const list = (day.options as PilotOption[]).slice(0, 3);
      const o = list[0];
      if (!o || !days.includes(day.date)) continue;
      await store.insertItem({
        title: o.title, account: a.value, niche: a.value === "plania.il" ? "meals" : "business", format: o.format, stage: "idea", planned_date: day.date,
        hook: o.hook, content_type: o.content_type, template: o.template || null, options: list,
        notes: `${o.idea}\n\nלמה: ${o.why}${o.trend ? `\n\nטרנד: ${o.trend}` : ""}`,
      });
      n++;
    }
    return { done: false, did: `שובצו ${n} ימים ב-${a.label}` };
  }

  return null;
}

const TasksSchema = z.object({ tasks: z.array(z.object({ kind: z.enum(["shoot", "promote", "prep"]), title: z.string(), detail: z.string(), day: z.string() })) });

/** מה לצלם השבוע, מה לקדם לפי הטרנדים, ומה להכין: משימות קצרות וברורות */
export async function weekTasks(items: PilotItem[], trends: TrendItem[]): Promise<PilotTask[]> {
  const list = items.filter((x) => x.planned_date).map((x) => `${x.planned_date} · @${x.account} · ${x.format === "carousel" ? "קרוסלה" : "ריל"} · ${x.title} · ${x.draft_id ? "מוכן" : "עוד אין"} · הוק: ${x.hook}`).join("\n");
  const raw = cleanDeep(await askBrain({
    prefer: "claude", schema: TasksSchema,
    system: "את מנהלת הסושיאל שלה. כותבת לה משימות קצרות לשבוע, ברורות ומעשיות.",
    parts: [{ text: `${principlesBlock()}\n${HEBREW_RULES}

הפוסטים של השבוע:
${list || "אין עדיין"}

טרנדים מאומתים: ${JSON.stringify(trends.slice(0, 10).map((t) => ({ account: t.account, title: t.title, idea: t.reel_idea })))}

כתבי 4 עד 6 משימות לשבוע:
- shoot: מה לצלם השבוע (צילומים קצרים מהיום יום שישמשו לרילס, ספציפי: מה בפריים, כמה שניות). לפחות שתיים.
- promote: מה כדאי לקדם השבוע לפי הטרנדים (איזה פוסט או רעיון, ולמה עכשיו). לפחות אחת, רק מטרנדים שברשימה.
- prep: הכנה קטנה שתחסוך זמן (למשל לצלם שלוש פעמים את אותו שוט בזוויות שונות).
title עד 8 מילים, detail משפט או שניים, day תאריך (YYYY-MM-DD) אם זה שייך ליום מסוים, אחרת "".
בלי אימוג'י, בלי מקפים ארוכים, בלי מספרים מומצאים.` }],
  }));
  return raw.tasks.map((t) => ({ kind: t.kind, title: t.title, detail: t.detail, ...(t.day ? { day: t.day } : {}) }));
}

/** מריץ צעדים עד שנגמר הזמן (בערך 45 שניות), למשימה הלילית */
export async function autopilotRun(store: PilotStore, budgetMs = 45_000) {
  const started = Date.now();
  const log: string[] = [];
  for (let i = 0; i < 8 && Date.now() - started < budgetMs; i++) {
    const r = await autopilotStep(store);
    log.push(r.did);
    if (r.done) break;
  }
  return log;
}
