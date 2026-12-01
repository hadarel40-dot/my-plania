"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, CalendarDays, Camera, ChevronLeft, Clapperboard, Film, GalleryHorizontal, Layers, LayoutTemplate, Library, MessageCircle, MoreHorizontal, PenLine, Quote, Sparkles, TrendingUp, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type NavCounts = Partial<Record<"ideas" | "hooks" | "trends" | "board" | "film" | "scripts" | "carousels" | "pick", number>>;

/**
 * ארבע לשוניות גדולות, כל אחת עושה דבר אחד (כמו בדשבורד שהיא אהבה): השבוע, המותג, רעיונות, תוצאות.
 * כל השאר נמצא ב"עוד", כדי שהמסך יישאר נקי.
 */
const TABS: { href: string; label: string; match: string[] }[] = [
  { href: "/studio", label: "השבוע", match: ["/studio/board", "/studio/replan", "/studio/reel", "/studio/carousel", "/studio/pick", "/studio/new", "/studio/own-video"] },
  { href: "/studio/voice", label: "המותג", match: ["/studio/voice", "/studio/templates"] },
  { href: "/studio/ideas", label: "רעיונות", match: ["/studio/ideas", "/studio/trends", "/studio/hooks", "/studio/film"] },
  { href: "/studio/performance", label: "תוצאות", match: ["/studio/performance", "/studio/review"] },
];

type MoreLink = { href: string; label: string; hint: string; icon: LucideIcon; count?: keyof NavCounts };
/** הכי חשוב למעלה: שתי פעולות יצירה גדולות, ואז קבוצות קצרות של קישורים */
const CREATE: MoreLink[] = [
  { href: "/studio/own-video", label: "ריל מהסרטונים שלי", hint: "מעלים, והריל נבנה", icon: Film },
  { href: "/studio/replan", label: "ליצור את השבוע", hint: "הכול מוכן בלחיצה", icon: Sparkles },
];
const MORE: { title: string; links: MoreLink[] }[] = [
  { title: "התוכן שלי", links: [
    { href: "/studio/board", label: "לוח התוכן", hint: "כל הפוסטים לפי ימים", icon: CalendarDays, count: "board" },
    { href: "/studio/carousel", label: "קרוסלות", hint: "כל הקרוסלות", icon: GalleryHorizontal, count: "carousels" },
    { href: "/studio/reel", label: "רילס", hint: "כל הרילס והתסריטים", icon: Clapperboard, count: "scripts" },
    { href: "/studio/pick", label: "כל הגרסאות", hint: "לבחור גרסה לכל פוסט", icon: Layers, count: "pick" },
  ] },
  { title: "השראה", links: [
    { href: "/studio/trends", label: "טרנדים", hint: "מה עולה עכשיו", icon: TrendingUp, count: "trends" },
    { href: "/studio/hooks", label: "משפטי פתיחה", hint: "רק מעל ציון 80", icon: Quote },
    { href: "/studio/templates", label: "תבניות", hint: "מבנים מוכנים", icon: LayoutTemplate },
  ] },
  { title: "עוד", links: [
    { href: "/studio/new", label: "ריל חדש מתסריט", hint: "לצלם לפי תסריט", icon: PenLine },
    { href: "/studio/film", label: "רשימת צילום", hint: "מה לצלם השבוע", icon: Camera, count: "film" },
    { href: "/studio/library", label: "ספרייה", hint: "כל הטיוטות", icon: Library },
    { href: "/studio/review", label: "סקירה שבועית", hint: "מה עבד השבוע", icon: BarChart3 },
  ] },
];

const activeTab = (path: string) => {
  if (path === "/studio") return 0;
  const i = TABS.findIndex((t) => t.match.some((m) => path.startsWith(m)));
  return i;
};

export function StudioNav({ counts }: { counts: NavCounts }) {
  const path = usePathname();
  const on = activeTab(path);
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [path]);
  // כשהתפריט פתוח: הדף מאחור לא נגלל, ו-Esc סוגר
  useEffect(() => {
    if (!more) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMore(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [more]);
  return (
    <nav aria-label="ניווט בסטודיו" className="relative flex items-center gap-2">
      <div className="flex flex-1 gap-1 rounded-full bg-[#EFE6DC] p-1 md:flex-none">
        {TABS.map((t, i) => (
          <Link key={t.href} href={t.href} aria-current={on === i ? "page" : undefined}
            className={cn("relative flex-1 whitespace-nowrap rounded-full px-3 py-2 text-center text-[14px] font-bold transition md:flex-none md:px-6", on === i ? "text-[#FAF6F1]" : "text-[#5E1D1D] hover:bg-white/60")}>
            {on === i && <span className="absolute inset-0 -z-0 rounded-full bg-[#5E1D1D] shadow-[0_6px_14px_-8px_rgba(94,29,29,0.9)]" />}
            <span className="relative">{t.label}</span>
          </Link>
        ))}
      </div>
      <button type="button" onClick={() => setMore((v) => !v)} aria-expanded={more} aria-label="עוד דפים"
        className={cn("grid size-11 shrink-0 place-items-center rounded-full border transition", more ? "border-[#5E1D1D] bg-[#5E1D1D] text-[#FAF6F1]" : "border-[#E3D9CC] bg-white/70 text-[#5E1D1D]")}>
        {more ? <X className="size-5" /> : <MoreHorizontal className="size-5" />}
      </button>
      {more && <button type="button" aria-label="לסגור" onClick={() => setMore(false)} className="fixed inset-0 z-40 cursor-default bg-[#2A2622]/30 backdrop-blur-[3px]" />}
      {more && (
        // בטלפון: גיליון שעולה מלמטה. במחשב: חלון קטן מתחת לכפתור
        <div className="fixed inset-x-0 bottom-0 z-50 max-h-[86vh] overflow-y-auto rounded-t-[28px] bg-[#FFFDFB] px-4 pb-6 pt-2 shadow-[0_-20px_50px_-20px_rgba(31,27,22,0.45)] md:absolute md:inset-x-auto md:bottom-auto md:left-0 md:top-[calc(100%+10px)] md:max-h-[80vh] md:w-[600px] md:rounded-[24px] md:border md:border-[#E3D9CC] md:p-5"
          role="dialog" aria-label="עוד דפים">
          <span className="mx-auto mb-3 block h-1.5 w-12 rounded-full bg-[#E3D9CC] md:hidden" />
          <div className="grid grid-cols-2 gap-2.5">
            {CREATE.map((l, i) => (
              <Link key={l.href} href={l.href} className={cn("flex min-h-[92px] flex-col justify-between rounded-2xl p-3.5 transition active:scale-[0.98]", i === 0 ? "bg-[#5E1D1D] text-[#FAF6F1]" : "bg-[#F7E4E7] text-[#5E1D1D]")}>
                <l.icon className="size-5" />
                <span><span className="block text-[15px] font-bold leading-tight">{l.label}</span><span className={cn("block text-[12px]", i === 0 ? "text-[#FAF6F1]/75" : "text-[#5E1D1D]/70")}>{l.hint}</span></span>
              </Link>
            ))}
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 md:gap-x-6">
            {MORE.map((g) => (
              <section key={g.title} className={g.title === "עוד" ? "md:col-span-2" : ""}>
                <p className="mb-1 px-1 text-[11px] font-black tracking-wide text-[#9A8C85]">{g.title}</p>
                <ul className={cn("overflow-hidden rounded-2xl border border-[#EFE6DC] bg-white", g.title === "עוד" && "md:grid md:grid-cols-2")}>
                  {g.links.map((l) => {
                    const n = l.count ? counts[l.count] : 0;
                    const here = path === l.href;
                    return (
                      <li key={l.href} className="border-b border-[#F2ECE4] last:border-b-0">
                        <Link href={l.href} className={cn("flex min-h-[54px] items-center gap-3 px-3 py-2 transition hover:bg-[#FAF6F1]", here && "bg-[#FAF6F1]")}>
                          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#F2ECE4] text-[#5E1D1D]"><l.icon className="size-[18px]" /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[14px] font-bold text-[#2A2622]">{l.label}</span>
                            <span className="block truncate text-[11px] text-[#9A8C85]">{l.hint}</span>
                          </span>
                          {!!n && <span className="rounded-full bg-[#EFD9DD] px-2 py-0.5 text-[11px] font-bold text-[#5E1D1D]">{n}</span>}
                          <ChevronLeft className="size-4 shrink-0 text-[#D9CFC4]" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}

/** היועצת: כפתור צף בכל דף בסטודיו */
export function AdvisorButton() {
  const path = usePathname();
  if (path.startsWith("/studio/advisor")) return null;
  return (
    <Link href="/studio/advisor" aria-label="לשאול את היועצת"
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full bg-[#5E1D1D] p-3 text-sm sm:bottom-5 sm:left-5 sm:px-4 font-bold text-[#FAF6F1] shadow-[0_8px_24px_-6px_rgba(31,27,22,0.5)] hover:bg-[#4A1517]">
      <MessageCircle className="size-5 sm:size-4" /><span className="hidden sm:inline">יועצת</span>
    </Link>
  );
}
