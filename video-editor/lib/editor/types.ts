/** "המתכון" של הפרויקט. העורך משנה רק את המבנה הזה, אף פעם לא את קבצי המדיה. */

export type Aspect = "9:16" | "16:9" | "1:1";

export const ASPECT_SIZE: Record<Aspect, { width: number; height: number }> = {
  "9:16": { width: 1080, height: 1920 },
  "16:9": { width: 1920, height: 1080 },
  "1:1": { width: 1080, height: 1080 },
};

export interface MediaAsset {
  id: string;
  name: string;
  /** בענן: כתובת ה-proxy (HLS/MP4 720p). בדמו: קובץ מקומי או blob: */
  url: string;
  thumbnailUrl: string | null;
  duration: number;
  width: number;
  height: number;
  origin: "sample" | "upload" | "ai_variant" | "library";
  /** קרדיט ליוצר (מוזיקה מהספרייה החינמית, ברישיון שדורש ייחוס) */
  credit?: string;
  /** קצב ידוע מראש (מוזיקה מובנית); אחרת מזוהה מהסאונד */
  bpm?: number;
  /** וידאו (ברירת מחדל) או קובץ שמע: מוזיקה או אפקט סאונד */
  kind?: "video" | "audio";
  /** כתובת ציבורית בענן (למשל fal storage), כדי שמודלים יוכלו לקרוא את הקובץ */
  remoteUrl?: string;
  /** נתיב הקובץ ב-Supabase Storage (bucket media). כתובת הצפייה נחתמת מחדש בכל טעינה */
  storagePath?: string;
  /**
   * אדם בלי רקע (שקוף): הקובץ כפול ברוחבו, בצד שמאל הצבע ובצד ימין מסכת השקיפות
   * (לבן = האדם). width/height הם של התמונה האמיתית (חצי מהקובץ)
   */
  alphaPacked?: boolean;
  /** תמונה או צילום מסך (נשמר כסרטון קצר של תמונה קבועה). thumbnailUrl בגודל קריא, כדי שהמוח יראה אותה */
  still?: boolean;
  /** הקול המשופר של הסרטון (קובץ שמע באותם זמנים, מזהה של נכס) */
  cleanAudio?: string;
  /** המקור באיכות מלאה שמור בטלפון הזה (הענן מקבל עותק מכווץ). הייצוא משתמש במקור */
  hasOriginal?: boolean;
  /** קובץ פנימי של העורך (הקול הנקי של סרטון): לא מוצג ברשימות המדיה והמוזיקה */
  internal?: boolean;
  /**
   * התמלול של הסרטון (זמנים בשניות מתחילת הקובץ), כדי לא לתמלל שוב בכל עריכה
   * (המכסה החינמית של Gemini קטנה). v: גרסת שיטת התמלול
   */
  transcript?: { v: number; segments: { start: number; end: number; text: string }[] };
}

/** עיבוד ויזואלי שמוחל בזמן התצוגה. בדמו כך "מייצרים" וריאציות בלי ענן */
export interface Look {
  filter: string;
  zoom: number;
  flip: boolean;
}

export const NEUTRAL_LOOK: Look = { filter: "none", zoom: 1, flip: false };

export interface Clip {
  id: string;
  /** הקובץ המקורי שהקליפ נחתך ממנו. וריאציות תמיד נוצרות ממנו */
  sourceAssetId: string;
  /** הקובץ שמוצג כרגע: המקור או התוצאה של וריאציה שהוחלה */
  assetId: string;
  /** נקודת התחלה ונקודת סיום בתוך הקובץ, בשניות */
  in: number;
  out: number;
  look: Look;
  /** הוריאציה שהוחלה כרגע על הקליפ, אם יש */
  activeVariantId: string | null;
  /** עוצמת הסאונד המקורי של הקליפ, 0..1 (ברירת מחדל 1) */
  volume?: number;
  /**
   * נקודת המיקוד כשהסרטון לא באותו יחס כמו המסך (למשל צולם לרוחב והמסך עומד):
   * איזה חלק מהתמונה נשאר במסגרת. 0..1, ברירת מחדל 0.5 (מרכז)
   */
  focusX?: number;
  focusY?: number;
  /** מהירות: 0.25 (הילוך איטי) עד 4. האורך בציר הזמן הוא (out - in) / speed */
  speed?: number;
  /** המעבר מהקליפ הקודם אל הקליפ הזה */
  transitionIn?: Transition;
  /** תנועת מצלמה על כל הקליפ */
  effect?: ClipEffect;
  /** התאמות תמונה, כל אחת בין -1 ל-1 (0 = בלי שינוי) */
  adjust?: Adjust;
  /** כשהסרטון לא ממלא את המסך: חיתוך (ברירת מחדל) או רקע מטושטש מאותו סרטון */
  fill?: "crop" | "blur";
  /** הקפאת תמונה: הקליפ מציג את הפריים הראשון שלו קפוא, למשך כך וכך שניות */
  freeze?: number;
  /** כשהרקע הוסר (אדם שקוף): מה מופיע מאחוריו (סרטון או תמונה מהגלריה) */
  backdrop?: string;
  /** מיקום וגודל האדם השקוף: מרכז (0..1) וגודל (1 = כל המסך) */
  cutout?: { x: number; y: number; scale: number };
}

/**
 * שכבת וידאו מעל הסרטון הראשי (אוברליי):
 * pip = חלון קטן שאפשר להזיז ולשנות גודל; clone-* = אפקט תאומים (חצי מסך מצילום אחר
 * מאותה נקודה, כך שאותו אדם מופיע פעמיים); split-* = מסך מפוצל (צד/למטה).
 */
export type LayerLayout = "pip" | "clone-left" | "clone-right" | "split-right" | "split-bottom" | "split-top" | "full";
export interface VideoLayer {
  id: string;
  assetId: string;
  /** הסרטון המקורי, כשהרקע הוחלף (כדי שאפשר יהיה לחזור אליו) */
  sourceAssetId?: string;
  /** מתי השכבה מתחילה בציר הזמן */
  start: number;
  /** נקודות החיתוך בקובץ */
  in: number;
  out: number;
  layout: LayerLayout;
  /** בחלון קטן: מרכז (0..1), רוחב יחסי למסך, צורה ומסגרת */
  x: number;
  y: number;
  scale: number;
  shape: "rect" | "rounded" | "circle";
  border: boolean;
  opacity: number;
  volume: number;
  flip?: boolean;
  /** נוסף בעריכה האוטומטית (מתחיל מחדש בכל עריכה אוטומטית) */
  auto?: boolean;
}

/**
 * portal: הקטע הבא נפתח בעיגול שגדל מנקודה (כמו פורטל בין האצבעות).
 * clap: חיתוך חד על מחיאת כף, עם הבזק ורעידה, למקום חדש.
 * vanish: היעלמות: הקטע הבא (אותו מקום, בלי האדם) מתמזג פנימה עם נצנוץ.
 * zoom-through: המצלמה "עפה" פנימה לתוך הקטע הנוכחי ויוצאת מתוך הקטע הבא.
 */
export type TransitionType = "fade" | "slide" | "zoom" | "blur" | "flash" | "punch" | "glitch" | "whip" | "portal" | "clap" | "vanish" | "zoom-through";
export interface Transition { type: TransitionType; /** שניות */ duration: number }

/**
 * digital-zoom: קפיצות זום חדות (כמו חיתוך לקלוז-אפ באותו שוט). pull-back: מתחיל צמוד ונמשך אחורה.
 * vertigo: זום ורטיגו (הרקע מתקרב והאדם נשאר; מלא כשהאדם בלי רקע). phone: הקטע בתוך מסגרת טלפון.
 * frame-break: הקטע בתוך מסגרת מוטה; כשהאדם בלי רקע הוא יוצא מהמסגרת.
 */
export type ClipEffect = "none" | "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "shake" | "pulse" | "digital-zoom" | "pull-back" | "vertigo" | "phone" | "frame-break";

export interface Adjust { brightness: number; contrast: number; saturation: number; warmth: number }

/** אנימציית כניסה של טקסט או אימוג'י */
export type OverlayAnimIn = "pop" | "bounce" | "slide-up" | "slide-side" | "zoom" | "typewriter" | "fade" | "blur" | "wipe" | "drop" | "spin" | "none";
/** תנועה חוזרת כל עוד הפריט על המסך */
/** orbit: מסתובב באליפסה (סביב הראש), boil: רעידה של אנימציה בעבודת יד (מתחלף כל 4 פריימים) */
export type OverlayLoop = "none" | "pulse" | "wiggle" | "float" | "shake" | "orbit" | "boil";
export type OverlayAnimOut = "fade" | "pop" | "slide-down" | "none";

/** טקסט או אימוג'י שמונח מעל הווידאו, עם אנימציה */
export interface Overlay {
  /** נוסף מתבנית (מוחלף כשבוחרים תבנית אחרת) */
  fromTemplate?: boolean;
  /** כתובית מהסטודיו (מוחלפת כשבוחרים גרסה אחרת של הריל) */
  studio?: boolean;
  /** משפט הפתיחה (ההוק): אפשר להחליף אותו בלחיצה באחת ההצעות */
  hook?: boolean;
  /** אנימציה שהעורך הקפיץ ברגע חשוב בדיבור (מתחלפת כשמשנים את כמות האנימציות) */
  moment?: boolean;
  id: string;
  kind: "text" | "emoji" | "image" | "shape";
  text: string;
  /** תמונה (למשל צילום מסך) כשהשכבה היא תמונה; size הוא הרוחב */
  src?: string;
  start: number;
  end: number;
  /** מרכז הפריט, יחסי לגודל המסגרת (0..1) */
  x: number;
  y: number;
  /** גודל גופן בפיקסלים, ביחס למסגרת ברוחב 1080 */
  size: number;
  color: string;
  /** רקע "תווית" מאחורי הטקסט, או null בלי רקע */
  background: string | null;
  /** קו מתאר סביב האותיות (שחור, אלא אם נבחר צבע) */
  stroke: boolean;
  /** צבע הקו המתאר (ברירת מחדל: שחור) */
  strokeColor?: string;
  /** עובי הקו המתאר ביחס לגודל הגופן (ברירת מחדל 0.05) */
  strokeWidth?: number;
  /** גרפיקה מצוירת (עיגול): הגובה ביחס לרוחב, כדי שתקיף בדיוק את הטקסט */
  aspect?: number;
  /** צל לטקסט, ב-CSS (למשל מהסטודיו, כדי שייראה בדיוק כמו בדשבורד) */
  shadow?: string;
  weight: 400 | 700 | 900;
  /** כתובית חלולה: תיבה בצבע color, והאותיות חתוכות ממנה כך שהסרטון נראה דרכן */
  knockout?: boolean;
  /** טקסט זכוכית: פאנל שקוף-למחצה עם מסגרת אור */
  glass?: boolean;
  /** במסלול orbit: איפה על האליפסה מתחילים (0..1), ומרכז האליפסה הוא x,y */
  phase?: number;
  /** גופן (מזהה מ-lib/editor/fonts). בלי: הגופן הרגיל */
  font?: string;
  rotate: number;
  animIn: OverlayAnimIn;
  loop: OverlayLoop;
  animOut: OverlayAnimOut;
}

/** קטע שמע במסלול הסאונד: מוזיקת רקע או אפקט */
export interface AudioClip {
  /** נוסף מתבנית (מוחלף כשבוחרים תבנית אחרת) */
  fromTemplate?: boolean;
  /** שיר שהעריכה האוטומטית בחרה (מוחלף בעריכה אוטומטית חוזרת) */
  auto?: boolean;
  /** צליל קטן של אנימציה ברגע חשוב */
  moment?: boolean;
  id: string;
  assetId: string;
  /** מיקום על ציר הזמן, בשניות */
  start: number;
  /** נקודות החיתוך בתוך הקובץ */
  in: number;
  out: number;
  volume: number;
  fadeIn: number;
  fadeOut: number;
}

export type CaptionPreset = "word-pop" | "highlight-box" | "one-word" | "bold-pop" | "karaoke" | "minimal"
  | "neon" | "underline" | "bubble" | "typewriter" | "slide" | "outline" | "shadow3d" | "gradient";

export interface Caption {
  id: string;
  start: number;
  end: number;
  text: string;
  preset: CaptionPreset;
  /** צבע ההדגשה של המילה הנאמרת (ברירת מחדל: צהוב) */
  accent?: string;
  /** גובה על המסך, 0 (למעלה) עד 1 (למטה). ברירת מחדל 0.78 */
  y?: number;
  /** גופן (מזהה מ-lib/editor/fonts) */
  font?: string;
  /** גודל יחסי (1 = רגיל) */
  size?: number;
  /** צבע הטקסט (ברירת מחדל לבן) */
  color?: string;
  /** קו מתאר סביב האותיות */
  outline?: "none" | "thin" | "bold";
  /** רקע מאחורי הכתובית */
  box?: "none" | "dark" | "light";
}

/** מסלול הווידאו "מגנטי": קליפים צמודים זה לזה, והמיקום נגזר מהסדר */
export type CaptionStyle = Pick<Caption, "preset" | "accent" | "y" | "font" | "size" | "color" | "outline" | "box">;

export type AnimationLevel = "none" | "some" | "lots";

/** רגע חשוב בדיבור: מילת מפתח, מספר, שלב ברשימה, או רגש לאימוג'י */
export interface Moment {
  captionId: string;
  kind: "keyword" | "number" | "step" | "emoji";
  /** מה להקפיץ: 1-3 מילים, מספר, "טיפ 2", או אימוג'י */
  text: string;
  /** 3 = הכי חשוב */
  importance: number;
}

/** כמה "רעש" במעברים ובתנועה: בלי, נקי, דינמי או מוגזם */
export type TransitionStyle = "none" | "clean" | "dynamic" | "extreme";

export interface Timeline {
  /** סגנון המעברים שהעריכה האוטומטית משתמשת בו (ברירת מחדל: נקי) */
  transitionStyle?: TransitionStyle;
  /** הסגנון לכתוביות חדשות (מתבנית או מהבחירה האחרונה) */
  captionStyle?: CaptionStyle;
  /** "clean": הקליפים מתנגנים עם הקול המשופר (ניקוי רעשים + קול פודקאסט) של הסרטון שלהם */
  voice?: "clean";
  /** הצילומים המקוריים, לפני העריכה האוטומטית: עריכה חוזרת מתחילה מהם ולא מהגרסה הערוכה */
  raw?: Clip[];
  /** כמה אנימציות להקפיץ ברגעים החשובים בדיבור */
  animationLevel?: AnimationLevel;
  /** הרגעים החשובים שהעורך מצא (מהם נבנות האנימציות, לפי הכמות שנבחרה) */
  moments?: Moment[];
  /** זום קצר פנימה ברגעים של הדגשה (כמו עורך שמקרב לפנים במשפט חשוב) */
  zooms?: { start: number; end: number; scale: number }[];
  /** שכבות וידאו מעל הסרטון (אוברליי, תאומים, מסך מפוצל) */
  layers?: VideoLayer[];
  fps: number;
  aspect: Aspect;
  clips: Clip[];
  captions: Caption[];
  overlays: Overlay[];
  audio: AudioClip[];
}

export type JobStatus = "queued" | "running" | "succeeded" | "failed";

export interface VariantParams {
  prompt: string;
  style: string;
  strength: number;
  seed: number;
}

export interface Variant {
  id: string;
  clipId: string;
  label: string;
  status: JobStatus;
  progress: number;
  params: VariantParams;
  parentId: string | null;
  rating: -1 | 0 | 1;
  /** עבודה בצד השרת (variant_jobs). מאפשר להמשיך לעקוב אחריה אחרי רענון */
  jobId?: string;
  /** התוצאה מהענן: נכס חדש + look (בדמו: אותו נכס עם look שונה) */
  result: { assetId: string; look: Look } | null;
  createdAt: number;
}

export type Selection =
  | { kind: "clip"; id: string }
  | { kind: "caption"; id: string }
  | { kind: "overlay"; id: string }
  | { kind: "audio"; id: string }
  | { kind: "layer"; id: string }
  | null;

/** הפרויקט כפי שהוא נשמר (בדפדפן או בטבלת projects) */
export interface SavedProject {
  title: string;
  /** הוראות והערות לעורך (נשלחות ל-Claude בעריכה האוטומטית) */
  notes?: string;
  timeline: Timeline;
  assets: Record<string, MediaAsset>;
  variants: Record<string, Variant>;
}
