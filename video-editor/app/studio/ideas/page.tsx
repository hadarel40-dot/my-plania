"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { ACCOUNTS, NICHES, labelOf, type Account, type Niche } from "@/lib/studio/config";
import { db, formatDate } from "@/lib/studio/client";
import { Btn, Label, Loading, Note, PageHead, Panel, Select, Tag, inputCls, toast } from "@/components/studio/ui";
import { Suggestions } from "@/components/studio/suggestions";
import { SEASONAL } from "@/lib/studio/seasonal";
import { todayIL } from "@/lib/studio/client";

interface Item { id: string; title: string; account: Account; niche: Niche | null; notes: string; created_at: string; planned_date: string | null; format: string; auto: boolean }

export default function IdeasPage() {
  const router = useRouter();
  const [items, setItems] = useState<Item[] | null>(null);
  const [title, setTitle] = useState("");
  const [account, setAccount] = useState<Account>("hadarelifergan");
  const [niche, setNiche] = useState<Niche>("business");
  const load = () => db().from("studio_items").select("id, title, account, niche, notes, created_at, planned_date, format, auto").eq("stage", "idea").order("created_at", { ascending: false }).then(({ data }) => setItems((data as Item[]) ?? []));
  useEffect(() => { load(); }, []);
  useEffect(() => { const n = NICHES.filter((x) => x.account === account); if (!n.some((x) => x.value === niche)) setNiche(n[0].value); }, [account]); // eslint-disable-line react-hooks/exhaustive-deps

  const add = async () => {
    if (title.trim().length < 3) return toast("כתבי את הרעיון", true);
    const { error } = await db().from("studio_items").insert({ title: title.trim(), account, niche, stage: "idea", format: "reel" });
    if (error) return toast(error.message, true);
    setTitle("");
    load();
  };
  const remove = async (i: Item) => {
    if (!window.confirm(`למחוק את "${i.title}"?`)) return;
    await db().from("studio_items").delete().eq("id", i.id);
    load();
  };

  return (
    <>
      <PageHead label="תכנון" title="מאגר" accent="הרעיונות" sub="הצעות מהסטודיו, השראות שהבאת, ורעיונות ששמרת. מכאן שומרים ומשבצים ביום, או כותבים ריל או קרוסלה." />
      <div className="mb-8"><Suggestions /></div>
      {(() => {
        const today = todayIL();
        const weeks = SEASONAL.filter((w) => w.to >= today);
        if (!weeks.length) return null;
        return (
          <div className="mb-8">
            <Label className="mb-2">פרומפטים לחודש: רק להשלים את החסר</Label>
            <p className="mb-3 text-[12px] text-[#6A6158]">הסטודיו משבץ אותם לבד בשבוע שלהם, עם החסר מושלם לכל חשבון. לחיצה על פרומפט מעתיקה אותו לשורה למטה, כדי להשלים ולשמור בעצמך.</p>
            <div className="grid gap-3 md:grid-cols-2">
              {weeks.map((w) => (
                <Panel key={w.from} className={w.from <= today ? "ring-2 ring-[#E7A3CF]" : ""}>
                  <p className="mb-2 text-[13px] font-bold text-[#5E1D1D]">{w.label}{w.from <= today ? " · השבוע" : ""}</p>
                  <div className="space-y-1.5">
                    {w.prompts.map((p) => (
                      <button key={p.text} type="button" onClick={() => { setTitle(p.text); window.scrollTo({ top: document.getElementById("idea-input")?.offsetTop ?? 0, behavior: "smooth" }); }}
                        className="block w-full rounded-xl bg-[#FAF6F1] px-3 py-2 text-right text-[13px] leading-relaxed text-[#2A2622] hover:bg-[#F2ECE4]">
                        {p.text}{p.note && <span className="text-[#9A8C85]"> · {p.note}</span>}
                      </button>
                    ))}
                  </div>
                </Panel>
              ))}
            </div>
          </div>
        );
      })()}
      <Label className="mb-2">רעיונות ששמרת</Label>
      <Panel className="mb-5">
        <div className="flex flex-wrap items-end gap-2">
          <input id="idea-input" className={`${inputCls} min-w-[220px] flex-1`} value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="רעיון חדש, במשפט" />
          <Select value={account} onChange={setAccount} options={ACCOUNTS} className="w-auto" />
          <Select value={niche} onChange={setNiche} options={NICHES.filter((n) => n.account === account)} className="w-auto" />
          <Btn onClick={add}>להוסיף</Btn>
        </div>
      </Panel>
      {!items ? <Loading /> : items.length === 0 ? <Note>אין עדיין רעיונות. אפשר להוסיף כאן, או ללחוץ "לתכנן את השבוע" בעמוד הבית.</Note> : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {items.map((i) => (
            <Panel key={i.id} className="flex flex-col">
              <div className="mb-1.5 flex flex-wrap gap-1.5"><Tag tone={i.account === "plania.il" ? "green" : "butter"}>{labelOf(ACCOUNTS, i.account)}</Tag>{i.niche && <Tag>{labelOf(NICHES, i.niche)}</Tag>}{i.planned_date && <Tag>{formatDate(i.planned_date)}</Tag>}{i.format === "carousel" && <Tag>קרוסלה</Tag>}{i.auto && <Tag>אוטומטי</Tag>}</div>
              <h3 className="s-serif mb-1 text-lg leading-snug">{i.title}</h3>
              {i.notes && <p className="mb-3 whitespace-pre-line text-sm leading-relaxed text-[#4E4540]">{i.notes}</p>}
              <div className="mt-auto flex items-center gap-2">
                <Btn onClick={() => router.push(`/studio/reel?${new URLSearchParams({ idea: i.notes ? i.notes.split("\n\nלמה:")[0] : i.title, account: i.account, niche: i.niche ?? "", ...(i.format === "carousel" ? { mode: "carousel" } : {}) })}`)}>{i.format === "carousel" ? "לכתוב קרוסלה" : "לכתוב תסריט"}</Btn>
                <Link href="/studio/board" className="text-[13px] font-bold underline underline-offset-4">ללוח</Link>
                <button type="button" aria-label="מחיקה" onClick={() => remove(i)} className="mr-auto text-[#9A8C85] hover:text-[#2A2622]"><Trash2 className="size-4" /></button>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </>
  );
}
