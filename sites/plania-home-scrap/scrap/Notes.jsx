import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { waLink } from '@/lib/products';
import Doodle from './Doodle';

const EASE = [0.22, 1, 0.36, 1];
const NOTES = [
  { text: 'שוב חמש בערב, ואין לי מושג מה מבשלים היום.', bg: '#E8DCCB', doodle: 'clip', r: -4 },
  { text: 'יש לי פתקים, אקסלים ותזכורות, ושום דבר לא מחובר.', bg: '#DCE5DE', doodle: 'glass', r: 3 },
  { text: 'אני רוצה אתר לעסק, בלי תקציב של חברת פיתוח.', bg: '#F2E4BD', doodle: 'pen', r: -2 },
  { text: 'הלקוחות שלי מחפשים מידע בין עשרות הודעות בוואטסאפ.', bg: '#EEDADC', doodle: 'bow', r: 4 },
  { text: 'אני רוצה לטייל, בלי לבזבז שבוע על תכנון.', bg: '#faf6f1', doodle: 'plane', r: -3 },
  { text: 'שמעתי על AI, ואין לי מושג מאיפה מתחילים.', bg: '#DCE5DE', doodle: 'sparkle', r: 2 },
];

function useDesktop() {
  const [d, setD] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(min-width: 768px)');
    const on = () => setD(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return d;
}

export default function Notes() {
  const reduce = useReducedMotion();
  const desktop = useDesktop();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], ['-14%', '10%']);

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#5E1D1D] py-20 md:py-28">
      <div className="px-5 text-center">
        <p className="text-[11px] tracking-[0.08em] text-[#EEDADC]/70">(אם זה מרגיש מוכר)</p>
        <h2 className="mt-3 font-heading text-[36px] md:text-[52px] leading-tight text-[#faf6f1]">
          תגידי לי אם זו <span className="text-[#E3B7C0]">את...</span>
        </h2>
      </div>
      <motion.div
        className="mt-12 md:mt-16 flex gap-5 md:gap-7 md:w-max md:mx-auto px-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-6 md:pb-0 [scrollbar-width:none]"
        style={desktop && !reduce ? { x } : undefined}
      >
        {NOTES.map((n, i) => (
          <motion.figure
            key={n.text}
            className="snap-center shrink-0 w-[230px] md:w-[240px] aspect-[1/1.02] p-6 flex flex-col items-center justify-center text-center shadow-[0_14px_30px_rgba(0,0,0,0.25)]"
            style={{ background: n.bg }}
            initial={reduce ? false : { opacity: 0, y: 50, rotate: 0 }}
            whileInView={{ opacity: 1, y: 0, rotate: n.r }}
            whileHover={reduce ? undefined : { rotate: 0, y: -6 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.9, delay: i * 0.08, ease: EASE }}
          >
            <Doodle name={n.doodle} className="w-11 h-11 text-[#5E1D1D]" delay={0.4 + i * 0.08} />
            <blockquote className="mt-4 font-heading text-[19px] leading-snug text-[#3a1a1a]">&quot;{n.text}&quot;</blockquote>
          </motion.figure>
        ))}
      </motion.div>
      <div className="mt-12 md:mt-16 text-center">
        <a
          href={waLink('היי הדראל, ראיתי את האתר ואשמח לדבר')}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 px-8 items-center rounded-md bg-[#DCE5DE] text-[#3E5449] text-[15px] font-semibold transition-colors hover:bg-[#cfdbd2]"
        >
          בואי נדבר
        </a>
      </div>
    </section>
  );
}
