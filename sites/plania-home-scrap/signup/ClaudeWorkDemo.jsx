import { useEffect, useRef, useState } from 'react';
import { Check, FileSpreadsheet } from 'lucide-react';

const PROMPT = 'תסרקי את כל חיובי האשראי של החודש ותשווי למה שהיה בחודש שעבר';
const REPLY = 'סיימתי. סימנתי מה שדורש בדיקה והכנתי סיכום.';

// width of the skeleton bars per row, and which rows get flagged
const ROWS = [
  { a: 'w-24', b: 'w-10' },
  { a: 'w-32', b: 'w-12' },
  { a: 'w-20', b: 'w-10', flag: true },
  { a: 'w-28', b: 'w-14' },
  { a: 'w-24', b: 'w-10' },
  { a: 'w-32', b: 'w-12', flag: true },
];

export default function ClaudeWorkDemo({ className = '' }) {
  const [typed, setTyped] = useState(0);
  const [showFile, setShowFile] = useState(false);
  const [scan, setScan] = useState(-1);
  const [showReply, setShowReply] = useState(false);
  const timers = useRef([]);

  useEffect(() => {
    const later = (fn, ms) => {
      const id = setTimeout(fn, ms);
      timers.current.push(id);
    };

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setTyped(PROMPT.length);
      setShowFile(true);
      setScan(ROWS.length);
      setShowReply(true);
      return undefined;
    }

    const run = () => {
      setTyped(0);
      setShowFile(false);
      setScan(-1);
      setShowReply(false);

      let t = 500;
      for (let i = 1; i <= PROMPT.length; i += 1) {
        t += 42;
        later(() => setTyped(i), t);
      }
      t += 500;
      later(() => setShowFile(true), t);
      t += 900;
      for (let r = 0; r <= ROWS.length; r += 1) {
        later(() => setScan(r), t);
        t += 450;
      }
      t += 300;
      later(() => setShowReply(true), t);
      t += 4200;
      later(run, t);
    };

    run();
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []);

  const working = scan >= 0 && scan < ROWS.length;
  const done = showReply;

  return (
    <div
      className={`w-full max-w-[380px] mx-auto bg-white border border-[#5E1D1D]/20 rounded-2xl overflow-hidden shadow-[0_22px_44px_-18px_rgba(94,29,29,0.5),8px_8px_0_0_rgba(181,132,142,0.4)] ${className}`}
      dir="rtl"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between border-b border-[#5E1D1D]/10 px-4 py-3">
        <span className="font-heading text-lg text-[#5E1D1D]">Claude</span>
        <span className="flex items-center gap-2 text-xs font-bold text-[#5E1D1D]/70">
          <span
            className={`h-2 w-2 rounded-full transition-colors ${
              done ? 'bg-[#6a8f5a]' : working ? 'bg-[#A86A78] animate-pulse' : 'bg-[#5E1D1D]/25'
            }`}
          />
          {done ? 'הסתיים' : working ? 'עובד על זה' : 'ממתין'}
        </span>
      </div>

      <div className="space-y-3 px-4 py-4 h-[450px] overflow-hidden" style={{ overflowAnchor: 'none' }}>
        <div className="flex justify-start">
          <div className="relative max-w-[88%] rounded-2xl rounded-tr-sm bg-[#5E1D1D] text-sm leading-relaxed text-[#FAF6F1]">
            <span className="invisible block px-3.5 py-2.5">{PROMPT}</span>
            <span className="absolute inset-0 block px-3.5 py-2.5">
              {PROMPT.slice(0, typed)}
              {typed < PROMPT.length && (
                <span className="inline-block w-[2px] h-4 align-middle bg-[#FAF6F1] animate-pulse mr-0.5" />
              )}
            </span>
          </div>
        </div>

        <div
          className={`flex items-center gap-2 rounded-lg border border-[#5E1D1D]/20 bg-[#FAF6F1] px-3 py-2 w-fit transition-all duration-500 ${
            showFile ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          <FileSpreadsheet className="h-4 w-4 text-[#5E1D1D]" />
          <span className="text-xs font-bold text-[#5E1D1D]">חיובי אשראי.csv</span>
        </div>

        <div
          className={`rounded-xl border border-[#5E1D1D]/15 bg-[#FAF6F1] p-2 space-y-1.5 transition-opacity duration-500 ${
            showFile ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {ROWS.map((row, i) => {
            const active = scan === i;
            const passed = scan > i;
            return (
              <div
                key={i}
                className={`flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors duration-300 ${
                  active ? 'bg-[#A86A78]/30' : 'bg-transparent'
                }`}
              >
                <span className={`h-2 rounded-full bg-[#5E1D1D]/20 ${row.a}`} />
                <span className={`h-2 rounded-full bg-[#5E1D1D]/20 ${row.b}`} />
                <span className="flex-1" />
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold bg-[#A86A78] text-white transition-all duration-300 ${
                    row.flag && passed ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                  }`}
                >
                  לבדיקה
                </span>
              </div>
            );
          })}
        </div>

        <div
          className={`flex items-start gap-2 rounded-2xl rounded-tl-sm bg-[#FAF6F1] px-3.5 py-2.5 transition-all duration-500 ${
            showReply ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#6a8f5a]" />
          <span className="text-sm leading-relaxed text-[#5E1D1D]">{REPLY}</span>
        </div>
      </div>
    </div>
  );
}
