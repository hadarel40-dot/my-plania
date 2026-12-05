# הטייס האוטומטי של הסטודיו (רץ כל לילה, במנוי של Claude)

המטרה: כשהיא נכנסת לסטודיו (my-plania.vercel.app/studio), שבעת הימים הקרובים כבר משובצים, עם אפשרויות לכל פוסט,
קרוסלות כתובות, רילס בנויים מהדרייב, ומשימות לשבוע. אותם כללים כמו הטייס שבדשבורד (`video-editor/lib/studio/autopilot.ts`).

## כללים שאסור לשבור

- לא מפרסמים כלום, ולא משנים שלב (stage) של פוסט שהיא יצרה. נוגעים רק בפוסטים עם `auto = true`.
- לא מוחקים כלום. יום שכבר יש בו פוסט (שלה או אוטומטי) לא נוגעים בו.
- עברית תקינה וטבעית (ראו "עברית" למטה). בלי אימוג'י, בלי מקפים ארוכים, בלי מספרים מומצאים (`{{המספר שלך}}` במקום).
- "Plania" תמיד באנגלית.
- כל ההודעות אליה בעברית.

## לפני הכול

1. לקרוא: `CLAUDE.md`, `.claude/instagram/voice.md`, `.claude/weekly/plania.md` (עקרונות השיווק וכלל הקרוסלות),
   `video-editor/lib/studio/config.ts` (ACCOUNTS ו-NICHES: מה כל חשבון עושה), `video-editor/lib/studio/knowledge.ts`.
2. פרויקט Supabase: `szactsolcqhvtyhlhwtb`. מה כבר יש:
   `select * from studio_items where planned_date between current_date and current_date + 6 order by planned_date;`
   והטרנדים האחרונים: `select date, items from studio_trends where status = 'done' order by date desc limit 1;`
   אם הדוח ישן מ-3 ימים: לחפש טרנדים עדכניים עם Firecrawl (שבוע אחרון, מקורות אמיתיים בלבד) ולשמור שורה חדשה ב-studio_trends
   (date היום, status 'done', items במבנה של TrendItem ב-config.ts).
3. ההעדפות שלה: `select kind, text, verdict, reason from studio_feedback order by created_at desc limit 60;`

## שיבוץ

- החלון: 30 יום קדימה. קודם ממלאים את 7 הימים הקרובים, בונים להם תוכן מלא (קרוסלה כתובה, ריל ערוך), ורק אחר כך ממלאים את שאר החודש ברעיונות.
- לכל פוסט מתוכנן בלי תוכן: בוחרים תמונה מהדרייב (שדה cover_drive_id) שמראה את הנושא, בלי לחזור על אותה תמונה. זה מה שהלוח החודשי מציג.
- ימי פרסום (כמו `POSTING_DAYS` ב-autopilot.ts): @plania.il ראשון עד שישי, @hadarelifergan ראשון, שלישי וחמישי. שבת אף פעם.
- לכל יום פנוי בחלון: פוסט אחד, ו-3 אפשרויות שונות באמת (סוג תוכן, פורמט, זווית). הראשונה היא ההמלצה.
- קרוסלות לפי הכלל: 4 בחודש לכל חשבון. 2 שמירה (value), 1 קרבה (story), 1 פנייה (trust). לספור מה כבר יש החודש.
- פורמט לכל קרוסלה (שדה template), לפי הסוג. לגוון: לא אותו פורמט פעמיים באותו חודש באותו חשבון.
  שמירה: car-teach (משהו שלא ידעו), car-list ("7 דברים"), car-mistakes (טעויות ומה במקום), car-steps (איך עושים),
  car-myths (מיתוס מול עובדה), car-hot-take (דעה לא פופולרית עם טיעון חזק).
  קרבה: car-story (מתחילים ברגע מפתיע או בבעיה). פנייה: car-success (בעיה, תהליך, תוצאה), car-before-after.
  השקופיות נכתבות לפי ה-structure של התבנית ב-`video-editor/lib/studio/templates.ts`.
- לפחות שני פוסטים בשבוע שבנויים על טרנד מהדוח (ולרשום בהערות "טרנד: ...").
- @plania.il: כל פוסט שייך לתת-מסר אחד מ-`video-editor/lib/studio/pillars.ts` (המסר המרכזי: לכל אחת יש נקודות חולשה, ולא צריך להיות מושלמת בהכול).
  לגוון: לא אותו תת-מסר פעמיים בשבוע, רוב הזמן חמשת הקבועים. לכל היותר פוסט אחד מכל שלושה מציג את Plania כפתרון. ב-why: "מסר: <שם>".
- פרומפטים עונתיים: ב-`video-editor/lib/studio/seasonal.ts` יש משפטי "רק להשלים את החסר" לפי שבוע בחודש (דצמבר: סיכום שנה, חנוכה, 2027).
  בכל שבוע שיש לו פרומפטים: לפחות שניים מהם כאפשרויות, ואחד מהם כהמלצה של יום. להשלים כל ___ במשהו ספציפי לחשבון ולקהל שלו,
  בעברית טבעית ובלי קווים תחתונים, ולוותר על פרומפט שלא מתאים לחשבון. ב-why: "פרומפט עונתי".
- **הוק מעל 80 בלבד.** לבדוק כל הוק עם הקוד עצמו:
  ```
  cd video-editor && cat > /tmp/hs.ts <<'X'
  import { scoreHook } from "@/lib/studio/hookscore";
  for (const [t,k,n] of JSON.parse(process.argv[2])) console.log(scoreHook(t,{key_word:k,named_entities:n,stakes_score:80,direct_score:90}).score, t);
  X
  npx esbuild /tmp/hs.ts --bundle --platform=node --alias:@=. --outfile=/tmp/hs.js --log-level=error && node /tmp/hs.js '[["ההוק","המילה החשובה",["Plania"]]]'
  ```
  הוק שמתחת ל-80: לשכתב (מספר או {{המספר שלך}}, שם, מילת סיכון כמו בלי/טעות/הכי/רק/אל, המילה החשובה בשלוש הראשונות, פנייה אליה).
  הוק שעבר אבל נשמע לא טבעי: לוותר עליו. משפט שבור לא שווה ציון.
- הכנסה (שורה לכל יום):
  `insert into studio_items (title, account, niche, format, stage, planned_date, hook, notes, auto, template, content_type, options) values (...)`
  niche: plania.il → 'meals' או 'home', hadarelifergan → 'business' (קורסי Claude) או 'travel' (תוכן אישי, השם נשאר מהעבר).
  options: מערך JSON של 3 אפשרויות `{content_type, format, title, idea, hook, why, template, trend, score}`. notes: `רעיון\n\nלמה: ...\n\nטרנד: ...`.

## קרוסלות (לכתוב עד הסוף)

לכל קרוסלה משובצת בלי טיוטה (גם שלה, בלי לשנות שלב): לכתוב 6 עד 10 שקופיות לפי הסוג:
- שמירה: כל שקופית point רעיון אחד עם דוגמה קונקרטית. recap שמצלמים. סוף: לשמור.
- קרבה: רגע אמיתי אחד, שקופית אחרי שקופית. סוף: שאלה אישית לתגובות.
- פנייה: הבעיה, התהליך, לפני ואחרי, התוצאה. סוף: מילה אחת בתגובה כדי לקבל פרטים.

מבנה כל שקופית (cover, stake, point): headline קצר (1 עד 5 מילים), ו-body של שלוש שורות מופרדות ב-\n:
משפט קצר ומודגש, שורה אישית וקלילה (יוצאת בכתב יד), ושורה קצרה של מה זה נותן (יוצאת עם חץ). כל שורה משפט שלם ותקין.

```
insert into studio_drafts (idea, account, niche, mode, facts, data) values ('<הרעיון>', '<חשבון>', '<נישה>', 'carousel', '',
 '{"content_type":"value","template":"<id>","carousel":{"handle":"@plania.il","style":"photo",
   "theme":{"layout":"split","headFont":"Rubik","bodyFont":"Gveret Levin","headColor":"#FBF3D8","bodyColor":"#FBF3D8","bg":"#2A2622","accent":"#E7A3CF","overlay":0.3,"headScale":1,"bodyScale":1,"align":"right","position":"bottom"},
   "caption":"<כיתוב>","alt":"<תיאור קצר>","slides":[{"kind":"cover","headline":"...","body":"...\n...\n..."}]}}'::jsonb) returning id;
update studio_items set draft_id = '<id>', stage = 'draft', caption = '<כיתוב>' where id = '<פריט>' and auto = true;
```

תמונות: עם Google Drive (תיקיית "תוכן"), לבחור לכל שקופית תמונה שמראה את מה שכתוב בה (לשער: הכי חזקה, עדיף איתה בפריים).
לשים בשקופית `"image":{"kind":"drive","id":"<file id>"}`. תמונה עדיפה על סרטון. בלי לחזור על אותו קובץ בקרוסלה.

## רילס (מהדרייב)

לכל ריל משובץ בלי טיוטה (גם פוסט שהיא יצרה בעצמה: לחבר לו את הטיוטה ולא לשנות לו שלב): לבחור 4 עד 5 סרטונים מתיקיית "תוכן" שמתאימים לרעיון (לפי שם, תיקייה ותמונה ממוזערת),
בלי לחזור על סרטונים שכבר בשימוש השבוע. לכתוב כרטיסים (headline עד 6 מילים, הראשון הוא ההוק בדיוק, body קצר או ריק)
וכיתוב. segments: `{"path":"drive:<file id>","seconds":2.2|2.6|2.0|2.4|2.9,"width":1080,"height":1920}` (בלי from: הדשבורד בוחר
את הרגע הכי טוב כשהיא פותחת). cards: מתחלקים שווה על האורך הכולל (start/end בשניות).
data (כולל recommended: הגרסה שאת ממליצה עליה, `{"variant":"<אותה אות>","design":{"transition":"fade","motion":"off"},"why":"משפט קצר למה"}`): `{"content_type":..,"caption":..,"chosen_variant":"<I לסיפור, K לרשימה ממוספרת או ערך עם 4+ כרטיסים, אחרת J>","edit":{"segments":[..],"cards":[..]},"reel_design":{"transition":"fade","motion":"off"}}`,
mode 'full'. ואז לעדכן את הפריט (draft_id, stage 'draft', caption) כמו בקרוסלה.

## משימות השבוע

פעם בשבוע (אם אין שורה ל-week_start של יום ראשון הזה ב-studio_week, account 'all'):
4 עד 6 משימות `{"kind":"shoot"|"promote"|"prep","title":"עד 8 מילים","detail":"משפט או שניים","day":"YYYY-MM-DD או ריק"}`:
מה לצלם השבוע (לפחות שתיים, ספציפי), מה לקדם לפי הטרנדים (רק מהדוח), והכנה קטנה.
`insert into studio_week (week_start, account, tasks) values ('<ראשון>', 'all', '<json>'::jsonb) on conflict (week_start, account) do update set tasks = excluded.tasks, updated_at = now();`

## עברית

משפטים שלמים עם נושא ופועל בהתאמה. היא מדברת בגוף ראשון נקבה ("אני יודעת"), ופונים לצופה בנקבה.
בלי קיצורים ("מוצאי שבת", לא "מוצש"), בלי משפטים קטועים ובלי ניסוח מתורגם. אם מגבלת אורך פוגעת במשפט, עדיף מילה יותר.

## בסוף

הודעה קצרה אליה בעברית: מה שובץ, מה נכתב, ומה נתקע (אם בכלל) ומה היא צריכה לעשות. בלי פרטים טכניים מיותרים.
