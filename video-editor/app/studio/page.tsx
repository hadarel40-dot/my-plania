"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { ACCOUNTS, NICHES, labelOf, type Account, type Stage } from "@/lib/studio/config";
import { db, studioCall, todayIL } from "@/lib/studio/client";
import { Btn, Loading, Note, Panel, Tag, toast } from "@/components/studio/ui";
import { MonthBoard, TodayPost, WeekBoard } from "@/components/studio/today";
import { AutopilotStatus, WeekTasks } from "@/components/studio/autopilot";
import { cn } from "@/lib/utils";

interface Rec { title: string; why: string; what_to_shoot: string; action: string; action_label: string; idea: string; account: string; niche: string; impact: string }
interface Item { id: string; title: string; account: Account; niche: string | null; format: string; stage: Stage; planned_date: string | null; notes: string; auto: boolean; draft_id: string | null; content_type?: string | null }

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** שבוע ישראלי: מתחיל ביום ראשון */
function weekStart(dateIso: string, offsetWeeks = 0) {
  const d = new Date(`${dateIso}T12:00:00`);
  d.setDate(d.getDate() - d.getDay() + offsetWeeks * 7);
  return d;
}

/** העמוד הראשי עונה על שאלה אחת: מה עושים היום. השבוע מופיע פעם אחת, בקטן */
export default function HomePage() {
  const today = todayIL();
  const [items, setItems] = useState<Item[] | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  // איזה חשבון מוצג (נשמר בטלפון, כדי שבפעם הבאה ייפתח אותו חשבון)
  const [account, setAccountState] = useState<string>("all");
  // מתעדכן אחרי כל צעד של הטייס האוטומטי, כדי שהלוח יראה מיד מה נוסף
  const [tick, setTick] = useState(0);
  // שבוע (מה עושים עכשיו) או חודש (התוכנית כולה, כמו פיד)
  const [view, setViewState] = useState<"week" | "month">("week");
  useEffect(() => { try { const v = localStorage.getItem("studio-account"); if (v) setAccountState(v); if (localStorage.getItem("studio-view") === "month") setViewState("month"); } catch { /* מצב פרטי */ } }, []);
  const setView = (v: "week" | "month") => { setViewState(v); try { localStorage.setItem("studio-view", v); } catch { /* מצב פרטי */ } };
  const setAccount = (v: string) => { setAccountState(v); try { localStorage.setItem("studio-account", v); } catch { /* מצב פרטי */ } };
  useEffect(() => {
    db().from("studio_items").select("*").neq("stage", "published").order("planned_date", { nullsFirst: false }).limit(300).then(({ data }) => setItems((data as Item[]) ?? []));
    db().from("studio_suggestions").select("id", { count: "exact", head: true }).eq("status", "new").then(({ count }) => setOpen(count ?? 0));
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <AccountSwitch value={account} onChange={setAccount} />
        <ViewSwitch value={view} onChange={setView} />
      </div>
      <AutopilotStatus onStep={() => setTick((t) => t + 1)} />
      {/* לכל חשבון לוח משלו. "שני החשבונות" מציג את שני הלוחות אחד מתחת לשני */}
      {(account === "all" ? ACCOUNTS.map((a) => a.value as string) : [account]).map((acc) => (
        view === "month" ? <MonthBoard key={acc} today={today} account={acc} refreshKey={tick} /> : <WeekBoard key={acc} today={today} account={acc} refreshKey={tick} />
      ))}
      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <TodayPost today={today} account={account} refreshKey={tick} />
        <WeekTasks refreshKey={tick} />
      </div>
      <Reset today={today} items={items} />
      <p className="text-center text-[12px] text-[#9A8C85]">
        {open ? <> · <Link href="/studio/ideas" className="font-bold text-[#5E1D1D] underline underline-offset-4">{open} רעיונות מחכים</Link></> : null}
      </p>
    </div>
  );
}

/** מעבר בין החשבונות באינסטגרם: שניהם יחד, או אחד מהם */
function AccountSwitch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const opts = [{ value: "all", label: "שני החשבונות" }, ...ACCOUNTS.map((a) => ({ value: a.value, label: a.label }))];
  return (
    <div className="flex gap-1 overflow-x-auto rounded-full bg-[#EFE6DC] p-1 [scrollbar-width:none] sm:inline-flex" role="radiogroup" aria-label="חשבון">
      {opts.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={cn("min-h-[40px] shrink-0 rounded-full px-4 text-[14px] font-bold transition", value === o.value ? "bg-[#5E1D1D] text-[#FAF6F1] shadow-[0_6px_14px_-8px_rgba(94,29,29,0.9)]" : "text-[#5E1D1D] hover:bg-white/60")}>
          <span dir={o.value === "all" ? "rtl" : "ltr"}>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

function ViewSwitch({ value, onChange }: { value: "week" | "month"; onChange: (v: "week" | "month") => void }) {
  return (
    <div className="inline-flex gap-1 rounded-full bg-[#EFE6DC] p-1" role="radiogroup" aria-label="תצוגה">
      {([["week", "שבוע"], ["month", "חודש"]] as const).map(([v, label]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={cn("min-h-[40px] rounded-full px-4 text-[14px] font-bold transition", value === v ? "bg-[#5E1D1D] text-[#FAF6F1]" : "text-[#5E1D1D] hover:bg-white/60")}>{label}</button>
      ))}
    </div>
  );
}

function Reset({ today, items }: { today: string; items: Item[] | null }) {
  const router = useRouter();
  const [recs, setRecs] = useState<Rec[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<number | null>(null);
  const key = `studio-reset-${today}`;
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(key) ?? "{}")); } catch { /* מצב פרטי */ } }, [key]);
  const toggle = (k: string) => setDone((d) => { const n = { ...d, [k]: !d[k] }; try { localStorage.setItem(key, JSON.stringify(n)); } catch { /* מצב פרטי */ } return n; });

  const load = async (refresh = false) => {
    setBusy(true);
    try { setRecs((await studioCall<{ plan: { recommendations: Rec[] } }>("today", { refresh })).plan.recommendations); setError(""); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };
  // מקופל כברירת מחדל, כדי שהשבוע יהיה במרכז. ההמלצות נטענות רק כשפותחים (חוסך בקשות AI)
  const [expanded, setExpanded] = useState(false);
  useEffect(() => { try { setExpanded(localStorage.getItem("studio-reset-open") === "1"); } catch { /* מצב פרטי */ } }, []);
  const toggleExpanded = () => setExpanded((v) => { try { localStorage.setItem("studio-reset-open", v ? "0" : "1"); } catch { /* מצב פרטי */ } return !v; });
  useEffect(() => { if (expanded && !recs) load(); }, [expanded]); // eslint-disable-line react-hooks/exhaustive-deps

  const week = useMemo(() => {
    const s = weekStart(today);
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(s); d.setDate(d.getDate() + i); return iso(d); }).filter((d) => d >= today);
  }, [today]);
  const empty = week.filter((d) => !(items ?? []).some((i) => i.planned_date === d)).length;
  const act = (r: Rec) => {
    if (r.action === "studio") router.push(`/studio/reel?${new URLSearchParams({ idea: r.idea || r.title, account: r.account, niche: r.niche })}`);
    else router.push(r.action === "board" ? "/studio/board" : r.action === "trends" ? "/studio/trends" : "/studio/performance");
  };
  const weekday = new Intl.DateTimeFormat("he-IL", { weekday: "long", timeZone: "Asia/Jerusalem" }).format(new Date());

  const rows: { k: string; title: string; rec?: Rec; i?: number }[] = [
    ...(empty ? [{ k: "fill", title: `למלא את השבוע (${empty === 1 ? "יום אחד פנוי" : `${empty} ימים פנויים`})` }] : []),
    ...(recs ?? []).map((r, i) => ({ k: `rec-${i}-${r.title}`, title: r.title, rec: r, i })),
  ];

  return (
    <Panel label={`היום · ${weekday}`} title="האיפוס" accent="שלך" aside={
      <div className="flex items-center gap-1">
        {expanded && <Btn variant="ghost" busy={busy} onClick={() => load(true)}>לחשב מחדש</Btn>}
        <Btn variant="line" className="min-h-[36px] px-3 text-[13px]" onClick={toggleExpanded} aria-expanded={expanded}>{expanded ? "לקפל" : empty ? `להציג (${empty} ימים פנויים)` : "להציג"}</Btn>
      </div>}>
      {!expanded ? <p className="text-[13px] text-[#6A6158]">המלצות להיום: מה לצלם, מה לשבץ ומה עולה בטרנדים. נפתח בלחיצה.</p> : <>
      {error && <Note tone="bad">{error}</Note>}
      {busy && !recs ? <Loading>מסתכלת על הטרנדים, הלוח והביצועים...</Loading> : (
        <ul className="divide-y divide-[#F0E8DF]">
          {rows.map((r) => (
            <li key={r.k} className="py-2.5">
              <div className="flex items-start gap-3">
                <button type="button" aria-label={done[r.k] ? "בטל סימון" : "סמני שבוצע"} onClick={() => toggle(r.k)}
                  className="-m-2.5 grid size-10 shrink-0 place-items-center">
                  <span className={cn("grid size-5 place-items-center rounded-full border-[1.5px] border-[#5E1D1D]", done[r.k] && "bg-[#5E1D1D]")}>
                    {done[r.k] && <Check className="size-3 text-[#FAF6F1]" />}
                  </span>
                </button>
                <button type="button" className={cn("flex-1 text-right text-[15px] font-semibold", done[r.k] && "text-[#9A8C85] line-through")} onClick={() => (r.rec ? setOpen(open === r.i ? null : r.i!) : null)}>
                  {r.title}
                  {r.rec && <span className="mr-2 align-middle"><Tag tone={r.rec.impact === "גבוהה" ? "butter" : undefined}>השפעה {r.rec.impact}</Tag></span>}
                </button>
              </div>
              {r.rec && open === r.i && (
                <div className="mr-8 mt-2 space-y-2 rounded-xl bg-[#F2ECE4] p-3 text-sm leading-relaxed">
                  <p><span className="font-bold">למה: </span>{r.rec.why}</p>
                  {r.rec.what_to_shoot && <p><span className="font-bold">מה לצלם: </span>{r.rec.what_to_shoot}</p>}
                  <p className="text-[11px] text-[#6A6158]">{labelOf(ACCOUNTS, r.rec.account)} · {labelOf(NICHES, r.rec.niche)}</p>
                  <Btn onClick={() => act(r.rec!)}>{r.rec.action_label || "לפעולה"}</Btn>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-[11px] text-[#6A6158]">לוחצים על משימה כדי לראות למה ומה לצלם. ההמלצות נשענות על הטרנדים, על הלוח, ועל נתוני אינסטגרם כשהם זמינים. בלי מספרים מומצאים.</p>
      </>}
    </Panel>
  );
}
