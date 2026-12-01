"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FOCUS_PAGES, sectionOf } from "@/lib/studio/sitemap";
import { cn } from "@/lib/utils";

/**
 * בראש כל דף: הדפים של האזור שבו נמצאים, ומשפט אחד על הדף הנוכחי.
 * ככה תמיד ברור איפה את, מה יש לידך, ובשביל מה הדף הזה.
 */
export function SectionTabs() {
  const path = usePathname();
  if (FOCUS_PAGES.some((p) => path.startsWith(p))) return null;
  const hit = sectionOf(path);
  if (!hit) return null;
  const { section, page } = hit;
  return (
    <div className="mb-5">
      {section.pages.length > 1 && (
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="tablist" aria-label={section.label}>
          {section.pages.map((p) => {
            const on = p.href === page.href;
            return (
              <Link key={p.href} href={p.href} role="tab" aria-selected={on}
                className={cn("inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-bold transition",
                  on ? "border-[#5E1D1D] bg-[#5E1D1D] text-[#FAF6F1]" : "border-[#E3D9CC] bg-white/70 text-[#5E1D1D] hover:border-[#5E1D1D]")}>
                <p.icon className="size-4" />{p.label}
              </Link>
            );
          })}
        </div>
      )}
      <p className="mt-2 px-1 text-[13px] text-[#6A6158]"><span className="font-bold text-[#5E1D1D]">{page.label}:</span> {page.hint}</p>
    </div>
  );
}
