import "server-only";
import { z } from "zod";
import { askBrain } from "@/lib/ai/brain";
import { cleanDeep } from "./clean";
import { scoreHook, type HookHints } from "./hookscore";

/** הרף: שום הוק או רעיון מתחת לזה לא מוצג לה */
export const MIN_SCORE = 80;

export type HookIn = { spoken: string; on_screen?: string } & HookHints;
type Scored<T> = T & ReturnType<typeof scoreHook>;

const FixSchema = z.object({
  hooks: z.array(z.object({
    index: z.number().int(),
    spoken: z.string(),
    on_screen: z.string(),
    key_word: z.string(),
    named_entities: z.array(z.string()),
    stakes_score: z.number(),
    stakes_reason: z.string(),
    direct_score: z.number(),
  })),
});

const HOW_TO = `איך מגיעים ל-80 ומעלה (כל חמש הבדיקות צריכות לעבור, הציון הוא החלשה מביניהן):
- אורך: 5 עד 12 מילים, עד 60 תווים.
- ספציפיות: לפחות שני סימנים קונקרטיים בשורה: מספר (או בדיוק {{המספר שלך}} אם אין מספר אמיתי), שם מותג או מקום (למשל Plania), מחיר, זמן ("בעשר דקות").
- סיכון: מילה שאומרת מה מפסידים או מה על הכף: בלי, טעות, הכי, רק, במקום, לפני, אל, לא, האמת, סוד, בזבזתי.
- חזית: המילה החשובה (המספר, הסיכון או השם) בשלוש המילים הראשונות. לא לפתוח ב"אז", "היום", "היי", "בואי".
- פנייה: פונה לצופה אחת ("את", "לך", "שלך") או פותח בציווי ("תפסיקי", "תנסי").
בלי הקדמה, בלי ברכה, בלי האשטג, בלי אימוג'י, בלי מספרים מומצאים.
והכי חשוב: ההוק חייב להישמע כמו משפט עברי טבעי שאפשר להגיד בקול. לא לדחוס מילים כדי לעבור בדיקה. משפט שבור לא שווה ציון.`;

/**
 * שער האיכות: הוקים מתחת ל-80 חוזרים לשכתוב עם ההסבר המדויק מה נכשל (עד שני סבבים),
 * ונשמרת הגרסה עם הציון הכי גבוה. מי שלא עבר את 80 בסוף לא מוצג (filterPassing).
 */
export async function strengthenHooks<T extends HookIn>(items: T[], context: string, rounds = 2): Promise<Scored<T>[]> {
  let cur = items.map((h) => ({ ...h, ...scoreHook(h.spoken, h) })) as Scored<T>[];
  for (let r = 0; r < rounds; r++) {
    const weak = cur.map((h, i) => ({ h, i })).filter(({ h }) => h.score < MIN_SCORE);
    if (!weak.length) break;
    const list = weak.map(({ h, i }) => {
      const failed = Object.entries(h.checks).filter(([, c]) => c.score < MIN_SCORE).map(([k, c]) => `${k} ${c.score}: ${c.detail}`);
      return `#${i} "${h.spoken}" (ציון ${h.score}). נכשל: ${[...failed, ...h.flags].join(" | ")}`;
    }).join("\n");
    let fixed: z.infer<typeof FixSchema>;
    try {
      fixed = cleanDeep(await askBrain({
        prefer: "claude", schema: FixSchema,
        system: "את קופירייטרית שמשכתבת הוקים לרילס בעברית מדוברת עד שהם עוברים את כל הבדיקות, בלי לאבד את הרעיון.",
        parts: [{ text: `${context}\n\n${HOW_TO}\n\nשכתבי את ההוקים האלה כך שיעברו, ושמרי על הרעיון של כל אחד (index כמו ברשימה):\n${list}\n\nלכל הוק: spoken, on_screen (עד שש מילים), key_word, named_entities (מה שמופיע בשורה), stakes_score ו-stakes_reason, direct_score.` }],
      }));
    } catch { break; }
    for (const f of fixed.hooks) {
      const old = cur[f.index];
      if (!old) continue;
      const next = { ...old, ...f, ...scoreHook(f.spoken, f) } as Scored<T>;
      if (next.score > old.score) cur[f.index] = next;
    }
  }
  // עריכה לשונית בסוף: הניסוח המתוקן נכנס אם הוא עדיין עובר את הרף (או לפחות לא יורד בציון)
  const polished = await polishHebrew(cur.map((h) => h.spoken), context);
  cur = cur.map((h, i) => {
    if (polished[i] === h.spoken) return h;
    const p = { ...h, spoken: polished[i], ...scoreHook(polished[i], h) } as Scored<T>;
    return p.score >= MIN_SCORE || p.score >= h.score ? p : h;
  });
  return cur;
}

export const filterPassing = <T extends { score: number }>(items: T[]) => items.filter((h) => h.score >= MIN_SCORE);

/** הכללים של עברית תקינה, לכל כתיבה */
export const HEBREW_RULES = `עברית תקינה וטבעית קודמת לכל מגבלת אורך:
- משפטים שלמים, עם נושא ופועל בהתאמה. היא מדברת בגוף ראשון נקבה ("אני יודעת", "עוצרת", "מכינה"), וכשפונים לצופה, בנקבה ("את יודעת").
- בלי קיצורים: "מוצאי שבת" ולא "מוצש", "שבוע הבא" ולא "שבו"ה".
- בלי משפטים קטועים או מילים שנבלעו, ובלי ניסוח שנשמע מתורגם. לכתוב כמו שישראלית אומרת בדיבור.
- אם מגבלת מילים פוגעת במשפט, עדיף מילה או שתיים יותר ומשפט תקין.`;

const PolishSchema = z.object({ texts: z.array(z.object({ id: z.number().int(), text: z.string() })) });

/**
 * עריכה לשונית: עוברת על כל הטקסטים ומתקנת עברית (התאמה, משפטים חסרים, קיצורים, ניסוח מוזר),
 * בלי לשנות משמעות ובלי להאריך הרבה. ירידות שורה נשמרות. אם העריכה נכשלת, הטקסט המקורי נשאר.
 */
export async function polishHebrew(texts: string[], context = ""): Promise<string[]> {
  const items = texts.map((t, id) => ({ id, t })).filter((x) => x.t.trim());
  if (!items.length) return texts;
  try {
    const out = cleanDeep(await askBrain({
      prefer: "claude", schema: PolishSchema,
      system: "את עורכת לשון לעברית מדוברת ברשתות. מתקנת רק מה שלא תקין או לא טבעי, שומרת על הקול, האורך והמשמעות.",
      parts: [{ text: `${context ? `${context}\n\n` : ""}${HEBREW_RULES}

תקני כל טקסט ברשימה. לשמור על ירידות השורה (\\n) בדיוק כמו במקור, על אותו מספר שורות, ועל {{המספר שלך}} אם מופיע. טקסט שכבר תקין מחזירים כמו שהוא.
${items.map((x) => `#${x.id}: ${JSON.stringify(x.t)}`).join("\n")}

החזירי לכל אחד id ו-text.` }],
    }));
    const next = [...texts];
    for (const r of out.texts) {
      const orig = texts[r.id];
      if (orig == null || !r.text.trim()) continue;
      // שומרים על מספר השורות (המבנה של העיצוב תלוי בו)
      if (r.text.split("\n").length !== orig.split("\n").length) continue;
      next[r.id] = r.text;
    }
    return next;
  } catch { return texts; }
}
