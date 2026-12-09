# פרחים בקנה

- **כרטיס הספר:** `BRIEF.md`. לפני שכותבים, קוראים גם את הכללים בקובץ `../BOOK-PLAYBOOK.md`.
- **פרקים:** כל פרק נכתב בקובץ נפרד בתיקייה `parts/`. מספר 00 הוא הפרולוג, ומספר 99 הוא הקטע "בפרק הבא".
- **בניית הספר:**
  1. מחברים את `head.part` עם כל הקבצים שב־`parts/` לקובץ `book.html`.
  2. מריצים `python3 build_reader.py`, והסקריפט כותב את `reader/index.html`.
- **הקורא המקוון:** ארטיפקט עם ה־slug `124d2008-bcd3-4bf5-adfc-2e2e6f3bcc80`, בכתובת https://claude.ai/artifact/3G5NHcN4sHZoJesxQysUQF
  - אחרי כל פרק מפרסמים מחדש את `reader/index.html` עם publish_files, תמיד באותו ה־slug.
  - הקורא שומר את מקום הקריאה ב־localStorage, תחת המפתח `pirchim-reader-v1`.
