import { motion, useReducedMotion } from 'framer-motion';
import Stamp from '@/components/scrap/Stamp';

const NUMBERS = [
  { value: '2', label: 'מפגשים מעשיים', bg: '#DCE5DE', ink: '#3E5449', r: -4 },
  { value: '3', label: 'שעות בכל מפגש', bg: '#EEDADC', ink: '#5E1D1D', r: 3 },
  { value: '6', label: 'משתתפות בלבד', bg: '#F2E4BD', ink: '#5E1D1D', r: -2 },
  { value: 'חודש', label: 'של ליווי בוואטסאפ אחרי הקורס', bg: '#ECE2D4', ink: '#5E1D1D', r: 4 },
];

export default function CNumbers() {
  const reduce = useReducedMotion();
  return (
    <section className="bg-[#FAF6F1] px-5 pb-20 md:pb-28">
      <ul className="mx-auto max-w-[980px] grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
        {NUMBERS.map((n, i) => (
          <motion.li
            key={n.label}
            initial={reduce ? false : { opacity: 0, scale: 1.3, rotate: n.r * 3 }}
            whileInView={{ opacity: 1, scale: 1, rotate: n.r }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.5, delay: i * 0.12, ease: [0.3, 1.3, 0.5, 1] }}
          >
            <Stamp innerClassName="aspect-[4/5]" bg="#fffdf9">
              <div className="w-full h-full flex flex-col items-center justify-center text-center" style={{ background: n.bg, color: n.ink }}>
                <span className="font-heading text-[56px] md:text-[64px] leading-none">{n.value}</span>
                <span className="mt-2 px-3 text-[13px] md:text-[14px] leading-snug">{n.label}</span>
              </div>
            </Stamp>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
