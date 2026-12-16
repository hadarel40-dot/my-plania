import { motion, useReducedMotion } from 'framer-motion';
import { COURSE_PHOTO_VOICE } from '@/lib/course';
import Heading from '@/components/scrap/Heading';
import Polaroid from './Polaroid';

const PARAGRAPHS = [
  'היום אפשר לייצר תוכן בכמויות ולבנות אתר בשעה.',
  'אבל העסק שלך הוא לא רק פוסטים ואתר. הוא איך שאת מדברת עם הלקוחות, מה שעברת ומה שחשוב לך. דברים שרק את מביאה.',
  'אני לא רוצה שתשתמשי ב-AI כדי להיראות כמו כולן. אני רוצה שהוא יעזור לך להישמע יותר כמוך.',
];

export default function CVoice() {
  const reduce = useReducedMotion();
  return (
    <section className="bg-[#5E1D1D] px-5 md:px-8 py-20 md:py-28 overflow-hidden">
      <div className="mx-auto max-w-[1100px] grid md:grid-cols-[1fr_0.75fr] gap-14 md:gap-16 items-center">
        <div>
          <Heading dark kicker="הקול שלך" lines={['משתמשות ב-AI.', { t: '*לא מוותרות*', pad: 1.5 }, 'על עצמנו.']} />
          <div className="mt-8 space-y-4 max-w-[56ch]">
            {PARAGRAPHS.map((p, i) => (
              <motion.p
                key={p}
                className="text-[16px] md:text-[17px] leading-relaxed text-[#FAF6F1]/80"
                initial={reduce ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.8, delay: i * 0.08 }}
              >
                {p}
              </motion.p>
            ))}
          </div>
          <p className="mt-10 font-heading text-[24px] md:text-[32px] leading-snug text-[#FAF6F1]">
            הטכנולוגיה צריכה לעזור לעסק שלך להיות <span className="text-[#E3B7C0] text-[1.2em]">יותר הוא</span>, לא פחות.
          </p>
        </div>
        <Polaroid src={COURSE_PHOTO_VOICE} alt="ידיים כותבות במחברת לצד מחשב נייד וכוס תה" tilt={-2.5} tapes={['#EEDADC', '#DCE5DE']} />
      </div>
    </section>
  );
}
