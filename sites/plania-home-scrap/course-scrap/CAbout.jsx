import { motion, useReducedMotion } from 'framer-motion';
import Stamp from '@/components/scrap/Stamp';
import Doodle from '@/components/scrap/Doodle';
import Heading from '@/components/scrap/Heading';

const ITEMS = [
  'שני מפגשים מעשיים בני שלוש שעות כל אחד.',
  'עבודה על העסק שלך תוך כדי הלמידה.',
  'מדריך כתוב ומפורט עם כל מה שנלמד, צעד אחרי צעד. גם אם משהו לא יתיישב בערב, תצאי עם הכול כתוב ותוכלי לחזור אליו בבית, בקצב שלך.',
  'קבוצת וואטסאפ של משתתפות המחזור, שבה אני עונה לשאלות מתחילת הקורס ועד חודש לאחר סיומו. אפשר גם להתייעץ ולשתף בין המשתתפות.',
  'קבוצה קטנה ואינטימית, כדי שיהיה זמן להתייחס לכל אחת ולעסק שלה.',
  'ארוחת ערב בשני המפגשים.',
];

function Check({ delay }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 24 24" className="mt-1 w-5 h-5 shrink-0 text-[#4A6355]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.path d="M4 13c2 1.5 3.5 3 5 5 3-6 6.5-10 11-13" initial={reduce ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay }} />
    </svg>
  );
}

export default function CAbout() {
  const reduce = useReducedMotion();
  return (
    <section className="px-5 md:px-8 py-24 md:py-32 overflow-hidden" style={{ background: 'repeating-linear-gradient(90deg, #DCE5DE 0 28px, #E9EFEA 28px 56px)' }}>
      <div className="mx-auto max-w-[1100px] grid md:grid-cols-[0.85fr_1.15fr] gap-14 md:gap-14 items-start">
        <motion.div
          className="relative"
          initial={reduce ? false : { opacity: 0, y: 50, rotate: -5 }}
          whileInView={{ opacity: 1, y: 0, rotate: -1.5 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <Stamp innerClassName="bg-[#fffdf9] px-7 py-10 md:px-10 md:py-12">
            <p className="text-[11px] tracking-[0.08em] text-[#5E1D1D]/65">(מי מלמדת)</p>
            <h2 className="mt-3 font-heading text-[34px] md:text-[44px] text-[#5E1D1D]">קצת <span className="text-[#A86A78]">עליי</span></h2>
            <p className="mt-5 text-[16px] leading-relaxed text-[#2a1414]/80">
              אני הדראל. בניתי בעצמי, בעזרת AI ובלי מפתח, את Plania, אפליקציה לתכנון ארוחות וניהול הבית, את האתר שאת קוראת עכשיו, ומערכות ואתרים לעסקים קטנים.
            </p>
            <p className="mt-4 text-[16px] leading-relaxed text-[#2a1414]/80">
              אני עובדת עם הכלים האלה כל יום, בעסק שלי ובעסקים של אחרות, ולכן אני מלמדת רק את מה שאני באמת משתמשת בו.
            </p>
            <p className="mt-6 font-heading text-[20px] text-[#5E1D1D]">הדראל</p>
          </Stamp>
          <Doodle name="bow" className="absolute -bottom-8 -left-2 w-16 text-[#8E3B46]" delay={0.8} />
        </motion.div>
        <div className="bg-[#fffdf9] px-7 py-10 md:px-10 md:py-12 shadow-[0_18px_40px_rgba(60,20,20,0.10)] rotate-[0.8deg]">
          <Heading kicker="מה כלול" title="מה תקבלי" accent="במסגרת הקורס?" />
          <ul className="mt-7">
            {ITEMS.map((item, i) => (
              <motion.li
                key={item}
                className="flex gap-3 py-3.5 border-t border-dashed border-[#5E1D1D]/20 text-[15px] md:text-[16px] leading-relaxed text-[#2a1414]/85"
                initial={reduce ? false : { opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                transition={{ duration: 0.6, delay: i * 0.07 }}
              >
                <Check delay={0.2 + i * 0.07} />
                {item}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
