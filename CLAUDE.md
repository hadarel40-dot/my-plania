# my-plania

## שפה

כל ההודעות למשתמשת נכתבות בעברית: סיכומים, הסברים, שאלות ומה שהיא צריכה לעשות.

## Instagram skills (ig-*)

The voice profile lives in the repo at `.claude/instagram/voice.md`. The ig-* skills look for
`~/.claude/instagram/voice.md`, but in cloud sessions that file does not persist. At the start
of any ig-* task, copy `.claude/instagram/voice.md` to `~/.claude/instagram/voice.md` (or read
the repo copy directly). Write any voice updates back to the repo copy, and do the same for
`swipe.md` and other files the skills keep under `~/.claude/instagram/`.

All Instagram output is in Hebrew.

## הכפר: צוות הסוכנים

לעסק יש צוות של 7 סוכנים ב-`.claude/agents/`, וספריית ידע משותפת ב-`knowledge/` (להתחיל מ-`knowledge/README.md`).
הסשן הראשי הוא "הסוכנת הראשית": מפרקת את הבקשה של הדראל, שולחת לסוכנים המתאימים (Agent tool עם `subagent_type`), ומחברת את התשובות.

| סוכן | שם | תפקיד |
|---|---|---|
| `researcher` | מאיה החוקרת | טרנדים, מתחרים, מה ויראלי בתחום |
| `planner` | הילה המתכננת | מה עולה, מתי ובאיזה פורמט |
| `writer` | נטע הכותבת | כותבת בקול של הדראל: ריל, קרוסלה, כיתוב, דפים |
| `editor` | אורית העורכת | בודקת כל טיוטה מול הכללים לפני שהדראל רואה |
| `community` | גלית מנהלת הקהילה | טיוטות לתגובות ול-DM |
| `sales` | רותם אשת המכירות | הצעות מחיר לאתרים, לידים, דפי נחיתה |
| `librarian` | לירון הספרנית | היחידה שמעדכנת את `knowledge/`: משוב, תשובות, למידה, יומן |

הזרימה הרגילה: מאיה החוקרת > הילה המתכננת > נטע הכותבת > אורית העורכת > הדראל מאשרת > לירון הספרנית רושמת.
כשהדראל קוראת לסוכנת בשם ("תני למאיה..."), זו הסוכנת שצריך להפעיל.
- סוכנים שלא תלויים זה בזה רצים במקביל (למשל חוקרת וספרנית).
- כל טקסט עובר דרך `editor` לפני שהוא מוצג להדראל.
- כשהדראל עונה על שאלה או נותנת משוב, לשלוח ל-`librarian` כדי שזה יישמר.
- בסוף משימה, להוסיף את שורות היומן שהסוכנים החזירו ל-`knowledge/log.md`.
- לא מפרסמים ולא שולחים כלום בלי אישור מפורש שלה (`knowledge/rules.md`).

**כל שבוע:** הריצה "שבוע בכפר" (`.claude/weekly/village-week.md`, או `/week`) מפעילה את כל הצוות יחד ומכינה את התוכן לשבוע הבא בשני החשבונות, כטיוטות בסטודיו.
כשהדראל מבקשת "תכינו את השבוע" או משהו דומה, זה התהליך.

## סדנת הבנייה: סוכני GSD

לעבודת פיתוח (אתרים, אפליקציות, כלים) יש 33 סוכני `gsd-*` ב-`.claude/agents/`, מחולקים ל-9 צוותים.
פקודות `/gsd:*` מפעילות אותם בעצמן. השמות והצוותים שלהם ב-`.claude/agent-names.md`. לא משנים את המזהים הטכניים שלהם.
