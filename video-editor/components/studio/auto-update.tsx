"use client";
import { useEffect } from "react";

/**
 * באפליקציה במסך הבית של האייפון הדף לא נטען מחדש גם אחרי שיצאה גרסה חדשה, והתיקונים לא מגיעים.
 * בכל כניסה לדף ובכל חזרה אליו בודקים מול השרת, ואם יש גרסה חדשה מרעננים (לא באמצע עבודה: רק כשאין טופס פעיל).
 */
export function AutoUpdate() {
  useEffect(() => {
    const mine = process.env.NEXT_PUBLIC_BUILD;
    if (!mine || mine === "dev") return;
    let busy = false;
    const check = async () => {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const r = await fetch("/api/version", { cache: "no-store" });
        const { build } = (await r.json()) as { build?: string };
        const working = document.querySelector("[aria-busy='true'], input[type=file]:disabled");
        if (build && build !== "dev" && build !== mine && !working) location.reload();
      } catch { /* בלי רשת: ננסה בפעם הבאה */ } finally { busy = false; }
    };
    void check();
    const onVis = () => void check();
    document.addEventListener("visibilitychange", onVis);
    const t = setInterval(check, 5 * 60_000);
    return () => { document.removeEventListener("visibilitychange", onVis); clearInterval(t); };
  }, []);
  return null;
}
