# 32 סקילים לקלוד קוד, כל אחד בנפרד

מעתיקות את ההודעה של הסקיל, מדביקות בצ'אט של Claude Code (לשונית Code באפליקציה) ומאשרות. בסוף סוגרות ופותחות את האפליקציה מחדש.

## צוות הבנייה

**Superpowers**: שיטת עבודה שלמה: מתכננים, בודקים ורק אז בונים

```
תתקין לי את Superpowers לכל המחשב. תריץ:
npx skills add obra/superpowers -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Matt Pocock Skills**: סקילים להנדסה: תכנון, דיבאג וכתיבת קוד נקי

```
תתקין לי את Matt Pocock Skills לכל המחשב. תריץ:
npx skills add mattpocock/skills -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Ponytail**: דוחף את Claude לפתרון הקצר והפשוט ביותר

```
תתקין לי את Ponytail לכל המחשב. תריץ:
claude plugin marketplace add DietrichGebert/ponytail
claude plugin install ponytail@ponytail
אם הפקודה claude לא קיימת, תגיד לי אילו שורות להקליד בעצמי.
בסוף תגיד לי אם זה הצליח.
```

**GStack**: ביקורת, בדיקות והגנה לפני שמעלים לאוויר. עובד במק ובלינוקס

```
תתקין לי את GStack לכל המחשב. תריץ:
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack
cd ~/.claude/skills/gstack && ./setup --yes
אם אני בווינדוס בלי WSL, תעצור ותגיד לי.
בסוף תגיד לי אם זה הצליח.
```

**GSD**: פיתוח לפי מפרט, שלב אחרי שלב, עם הפקודות /gsd

```
תתקין לי את GSD לכל המחשב. תריץ:
npx -y get-shit-done-cc@latest --claude --global
בסוף תגיד לי אם זה הצליח.
```

**BMAD Method**: צוות סוכנים אג'ילי: אנליסטית, מנהל מוצר, ארכיטקט ומפתחת

```
תתקין לי את BMAD Method לכל המחשב. תריץ:
npx skills add bmad-code-org/BMAD-METHOD/skills/core-tools --skill '*' -g -a claude-code -y
npx skills add bmad-code-org/BMAD-METHOD/skills/method --skill '*' -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

## צוות העיצוב

**Taste**: כיוון אמנותי, כדי שהעיצוב לא ייראה גנרי

```
תתקין לי את Taste לכל המחשב. תריץ:
npx skills add Leonxlnx/taste-skill -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**UI UX Pro Max**: ידע עיצובי מקצועי: צבעים, פונטים וסגנונות

```
תתקין לי את UI UX Pro Max לכל המחשב. תריץ:
npx skills add nextlevelbuilder/ui-ux-pro-max-skill -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Impeccable**: ביקורת עיצוב ושיפור של מה שכבר קיים

```
תתקין לי את Impeccable לכל המחשב. תריץ:
npx skills add pbakaus/impeccable -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Archify**: מרעיון לשרטוט ארכיטקטורה

```
תתקין לי את Archify לכל המחשב. תריץ:
npx skills add tt-a1i/archify -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Understand Anything**: הופך פרויקט קוד למפה שמבינים

```
תתקין לי את Understand Anything לכל המחשב. תריץ:
npx skills add KnowifyLab/Understand-Anything -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Diagram Design**: דיאגרמות נקיות ומעוצבות

```
תתקין לי את Diagram Design לכל המחשב. תריץ:
npx skills add cathrynlavery/diagram-design -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

## צוות המחקר

**REA**: הנדסה לאחור: להבין איך משהו קיים בנוי

```
תתקין לי את REA לכל המחשב. תריץ:
npx skills add morluto/rea --skill reverse-engineer-anything -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Graphify**: ממסמכים וקבצים למפה שאפשר לשאול עליה. אחרי ההתקנה: /graphify .

```
תתקין לי את Graphify לכל המחשב. תריץ:
אם uv לא מותקן, תתקין אותו קודם: curl -LsSf https://astral.sh/uv/install.sh | sh
uv tool install graphifyy
graphify install
בסוף תגיד לי אם זה הצליח.
```

**Agent Reach**: קורא טוויטר, רדיט ויוטיוב

```
תתקין לי את Agent Reach לכל המחשב. תריץ:
npx skills add Panniantong/Agent-Reach -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Career Ops**: חיפוש עבודה: משרות, קורות חיים ומכתבים

```
תתקין לי את Career Ops לכל המחשב. תריץ:
npx skills add career-ops-hq/career-ops -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Headroom**: דוחס את מה שנשלח למודל וחוסך טוקנים. מוסיפים אחרון

```
תתקין לי את Headroom לכל המחשב. תריץ:
npx skills add headroomlabs-ai/headroom -g -a claude-code -y
אם uv לא מותקן, תתקין אותו קודם: curl -LsSf https://astral.sh/uv/install.sh | sh
uv tool install --python 3.13 "headroom-ai[all]"
ותסביר לי איך מפעילים את Claude Code דרכו עם headroom wrap claude.
בסוף תגיד לי אם זה הצליח.
```

**Last 30 Days**: מה אמרו על נושא ב-30 הימים האחרונים

```
תתקין לי את Last 30 Days לכל המחשב. תריץ:
npx skills add mvanhorn/last30days-skill -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

## צוות התוכן

**Anthropic Skills**: וורד, אקסל, PDF ומצגות

```
תתקין לי את Anthropic Skills לכל המחשב. תריץ:
npx skills add anthropics/skills -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**HyperFrames**: סרטונים שנבנים מקוד

```
תתקין לי את HyperFrames לכל המחשב. תריץ:
npx skills add heygen-com/hyperframes -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**PPT Master**: ממסמך למצגת

```
תתקין לי את PPT Master לכל המחשב. תריץ:
npx skills add hugohe3/ppt-master -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Humanizer**: מסיר סימנים של כתיבת AI

```
תתקין לי את Humanizer לכל המחשב. תריץ:
npx skills add blader/humanizer -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Marketing Skills**: שיווק וצמיחה: קופי, מחירים, SEO ועוד

```
תתקין לי את Marketing Skills לכל המחשב. תריץ:
npx skills add coreyhaines31/marketingskills -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

## צוות התפעול

**ECC**: סקילים לזיכרון, אבטחה ובדיקות

```
תתקין לי את ECC לכל המחשב. תריץ:
npx skills add affaan-m/ECC/.agents/skills --skill '*' -g -a claude-code -y
npx skills add affaan-m/ECC/skills/search-first -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Karpathy Skills**: קובץ כללים אחד נגד טעויות נפוצות

```
תתקין לי את Karpathy Skills לכל המחשב. תריץ:
npx skills add multica-ai/andrej-karpathy-skills -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Caveman**: תשובות קצרות שחוסכות טוקנים

```
תתקין לי את Caveman לכל המחשב. תריץ:
npx skills add JuliusBrussee/caveman -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Claude-Mem**: זיכרון בין שיחות (הסקילים. המנוע מותקן בנפרד)

```
תתקין לי את Claude-Mem לכל המחשב. תריץ:
npx skills add thedotmack/claude-mem -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**I Have ADHD**: התשובה קודם, בלי הקדמות

```
תתקין לי את I Have ADHD לכל המחשב. תריץ:
npx skills add ayghri/i-have-adhd -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

## בונוס

**find-skills**: שואלות "יש סקיל ל...?" והוא מחפש ומתקין

```
תתקין לי את find-skills לכל המחשב. תריץ:
npx skills add vercel-labs/skills --skill find-skills -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**RTL Hebrew Docs**: מסמכים בעברית מימין לשמאל: הצעת מחיר, חוזה, מכתב ומצגת, כ-PDF, Word או PowerPoint

```
תתקין לי את RTL Hebrew Docs לכל המחשב. תריץ:
npx skills add hadarel40-dot/my-plania --skill rtl-hebrew-docs -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**Content Score**: ציון שיווקי לכל פוסט, רילס או סטורי ש-Claude כותב: מה עובד, מה לשפר וכמה זה יעבוד ברשתות

```
תתקין לי את Content Score לכל המחשב. תריץ:
npx skills add hadarel40-dot/my-plania --skill content-score -g -a claude-code -y
בסוף תגיד לי אם זה הצליח.
```

**CodeBurn**: מראה לאן הטוקנים הולכים. אחרי ההתקנה: npx codeburn

```
תתקין לי את CodeBurn לכל המחשב. תריץ:
claude plugin marketplace add getagentseal/codeburn
claude plugin install codeburn@codeburn
אם הפקודה claude לא קיימת, תגיד לי אילו שורות להקליד בעצמי.
בסוף תגיד לי אם זה הצליח.
```
