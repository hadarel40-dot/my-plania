"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, Check, Loader2, Megaphone, RefreshCw, Sparkles, Wrench } from "lucide-react";
import { db, studioCall, todayIL } from "@/lib/studio/client";
import { Btn, Panel, toast } from "./ui";
import { cn } from "@/lib/utils";

/**
 * הטייס האוטומטי בצד שלה: כשהיא נכנסת, הדשבורד בודק אם השבוע מוכן. אם המשימה הלילית לא הספיקה,
 * הוא משלים עכשיו, צעד אחרי צעד, ומראה בשורה אחת מה הוא עושה. אחרי כל צעד הלוח מתרענן.
 */
export function AutopilotStatus({ onStep }: { onStep: () => void }) {
  const [state, setState] = useState<"checking" | "working" | "done" | "error">("checking");
  const [line, setLine] = useState("");
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      for (let i = 0; i < 30; i++) {
        try {
          const r = await studioCall<{ done: boolean; did: string }>("autopilot", {});
          if (r.done) { setState(i === 0 ? "done" : "done"); setLine(i === 0 ? "החודש מתוכנן והשבוע מוכן" : "החודש מתוכנן והשבוע מוכן. הכנתי מה שהיה חסר"); if (i > 0) onStep(); return; }
          setState("working"); setLine(r.did); onStep();
        } catch (e) { setState("error"); setLine((e as Error).message); return; }
      }
      setState("done"); setLine("הכנתי חלק, ואמשיך בפעם הבאה");
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (state === "checking") return null;
  return (
    <div className={cn("flex items-center gap-2 rounded-2xl border px-3 py-2 text-[13px]", state === "error" ? "border-[#E8C9C9] bg-[#FBEDED] text-[#8A3B3B]" : "border-[#E3D9CC] bg-[#FFFDFB] text-[#4E4540]")} role="status">
      {state === "working" ? <Loader2 className="size-4 shrink-0 animate-spin text-[#5E1D1D]" /> : state === "done" ? <Check className="size-4 shrink-0 text-[#3E6B4F]" /> : <Sparkles className="size-4 shrink-0" />}
      <span className="font-bold text-[#5E1D1D]">טייס אוטומטי:</span>
      <span className="min-w-0 flex-1 truncate">{state === "working" ? `מתכננת לך את החודש · ${line}` : line}</span>
    </div>
  );
}

interface Task { kind: "shoot" | "promote" | "prep"; title: string; detail: string; day?: string }
const KIND = { shoot: { label: "מה לצלם", icon: Camera }, promote: { label: "מה לקדם לפי הטרנדים", icon: Megaphone }, prep: { label: "הכנה קטנה", icon: Wrench } } as const;
const sundayOf = (s: string) => { const d = new Date(`${s}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d.toISOString().slice(0, 10); };

/** משימות השבוע: מה לצלם, מה לקדם לפי הטרנדים, ומה להכין. מסמנים וי כשמסיימים */
export function WeekTasks({ refreshKey = 0 }: { refreshKey?: number }) {
  const week = sundayOf(todayIL());
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const key = `studio-tasks-${week}`;
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(key) ?? "{}")); } catch { /* מצב פרטי */ } }, [key]);
  useEffect(() => {
    db().from("studio_week").select("tasks").eq("week_start", week).eq("account", "all").maybeSingle().then(({ data }) => setTasks(((data?.tasks ?? []) as Task[])));
  }, [week, refreshKey]);
  const toggle = (k: string) => setDone((d) => { const n = { ...d, [k]: !d[k] }; try { localStorage.setItem(key, JSON.stringify(n)); } catch { /* מצב פרטי */ } return n; });
  const refresh = async () => {
    setBusy(true);
    try { setTasks((await studioCall<{ tasks: Task[] }>("week-tasks", {})).tasks); toast("המשימות עודכנו"); }
    catch (e) { toast((e as Error).message, true); }
    finally { setBusy(false); }
  };
  const groups = (["shoot", "promote", "prep"] as const).map((k) => ({ k, list: (tasks ?? []).filter((t) => t.kind === k) })).filter((g) => g.list.length);
  return (
    <Panel label="השבוע" title="המשימות" accent="שלך" aside={<Btn variant="ghost" busy={busy} onClick={refresh}><RefreshCw className="size-4" />לחשב מחדש</Btn>}>
      {!tasks ? <p className="text-[13px] text-[#6A6158]">טוענת...</p> : !tasks.length ? (
        <p className="text-[13px] text-[#6A6158]">המשימות של השבוע עוד לא מוכנות. הן נוצרות לבד אחרי שהשבוע משובץ, או בלחיצה על "לחשב מחדש".</p>
      ) : (
        <div className="space-y-4">
          {groups.map((g) => {
            const Icon = KIND[g.k].icon;
            return (
              <section key={g.k}>
                <p className="mb-1.5 flex items-center gap-1.5 text-[12px] font-black text-[#5E1D1D]"><Icon className="size-4" />{KIND[g.k].label}</p>
                <ul className="space-y-1.5">
                  {g.list.map((t) => {
                    const k = `${t.kind}-${t.title}`;
                    return (
                      <li key={k} className="flex items-start gap-2.5 rounded-xl bg-[#FAF6F1] p-2.5">
                        <button type="button" onClick={() => toggle(k)} aria-label={done[k] ? "לבטל סימון" : "סיימתי"} className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] border-[#5E1D1D]", done[k] && "bg-[#5E1D1D]")}>
                          {done[k] && <Check className="size-3 text-white" />}
                        </button>
                        <div className={cn("min-w-0", done[k] && "opacity-50 line-through")}>
                          <p className="text-[14px] font-bold text-[#2A2622]">{t.title}</p>
                          <p className="text-[12px] leading-relaxed text-[#6A6158]">{t.detail}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </Panel>
  );
}
