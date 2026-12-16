import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Image } from '@/components/ui/image';
import { COURSE_DATES, COURSE_TIME_PLACE, COURSE_PHOTO_CREATE } from '@/lib/course';
import Stamp from '@/components/scrap/Stamp';
import Doodle from '@/components/scrap/Doodle';

const EASE = [0.22, 1, 0.36, 1];

function Line({ children, delay }) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-[0.12em]">
      <motion.span className="block" initial={reduce ? false : { y: '108%' }} animate={{ y: '0%' }} transition={{ duration: 1, delay, ease: EASE }}>
        {children}
      </motion.span>
    </span>
  );
}

function Collage() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yPhoto = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const yNote = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const yStamp = useTransform(scrollYProgress, [0, 1], [0, 30]);
  const s = (v) => (reduce ? undefined : v);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[560px] aspect-[1/1] md:aspect-[11/10]">
      <motion.div
        className="absolute top-[7%] bottom-[6%] left-[12%] right-[5%] bg-[#EEDADC]/70 rounded-[2px]"
        initial={reduce ? false : { opacity: 0, rotate: 0 }}
        animate={{ opacity: 1, rotate: -3 }}
        transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
      />
      <motion.div className="absolute top-[10%] left-[18%] w-[64%]" style={{ y: s(yPhoto) }}>
        <motion.div
          className="relative bg-white p-2.5 pb-10 md:p-3 md:pb-12 shadow-[0_14px_30px_rgba(60,20,20,0.16)]"
          initial={reduce ? false : { opacity: 0, y: 60, rotate: 8 }}
          animate={{ opacity: 1, y: 0, rotate: 2 }}
          transition={{ duration: 1.2, delay: 0.35, ease: EASE }}
        >
          <Image src={COURSE_PHOTO_CREATE} alt="מחשב נייד וטלפון עם פוסטים על שולחן עבודה" className="block w-full aspect-[4/5]" />
          <span className="absolute bottom-3 md:bottom-4 inset-x-0 text-center font-heading text-[15px] md:text-[17px] text-[#5E1D1D]/80">שני ערבים. הרבה תוצרים.</span>
          <span className="absolute -top-3 right-10 w-24 h-6 bg-[#DCE5DE]/90 rotate-[5deg]" />
        </motion.div>
      </motion.div>
      <motion.div className="absolute top-[3%] left-0 w-[40%] z-10" style={{ y: s(yNote) }}>
        <motion.div
          className="relative bg-[#F2E4BD] px-4 py-5 md:px-5 md:py-6 shadow-[0_12px_24px_rgba(60,20,20,0.18)]"
          initial={reduce ? false : { opacity: 0, x: -70, rotate: -20 }}
          animate={{ opacity: 1, x: 0, rotate: -7 }}
          transition={{ duration: 1.1, delay: 0.7, ease: EASE }}
        >
          <Doodle name="clip" className="absolute -top-6 right-3 w-9 text-[#5E1D1D]/70" delay={1.2} />
          <p className="text-[10px] md:text-[11px] text-[#5E1D1D]/70">ימי שלישי</p>
          <p className="mt-1 font-heading text-[22px] md:text-[28px] leading-none text-[#5E1D1D]">15.12 · 22.12</p>
          <p className="mt-2 text-[10px] md:text-[11px] text-[#5E1D1D]/70">18:00 עד 21:00</p>
        </motion.div>
      </motion.div>
      <motion.div className="absolute bottom-[2%] right-0 w-[32%] z-10" style={{ y: s(yStamp) }}>
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 1.4, rotate: 16 }}
          animate={{ opacity: 1, scale: 1, rotate: 6 }}
          transition={{ duration: 0.45, delay: 1.25, ease: [0.3, 1.4, 0.5, 1] }}
        >
          <Stamp innerClassName="bg-[#DCE5DE] aspect-[4/5] flex flex-col items-center justify-center gap-1 text-[#3E5449] text-center px-1">
            <Doodle name="sparkle" className="w-[34%] h-auto" delay={1.5} />
            <span className="font-heading text-[clamp(14px,2vw,20px)] leading-tight">6 משתתפות</span>
            <span className="text-[clamp(8px,0.9vw,10px)]">קבוצה קטנה</span>
          </Stamp>
        </motion.div>
      </motion.div>
      <Doodle name="pen" className="absolute bottom-[10%] left-[6%] w-14 md:w-16 text-[#8E3B46]" delay={1.8} />
    </div>
  );
}

export default function CHero() {
  const reduce = useReducedMotion();
  const fade = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: EASE },
  });
  return (
    <section className="relative overflow-hidden bg-[#faf6f1]">
      <div className="mx-auto max-w-[1200px] px-5 md:px-8 pt-12 pb-16 md:pt-20 md:pb-24 grid md:grid-cols-[1fr_1.05fr] gap-10 md:gap-12 items-center">
        <div>
          <motion.p {...fade(0)} className="text-[12px] tracking-[0.06em] text-[#5E1D1D]/70">(קורס AI לבעלות עסקים)</motion.p>
          <h1 className="mt-5 font-heading text-[#5E1D1D] text-[40px] leading-[1.08] md:text-[58px] lg:text-[68px]">
            <Line delay={0.12}>העסק שלך יכול</Line>
            <Line delay={0.24}>לעשות הרבה יותר.</Line>
            <Line delay={0.36}><span className="text-[#A86A78]">ואת לא צריכה</span></Line>
            <Line delay={0.48}><span className="text-[#A86A78]">לעשות הכול לבד.</span></Line>
          </h1>
          <motion.p {...fade(0.7)} className="mt-6 max-w-[440px] text-[16px] md:text-[17px] leading-relaxed text-[#2a1414]/75">
            {COURSE_DATES}
            <br />
            {COURSE_TIME_PLACE}
          </motion.p>
          <motion.div {...fade(0.85)} className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#signup" className="h-12 px-7 inline-flex items-center rounded-md bg-[#5E1D1D] text-[#faf6f1] text-[15px] font-semibold transition-colors hover:bg-[#4a1616]">
              להרשמה לקורס
            </a>
            <a href="#program" className="h-12 px-7 inline-flex items-center rounded-md border border-[#5E1D1D]/40 text-[#5E1D1D] text-[15px] font-semibold transition-colors hover:bg-[#5E1D1D]/5">
              מה לומדים
            </a>
          </motion.div>
        </div>
        <Collage />
      </div>
    </section>
  );
}
