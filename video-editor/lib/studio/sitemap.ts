import { BarChart3, CalendarDays, Camera, FolderOpen, GalleryHorizontal, Layers, LayoutTemplate, Lightbulb, MessageCircle, Palette, Quote, TrendingUp, type LucideIcon } from "lucide-react";

/**
 * מפת הסטודיו: ארבעה אזורים (כמו ארבע הלשוניות), וכל דף שייך לאזור אחד בלבד.
 * לכל דף משפט אחד: בשביל מה הוא. מכאן נבנים הלשוניות, השורה שבראש כל דף, והתפריט "עוד".
 */
export interface SitePage { href: string; label: string; hint: string; icon: LucideIcon; match?: string[] }
export interface Section { id: string; label: string; href: string; icon: LucideIcon; about: string; pages: SitePage[] }

export const SECTIONS: Section[] = [
  {
    id: "week", label: "השבוע", href: "/studio", icon: CalendarDays, about: "מה עולה, מתי, ומה מוכן",
    pages: [
      { href: "/studio", label: "השבוע", hint: "השבוע שלך ומה עולה היום. כאן מסמנים שפורסם וקובעים שעה", icon: CalendarDays },
      { href: "/studio/board", label: "לוח", hint: "כל הפוסטים לפי ימים ופורמט, גם שבועות קודמים והבאים", icon: Layers },
      { href: "/studio/library", label: "התוכן שלי", hint: "כל הרילס והקרוסלות שנוצרו, וכל הקבצים בדרייב, עם חיפוש", icon: FolderOpen, match: ["/studio/carousel"] },
      { href: "/studio/pick", label: "גרסאות", hint: "פוסטים שיש להם כמה גרסאות: בוחרים אחת", icon: GalleryHorizontal },
      { href: "/studio/film", label: "מה לצלם", hint: "השוטים שחסרים לפוסטים של השבוע", icon: Camera },
    ],
  },
  {
    id: "ideas", label: "רעיונות", href: "/studio/ideas", icon: Lightbulb, about: "על מה לעשות תוכן",
    pages: [
      { href: "/studio/ideas", label: "רעיונות", hint: "רעיונות מוכנים לפוסטים, רק עם הוק מעל ציון 80. שומרים או משבצים", icon: Lightbulb },
      { href: "/studio/trends", label: "טרנדים", hint: "מה עולה עכשיו ברשת, ואיך זה מתחבר לחשבונות שלך", icon: TrendingUp },
      { href: "/studio/hooks", label: "משפטי פתיחה", hint: "כל ההוקים החזקים במקום אחד, מהחזק לחלש", icon: Quote },
      { href: "/studio/templates", label: "תבניות", hint: "מבנים מוכנים לרילס ולקרוסלות שעובדים", icon: LayoutTemplate },
    ],
  },
  {
    id: "brand", label: "המותג", href: "/studio/voice", icon: Palette, about: "איך את נשמעת ונראית",
    pages: [
      { href: "/studio/voice", label: "הקול והעיצוב", hint: "הקול שלך, המילים שלך, הצבעים והגופנים. כל הכתיבה נשענת על זה", icon: Palette },
      { href: "/studio/advisor", label: "היועצת", hint: "שואלים שאלה על התוכן והאסטרטגיה, ומקבלים תשובה", icon: MessageCircle },
    ],
  },
  {
    id: "results", label: "תוצאות", href: "/studio/performance", icon: BarChart3, about: "מה עבד ומה לעשות יותר",
    pages: [
      { href: "/studio/performance", label: "תוצאות", hint: "המספרים מאינסטגרם, ומה הסטודיו למד מהם", icon: BarChart3 },
      { href: "/studio/review", label: "סקירה שבועית", hint: "סיכום של השבוע: מה עבד, מה לא, ומה עושים בשבוע הבא", icon: BarChart3 },
    ],
  },
];

/** דפי יצירה ודפים של פוסט אחד: בלי שורת לשוניות, יש להם כותרת משלהם */
export const FOCUS_PAGES = ["/studio/reel", "/studio/new", "/studio/own-video", "/studio/replan", "/studio/carousel-week"];

export function sectionOf(path: string) {
  const hit = (p: SitePage) => p.href === path || (p.href !== "/studio" && path.startsWith(p.href)) || (p.match ?? []).some((m) => path.startsWith(m));
  for (const s of SECTIONS) { const page = s.pages.find(hit); if (page) return { section: s, page }; }
  return null;
}
