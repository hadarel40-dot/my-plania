import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** הגרסה שרצה עכשיו בשרת (לבדיקת "יצאה גרסה חדשה" בטלפון) */
export function GET() {
  return NextResponse.json({ build: process.env.VERCEL_GIT_COMMIT_SHA ?? "dev" }, { headers: { "cache-control": "no-store" } });
}
