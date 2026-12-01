"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, CalendarDays, Camera, ChevronLeft, Clapperboard, Film, GalleryHorizontal, Layers, LayoutTemplate, Library, Lightbulb, MessageCircle, MoreHorizontal, Palette, PenLine, Plus, Quote, Sparkles, TrendingUp, X, type LucideIcon } from "lucide-react";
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
    <nav aria-label="ניווט בסטודיו" className="relative flex items-center justify-end gap-2 md:justify-start">
      {/* בטלפון הלשוניות בסרגל התחתון; כאן נשאר רק "עוד" */}
      <div className="hidden flex-1 gap-1 rounded-full bg-[#EFE6DC] p-1 md:flex md:flex-none">
        {TABS.map((t, i) => (
          <Link key={t.href} href={t.href} aria-current={on === i ? "page" : undefined}
            className={cn("relative flex-1 whitespace-nowrap rounded-full px-3 py-2 text-center text-[14px] font-bold transition md:flex-none md:px-6", on === i ? "text-[#FAF6F1]" : "text-[#5E1D1D] hover:bg-white/60")}>
            {on === i && <span className="absolute inset-0 -z-0 rounded-full bg-[#5E1D1D] shadow-[0_6px_14px_-8px_rgba(94,29,29,0.9)]" />}
            <span className="relative">{t.label}</span>
          </Link>
        ))}
      </div>
      <div className="hidden md:block"><CreateButton /></div>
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

const CREATE_ALL: MoreLink[] = [
  { href: "/studio/own-video", label: "ריל מהסרטונים שלי", hint: "מעלים סרטונים, והריל נבנה עם כתוביות", icon: Film },
  { href: "/studio/reel?mode=carousel", label: "קרוסלה חדשה", hint: "רעיון אחד, שקופיות מעוצבות עם התמונות שלך", icon: GalleryHorizontal },
  { href: "/studio/replan", label: "ליצור את השבוע", hint: "כל הפוסטים של השבוע, מוכנים", icon: Sparkles },
  { href: "/studio/new", label: "ריל מתסריט", hint: "תסריט ורשימת שוטים לצילום", icon: PenLine },
];

/** גיליון היצירה: כל מה שאפשר ליצור, במקום אחד */
function CreateSheet({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onClose]);
  return (
    <>
      <button type="button" aria-label="לסגור" onClick={onClose} className="fixed inset-0 z-[60] cursor-default bg-[#2A2622]/30 backdrop-blur-[3px]" />
      <div role="dialog" aria-label="ליצור" className="fixed inset-x-0 bottom-0 z-[61] rounded-t-[28px] bg-[#FFFDFB] px-4 pb-8 pt-2 shadow-[0_-20px_50px_-20px_rgba(31,27,22,0.45)] md:inset-x-auto md:bottom-auto md:left-1/2 md:top-24 md:w-[460px] md:-translate-x-1/2 md:rounded-[24px] md:p-5">
        <span className="mx-auto mb-3 block h-1.5 w-12 rounded-full bg-[#E3D9CC] md:hidden" />
        <p className="s-serif mb-3 px-1 text-[22px] text-[#5E1D1D]">מה יוצרים?</p>
        <div className="grid gap-2">
          {CREATE_ALL.map((l, i) => (
            <Link key={l.href} href={l.href} onClick={onClose} className={cn("flex min-h-[64px] items-center gap-3 rounded-2xl p-3 transition active:scale-[0.99]", i === 0 ? "bg-[#5E1D1D] text-[#FAF6F1]" : "border border-[#EFE6DC] bg-white text-[#2A2622] hover:border-[#5E1D1D]")}>
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", i === 0 ? "bg-white/15" : "bg-[#F2ECE4] text-[#5E1D1D]")}><l.icon className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold">{l.label}</span>
                <span className={cn("block text-[12px]", i === 0 ? "text-[#FAF6F1]/75" : "text-[#9A8C85]")}>{l.hint}</span>
              </span>
              <ChevronLeft className={cn("size-4 shrink-0", i === 0 ? "text-white/60" : "text-[#D9CFC4]")} />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

/** במחשב: כפתור "ליצור" ליד הלשוניות */
function CreateButton() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#5E1D1D] px-4 text-[14px] font-bold text-[#FAF6F1] shadow-[0_6px_14px_-8px_rgba(94,29,29,0.9)]">
        <Plus className="size-4" />ליצור
      </button>
      {open && <CreateSheet onClose={() => setOpen(false)} />}
    </>
  );
}

/**
 * בטלפון: סרגל ניווט קבוע בתחתית, כמו באינסטגרם. ארבע הלשוניות, ובאמצע כפתור "+" שפותח את גיליון היצירה.
 */
export function BottomBar() {
  const path = usePathname();
  const on = activeTab(path);
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const icons = [CalendarDays, Palette, Lightbulb, BarChart3];
  const tab = (i: number) => {
    const t = TABS[i];
    const Icon = icons[i];
    return (
      <Link key={t.href} href={t.href} aria-current={on === i ? "page" : undefined}
        className={cn("flex flex-1 flex-col items-center justify-center gap-0.5 pt-1 text-[11px] font-bold transition", on === i ? "text-[#5E1D1D]" : "text-[#9A8C85]")}>
        <span className={cn("grid h-7 w-12 place-items-center rounded-full transition", on === i && "bg-[#F7E4E7]")}><Icon className="size-[20px]" /></span>
        {t.label}
      </Link>
    );
  };
  return (
    <>
      <nav aria-label="ניווט ראשי" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E3D9CC] bg-[#FFFDFB]/95 pb-[max(env(safe-area-inset-bottom),6px)] backdrop-blur md:hidden">
        <div className="mx-auto flex h-[60px] max-w-md items-stretch px-2">
          {tab(0)}{tab(2)}
          <div className="flex flex-1 items-start justify-center">
            <button type="button" onClick={() => setOpen(true)} aria-label="ליצור"
              className="-mt-5 grid size-14 place-items-center rounded-full bg-[#5E1D1D] text-[#FAF6F1] shadow-[0_10px_24px_-8px_rgba(94,29,29,0.9)] ring-4 ring-[#FFFDFB] transition active:scale-95">
              <Plus className="size-7" />
            </button>
          </div>
          {tab(1)}{tab(3)}
        </div>
      </nav>
      {open && <CreateSheet onClose={() => setOpen(false)} />}
    </>
  );
}

/** היועצת: כפתור צף בכל דף בסטודיו */
export function AdvisorButton() {
  const path = usePathname();
  if (path.startsWith("/studio/advisor")) return null;
  return (
    <Link href="/studio/advisor" aria-label="לשאול את היועצת"
      className="fixed bottom-[88px] left-4 z-30 flex items-center gap-2 rounded-full border border-[#E3D9CC] bg-[#FFFDFB] p-3 text-sm font-bold text-[#5E1D1D] shadow-[0_8px_24px_-10px_rgba(31,27,22,0.5)] hover:border-[#5E1D1D] md:bottom-5 md:left-5 md:bg-[#5E1D1D] md:px-4 md:text-[#FAF6F1]">
      <MessageCircle className="size-5 sm:size-4" /><span className="hidden sm:inline">יועצת</span>
    </Link>
  );
}
