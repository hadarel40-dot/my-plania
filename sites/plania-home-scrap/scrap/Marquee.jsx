const ITEMS = ['רעיונות שהופכים למערכות שעובדות', 'אתרים', 'אפליקציות', 'תהליכים אוטומטיים', 'בונות לבד עם AI'];

function Row({ hidden, items }) {
  return (
    <div className="flex shrink-0" aria-hidden={hidden || undefined}>
      {[...items, ...items].map((t, i) => (
        <span key={i} dir="rtl" className="flex items-center gap-7 px-7 font-heading text-[17px] md:text-[19px] text-[#5E1D1D]/85 whitespace-nowrap">
          {t}
          <svg viewBox="0 0 48 48" className="w-3.5 h-3.5 text-[#A86A78]" aria-hidden="true">
            <path d="M24 6c1 10 4 15 14 18-10 3-13 8-14 18-1-10-4-15-14-18 10-3 13-8 14-18z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  );
}

export default function Marquee({ items = ITEMS }) {
  return (
    <div className="relative overflow-hidden bg-[#ECE2D4] border-y border-[#5E1D1D]/10 py-3.5" dir="ltr">
      <div className="flex w-max animate-[plania-marquee_45s_linear_infinite] motion-reduce:animate-none">
        <Row items={items} />
        <Row hidden items={items} />
      </div>
    </div>
  );
}
