-- נשמר כאן לתיעוד: הוחל במסד דרך apply_migration (studio_autopilot).
-- options לכל פוסט, טבלת studio_week למשימות השבוע, ו-studio_cron_range / studio_cron_write למשימה הלילית.
alter table public.studio_items add column if not exists options jsonb;
