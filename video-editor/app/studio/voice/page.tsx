"use client";
import { BrandKitEditor } from "@/components/studio/design-panel";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { ACCOUNTS, DEFAULT_VOICE, labelOf, type Account, type VoiceProfile } from "@/lib/studio/config";
import { db, formatDate, studioCall } from "@/lib/studio/client";
import { Btn, Field, Loading, Note, PageHead, Panel, inputCls, toast } from "@/components/studio/ui";
import { VoiceSuggestions, type Suggestion } from "@/components/studio/voice-suggestions";
import { Connections } from "@/components/studio/connections";
import { PLANIA_MAIN, PLANIA_PILLARS } from "@/lib/studio/pillars";

interface Row { account: Account; profile: Partial<VoiceProfile>; pending: Suggestion[]; built_at: string | null }

export default function VoicePage() {
  const [account, setAccount] = useState<Account>("hadarelifergan");
  const [rows, setRows] = useState<Row[] | null>(null);
  const load = () => db().from("studio_voice").select("account, profile, pending, built_at").then(({ data }) => setRows((data as Row[]) ?? []));
  useEffect(() => { load(); }, []);
  const row = rows?.find((r) => r.account === account);
  return (
    <>
      <PageHead label="למידה" title="הקול" accent="שלי" sub="כל טיוטה בסטודיו נכתבת לפי הפרופיל הזה. אפשר לבנות אותו מהכיתובים באינסטגרם ולתקן ידנית. כשאת מתקנת טיוטה, אציע מה להוסיף כאן.">
        {ACCOUNTS.map((a) => <Btn key={a.value} variant={account === a.value ? "solid" : "line"} onClick={() => setAccount(a.value)}>{a.label}</Btn>)}
      </PageHead>
      {account === "plania.il" && (
        <section className="mb-6 rounded-2xl border border-[#E3D9CC] bg-[#FFFDFB] p-4">
          <h2 className="s-serif mb-1 text-xl">המסרים <span className="s-accent">שחוזרים</span></h2>
          <p className="mb-1 text-[14px] font-bold text-[#5E1D1D]">{PLANIA_MAIN}</p>
          <p className="mb-3 text-[12px] text-[#6A6158]">כל פוסט שייך לאחד מהם, והסטודיו מגוון ביניהם (לא אותו מסר פעמיים בשבוע). רוב התוכן לא מוכר את Plania: לכל היותר פוסט אחד מכל שלושה מציג אותה כפתרון.</p>
          <div className="space-y-2">
            {PLANIA_PILLARS.map((p) => (
              <details key={p.id} className="rounded-xl bg-[#FAF6F1] px-3 py-2">
                <summary className="cursor-pointer text-[14px] font-bold text-[#2A2622]">{p.name}{!p.core && <span className="font-normal text-[#9A8C85]"> · מדי פעם</span>}<span className="block text-[12px] font-normal text-[#6A6158]">{p.idea}</span></summary>
                <ul className="mt-2 list-disc space-y-1 pr-5 text-[13px] text-[#4E4540]">{p.lines.map((l) => <li key={l}>{l}</li>)}</ul>
              </details>
            ))}
          </div>
        </section>
      )}
      {!rows ? <Loading /> : <Editor key={account + (row?.built_at ?? "")} account={account} row={row} onSaved={load} />}
      <section className="mt-6 rounded-2xl border border-[#E3D9CC] bg-[#FAF6F1] p-4">
        <h2 className="s-serif mb-1 text-xl">צבעים <span className="s-accent">ופונטים</span></h2>
        <p className="mb-3 text-[13px] text-[#4E4540]">ערכת המותג של {ACCOUNTS.find((a) => a.value === account)?.label}. בכל קרוסלה, "פונטים וצבעים" ואז "להחיל את המותג".</p>
        <BrandKitEditor key={account} account={account} />
      </section>
      <div className="mt-6"><Connections /></div>
    </>
  );
}

function WordList({ label, values, onChange }: { label: string; values: string[]; onChange: (v: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const add = () => { const v = draft.trim(); if (v && !values.includes(v)) onChange([...values, v]); setDraft(""); };
  return (
    <Field label={label}>
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#DDD4C6] bg-white/70 p-2">
        {values.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 border border-[#E3D9CC] bg-[#FAF6F1] px-2 py-0.5 text-sm">
            {v}<button type="button" aria-label={`להסיר ${v}`} onClick={() => onChange(values.filter((x) => x !== v))}><X className="size-3" /></button>
          </span>
        ))}
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} onBlur={add}
          placeholder="להוסיף ולהקיש Enter" className="min-w-[140px] flex-1 bg-transparent px-1 text-sm focus:outline-none" />
      </div>
    </Field>
  );
}

function Editor({ account, row, onSaved }: { account: Account; row?: Row; onSaved: () => void }) {
  const [form, setForm] = useState<VoiceProfile>({ ...DEFAULT_VOICE, audience: "", offer: "", ...(row?.profile ?? {}) });
  const [busy, setBusy] = useState("");
  const [pasted, setPasted] = useState("");
  const [note, setNote] = useState("");
  const set = <K extends keyof VoiceProfile>(k: K) => (v: VoiceProfile[K]) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setBusy("save");
    const { error } = await db().from("studio_voice").upsert({ account, profile: form });
    setBusy("");
    if (error) return toast(error.message, true);
    toast("הפרופיל נשמר");
    onSaved();
  };
  const build = async () => {
    setBusy("build");
    try {
      const res = await studioCall<{ used: number; note: string }>("voice-build", { account, text: pasted });
      setNote(`נבנה מ-${res.used} כיתובים מאינסטגרם${pasted ? " ומהטקסט שהדבקת" : ""}. ${res.note}`);
      onSaved();
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      setBusy("");
    }
  };
  const area = (k: "tone" | "sentence_style" | "audience" | "offer", label: string, rows = 2) => (
    <Field label={label}><textarea rows={rows} className={inputCls} value={form[k] ?? ""} onChange={(e) => set(k)(e.target.value)} /></Field>
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <Panel title={labelOf(ACCOUNTS, account)} aside={row?.built_at && <span className="text-[11px] text-[#6A6158]">נבנה {formatDate(row.built_at)}</span>}>
        {!row && <Note>עוד אין פרופיל לחשבון הזה. מוצג הקול הבסיסי מ-voice.md. אפשר לשמור אותו כמו שהוא או לבנות מהכיתובים.</Note>}
        <div className="mt-3 space-y-4">
          {area("tone", "טון", 3)}
          {area("sentence_style", "אורך ומבנה משפטים")}
          <WordList label="מילים וביטויים שלי" values={form.favorite_words} onChange={set("favorite_words")} />
          <WordList label="מילים שאני נמנעת מהן" values={form.avoid_words} onChange={set("avoid_words")} />
          <WordList label="כללים קבועים" values={form.rules} onChange={set("rules")} />
          <div className="grid gap-3 sm:grid-cols-2">{area("audience", "למי אני מדברת")}{area("offer", "מה אני מוכרת כאן")}</div>
          <Btn busy={busy === "save"} onClick={save}>שמירת הפרופיל</Btn>
        </div>
      </Panel>
      <div className="space-y-5">
        {(row?.pending?.length ?? 0) > 0 && <VoiceSuggestions account={account} suggestions={row!.pending} onDone={onSaved} />}
        <Panel title="לבנות מהכיתובים שלי">
          <p className="mb-3 text-sm text-[#6A6158]">קורא עד 20 כיתובים אחרונים של החשבון (אם הוא מחובר), ומוסיף טקסטים שתדביקי כאן. מחליף את השדות בפרופיל, אז אחר כך כדאי לעבור ולתקן.</p>
          <textarea rows={6} className={inputCls} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder="אפשר להדביק כאן כיתובים או תמלולים שכתבת" />
          <Btn className="mt-3 w-full" variant="green" busy={busy === "build"} onClick={build}>לבנות את הפרופיל</Btn>
          {note && <p className="mt-2 text-xs text-[#6A6158]">{note}</p>}
        </Panel>
      </div>
    </div>
  );
}
