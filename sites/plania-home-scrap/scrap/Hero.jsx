import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Image } from '@/components/ui/image';
import { COURSE_PHOTO } from '@/lib/course';
import Stamp from './Stamp';
import Doodle from './Doodle';

const EASE = [0.22, 1, 0.36, 1];

function Line({ children, delay }) {
  const reduce = useReducedMotion();
  return (
    <span className="block overflow-hidden pb-[0.12em]">
      <motion.span
        className="block"
        initial={reduce ? false : { y: '108%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 1, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

function Envelope() {
  return (
    <svg viewBox="0 0 200 140" className="w-full h-auto drop-shadow-[0_10px_18px_rgba(60,20,20,0.18)]" aria-hidden="true">
      <rect x="2" y="2" width="196" height="136" rx="4" fill="#fbf7f0" stroke="#e4d8c8" />
      <path d="M2 6 L100 78 L198 6" fill="#f3ebdf" stroke="#e4d8c8" />
      <path d="M2 138 L82 66 M198 138 L118 66" stroke="#eadfcf" fill="none" />
      <circle cx="100" cy="76" r="19" fill="#8E3B46" />
      <circle cx="100" cy="76" r="14" fill="none" stroke="#B0596A" strokeWidth="1.5" />
      <text x="100" y="83" textAnchor="middle" fontFamily="Bellefair, serif" fontSize="20" fill="#f3dfe2">P</text>
    </svg>
  );
}

function Collage() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yPhoto = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const yEnv = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const yStamp = useTransform(scrollYProgress, [0, 1], [0, 30]);
  const s = (v) => (reduce ? undefined : v);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[560px] aspect-[1/1] md:aspect-[11/10]">
      <motion.div
        className="absolute top-[6%] bottom-[5%] left-[10%] right-[4%] bg-white rounded-[2px] shadow-[0_18px_40px_rgba(60,20,20,0.10)]"
        initial={reduce ? false : { opacity: 0, rotate: 0 }}
        animate={{ opacity: 1, rotate: 3 }}
        transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
      />
      <motion.div className="absolute top-[11%] left-[20%] w-[62%]" style={{ y: s(yPhoto) }}>
        <motion.div
          className="relative bg-white p-2.5 pb-10 md:p-3 md:pb-12 shadow-[0_14px_30px_rgba(60,20,20,0.16)]"
          initial={reduce ? false : { opacity: 0, y: 60, rotate: -9 }}
          animate={{ opacity: 1, y: 0, rotate: -2.5 }}
          transition={{ duration: 1.2, delay: 0.35, ease: EASE }}
        >
          <Image src={COURSE_PHOTO} alt="שולחן עבודה עם מחשב נייד וכוס תה" className="block w-full aspect-[4/5]" />
          <span className="absolute bottom-3 md:bottom-4 inset-x-0 text-center font-heading text-[15px] md:text-[17px] text-[#5E1D1D]/80">
            מרעיון למערכת
          </span>
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-[#EEDADC]/80 rotate-[-4deg]" />
        </motion.div>
      </motion.div>
      <motion.div className="absolute top-[2%] left-0 w-[36%] z-10" style={{ y: s(yEnv) }}>
        <motion.div
          initial={reduce ? false : { opacity: 0, x: -70, rotate: -24 }}
          animate={{ opacity: 1, x: 0, rotate: -11 }}
          transition={{ duration: 1.1, delay: 0.7, ease: EASE }}
        >
          <Envelope />
        </motion.div>
      </motion.div>
      <motion.div className="absolute bottom-[2%] right-0 w-[31%] z-10" style={{ y: s(yStamp) }}>
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 1.4, rotate: 16 }}
          animate={{ opacity: 1, scale: 1, rotate: 6 }}
          transition={{ duration: 0.45, delay: 1.25, ease: [0.3, 1.4, 0.5, 1] }}
        >
          <Stamp bg="#fffdf9" innerClassName="bg-[#DCE5DE] aspect-[4/5] flex flex-col items-center justify-center gap-1 text-[#3E5449]">
            <Doodle name="plane" className="w-[42%] h-auto" delay={1.5} />
            <span className="font-heading text-[clamp(14px,2vw,20px)] leading-none">Plania's</span>
            <span className="text-[clamp(8px,0.9vw,10px)] tracking-[0.08em]">בית · עסק · טיול</span>
          </Stamp>
        </motion.div>
      </motion.div>
      <Doodle name="sparkle" className="absolute top-[38%] right-[0%] w-8 md:w-10 text-[#B5848E]" delay={1.6} />
      <Doodle name="bow" className="absolute bottom-[8%] left-[8%] w-14 md:w-16 text-[#8E3B46]" delay={1.8} />
    </div>
  );
}

export default function Hero() {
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
          <motion.p {...fade(0)} className="text-[12px] tracking-[0.06em] text-[#5E1D1D]/70">
            (מערכות חכמות לבית, לעסק ולטיול)
          </motion.p>
          <h1 className="mt-5 font-heading text-[#5E1D1D] text-[44px] leading-[1.06] md:text-[64px] lg:text-[76px]">
            <Line delay={0.12}>רעיונות שהופכים</Line>
            <Line delay={0.26}>
              למערכות{' '}
              <span className="relative inline-block text-[#A86A78]">
                שעובדות.
                <svg viewBox="0 0 120 12" preserveAspectRatio="none" className="absolute -bottom-1 right-0 w-full h-3" aria-hidden="true">
                  <motion.path
                    d="M118 7 C 90 2, 50 3, 2 8"
                    fill="none"
                    stroke="#B5848E"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, delay: 1.1, ease: 'easeInOut' }}
                  />
                </svg>
              </span>
            </Line>
          </h1>
          <motion.p {...fade(0.55)} className="mt-6 max-w-[440px] text-[17px] md:text-[18px] leading-relaxed text-[#2a1414]/75">
            אני הדראל. אני בונה אפליקציות, אתרים ותכנוני טיול שעושים סדר בחיים, ומלמדת בעלות עסקים לבנות לבד עם AI.
          </motion.p>
          <motion.div {...fade(0.7)} className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/plania"
              className="h-12 px-7 inline-flex items-center rounded-md border border-[#5E1D1D]/40 text-[#5E1D1D] text-[15px] font-semibold transition-colors hover:bg-[#5E1D1D]/5"
            >
              להכיר את Plania
            </Link>
            <Link
              to="/course"
              className="h-12 px-7 inline-flex items-center rounded-md bg-[#5E1D1D] text-[#faf6f1] text-[15px] font-semibold transition-colors hover:bg-[#4a1616]"
            >
              לקורס AI
            </Link>
          </motion.div>
        </div>
        <Collage />
      </div>
    </section>
  );
}
