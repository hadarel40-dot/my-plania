import { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import CoursePayButton from '@/components/course/CoursePayButton';
import { HandUnderline, Sparkle } from './SignupOrnaments';

export default function SignupPrice() {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    let cancelled = false;
    base44.functions
      .invoke('getCourseCouponStatus', {})
      .then((res) => {
        const data = res?.data ?? res;
        if (!cancelled && data?.active) setRemaining(data.remaining ?? 0);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="relative mt-12">
      <div className="absolute inset-x-0 -top-[34px] flex justify-center">
        <span className="rotate-[-3deg] bg-[#A86A78] text-[#2a2622] text-[11px] md:text-xs font-bold tracking-wide px-3 py-1 shadow-sm">
          מבצע חנוכה · חיסכון של 200 ₪
        </span>
      </div>

      <div className="relative border border-dashed border-[#FAF6F1]/40 px-5 pt-8 pb-6 md:px-8 md:pt-9">
        <Sparkle className="absolute top-2 left-3" size={13} color="#A86A78" />
        <Sparkle className="absolute bottom-3 right-3" size={10} color="#FAF6F1" delay={900} />

        <p className="text-[10px] md:text-[11px] font-bold tracking-[0.3em] text-[#FAF6F1]/55">המחיר הרגיל</p>

        <div className="mt-2 flex items-center justify-center gap-2.5">
          <span className="relative font-heading text-3xl md:text-4xl leading-none text-[#FAF6F1]/65">
            1,190 ₪
            <span
              className="absolute -inset-x-2 top-1/2 h-[2px] -translate-y-1/2 rotate-[-2deg] bg-[#A86A78]"
              aria-hidden="true"
            />
          </span>
          <X className="h-6 w-6 md:h-7 md:w-7 text-[#A86A78]" aria-hidden="true" />
        </div>

        <p className="mt-2 text-sm md:text-base font-bold">את זה לא תשלמי היום.</p>

        <div className="my-5 flex items-center justify-center gap-3 text-[#FAF6F1]/40" aria-hidden="true">
          <span className="h-px w-10 bg-current" />
          <ArrowDown className="h-4 w-4" />
          <span className="h-px w-10 bg-current" />
        </div>

        <p className="text-[10px] md:text-[11px] font-bold tracking-[0.3em] text-[#FAF6F1]/55">מחיר חנוכה</p>

        <p className="mt-2 font-heading text-5xl md:text-6xl leading-none tracking-tight">990 ₪</p>
        <HandUnderline className="mx-auto mt-2 block" width={160} color="#A86A78" />

        <p className="mt-3 text-xs md:text-sm leading-relaxed text-[#FAF6F1]/75">
          שני מפגשים, אוכל, וקבוצה של שש משתתפות בלבד.
        </p>

        <div className="mt-5 border-t border-[#FAF6F1]/20 pt-4">
          <p className="text-[10px] md:text-[11px] font-bold tracking-[0.3em] text-[#FAF6F1]/55">עם הקוד</p>

          <div className="mt-2 flex items-center justify-center gap-2.5">
            <span className="relative font-heading text-2xl md:text-3xl leading-none text-[#FAF6F1]/65">
              990 ₪
              <span
                className="absolute -inset-x-2 top-1/2 h-[2px] -translate-y-1/2 rotate-[-2deg] bg-[#A86A78]"
                aria-hidden="true"
              />
            </span>
            <ArrowLeft className="h-4 w-4 md:h-5 md:w-5 text-[#FAF6F1]/50" aria-hidden="true" />
            <span className="font-heading text-4xl md:text-5xl leading-none">790 ₪</span>
          </div>

          <p className="mt-2 text-xs md:text-sm leading-relaxed text-[#FAF6F1]/75">
            עוד 200 ₪ הנחה עם הקוד, לנרשמות הראשונות.
          </p>

          {remaining !== null && (
            <p className="mt-2 font-body font-bold text-sm md:text-base text-[#A86A78]">
              {remaining === 1
                ? 'נשאר מקום אחד במחיר הזה.'
                : `נשארו ${remaining} מקומות במחיר הזה.`}
            </p>
          )}

          <p className="mt-1 text-xs leading-relaxed text-[#FAF6F1]/65">
            הקוד יופיע ברגע הלחיצה על הכפתור.
          </p>
        </div>

        <div className="mt-5 border-t border-[#FAF6F1]/20 pt-4">
          <p className="font-body font-bold text-base md:text-xl leading-snug">או ב־4 תשלומים של 247.50 ₪</p>
        </div>
      </div>

      <CoursePayButton className="mt-6 inline-flex items-center justify-center w-full px-8 py-4 rounded-lg bg-[#FAF6F1] text-[#5E1D1D] font-bold text-base transition hover:bg-white" />
    </div>
  );
}