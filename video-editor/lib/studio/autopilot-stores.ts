import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_VOICE, type Account, type TrendItem, type VoiceProfile } from "./config";
import type { BrandKit } from "./brand";
import { preferencesBlock, type Feedback } from "./insights";
import { voiceBlock } from "./server";
import { todayIL, type PilotItem, type PilotStore, type PilotTask } from "./autopilot";

const merge = (p: Record<string, unknown> | undefined): VoiceProfile => {
  const v = { ...DEFAULT_VOICE };
  for (const [k, val] of Object.entries(p ?? {})) {
    if (val === null || val === undefined || val === "" || (Array.isArray(val) && !val.length)) continue;
    (v as Record<string, unknown>)[k] = val;
  }
  return v;
};

/** כשהיא מחוברת (מהסטודיו): ישר מול הטבלאות */
export function sessionStore(supabase: SupabaseClient): PilotStore {
  let fb: Feedback[] | null = null;
  const feedback = async () => fb ??= ((await supabase.from("studio_feedback").select("kind, text, verdict, reason").order("created_at", { ascending: false }).limit(60)).data ?? []) as Feedback[];
  const profile = async (a: Account) => ((await supabase.from("studio_voice").select("profile").eq("account", a).maybeSingle()).data?.profile ?? {}) as Record<string, unknown>;
  return {
    async range(from, to) {
      const { data: items } = await supabase.from("studio_items").select("*").gte("planned_date", from).lte("planned_date", to);
      const ids = (items ?? []).flatMap((i) => (i.draft_id ? [i.draft_id as string] : []));
      const { data: ds } = ids.length ? await supabase.from("studio_drafts").select("id, mode, data").in("id", ids) : { data: [] };
      const { data: week } = await supabase.from("studio_week").select("*").order("week_start", { ascending: false }).limit(10);
      const { data: tr } = await supabase.from("studio_trends").select("date, items").eq("status", "done").order("date", { ascending: false }).limit(1).maybeSingle();
      return {
        items: (items ?? []) as PilotItem[],
        drafts: (ds ?? []).map((d) => ({ id: d.id as string, mode: d.mode as string, has_edit: !!(d.data as { edit?: unknown })?.edit, has_carousel: !!(d.data as { carousel?: unknown })?.carousel })),
        week: (week ?? []) as { week_start: string; account: string; tasks: PilotTask[]; updated_at: string }[],
        trends: tr ? { date: tr.date as string, items: (tr.items ?? []) as TrendItem[] } : null,
      };
    },
    async insertItem(row) { const { data, error } = await supabase.from("studio_items").insert({ ...row, auto: true }).select("id").single(); if (error) throw new Error(error.message); return data.id as string; },
    async updateItem(id, patch) { await supabase.from("studio_items").update(patch).eq("id", id); },
    async insertDraft(row) { const { data, error } = await supabase.from("studio_drafts").insert(row).select("id").single(); if (error) throw new Error(error.message); return data.id as string; },
    async updateDraft(id, data) { await supabase.from("studio_drafts").update({ data }).eq("id", id); },
    async saveTasks(weekStart, tasks) { await supabase.from("studio_week").upsert({ week_start: weekStart, account: "all", tasks, updated_at: new Date().toISOString() }); },
    async saveTrends(items, dropped) { await supabase.from("studio_trends").upsert({ date: todayIL(), status: "done", items, dropped, error: null }); },
    async voice(a) { return `${voiceBlock(merge(await profile(a)), a)}\n\n${preferencesBlock(await feedback())}`; },
    async kit(a) { return ((await profile(a)) as { brand?: BrandKit }).brand ?? null; },
    feedback,
  };
}

/** המשימה הלילית (בלי התחברות): רק דרך הפונקציות במסד, שבודקות את הסוד */
export function cronStore(db: SupabaseClient, secret: string): PilotStore {
  let ctx: { voice: Record<string, Record<string, unknown>>; feedback: Feedback[] } | null = null;
  const context = async () => {
    if (ctx) return ctx;
    const { data, error } = await db.rpc("studio_cron_context", { p_secret: secret });
    if (error) throw new Error(error.message);
    ctx = { voice: (data?.voice ?? {}) as Record<string, Record<string, unknown>>, feedback: (data?.feedback ?? []) as Feedback[] };
    return ctx;
  };
  const write = async (table: string, id: string | null, row: unknown) => {
    const { data, error } = await db.rpc("studio_cron_write", { p_secret: secret, p_table: table, p_id: id, p_row: row });
    if (error) throw new Error(error.message);
    return data as string;
  };
  return {
    async range(from, to) {
      const { data, error } = await db.rpc("studio_cron_range", { p_secret: secret, p_from: from, p_to: to });
      if (error) throw new Error(error.message);
      const tr = data?.trends as { date: string; items: TrendItem[] } | null;
      return { items: (data?.items ?? []) as PilotItem[], drafts: data?.drafts ?? [], week: data?.week ?? [], trends: tr ? { date: tr.date, items: tr.items ?? [] } : null };
    },
    insertItem: (row) => write("studio_items", null, row),
    async updateItem(id, patch) { await write("studio_items", id, patch); },
    insertDraft: (row) => write("studio_drafts", null, row),
    async updateDraft(id, data) { await write("studio_drafts", id, { data }); },
    async saveTasks(weekStart, tasks) { await write("studio_week", null, { week_start: weekStart, account: "all", tasks }); },
    async saveTrends(items, dropped) {
      const { error } = await db.rpc("studio_cron_trends", { p_secret: secret, p_date: todayIL(), p_status: "done", p_items: items, p_dropped: dropped, p_error: null });
      if (error) throw new Error(error.message);
    },
    async voice(a) { const c = await context(); return `${voiceBlock(merge(c.voice[a]), a)}\n\n${preferencesBlock(c.feedback)}`; },
    async kit(a) { const c = await context(); return ((c.voice[a] ?? {}) as { brand?: BrandKit }).brand ?? null; },
    async feedback() { return (await context()).feedback; },
  };
}
