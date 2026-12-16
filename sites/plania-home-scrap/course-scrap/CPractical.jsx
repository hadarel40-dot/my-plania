import { motion, useReducedMotion } from 'framer-motion';
import Heading from '@/components/scrap/Heading';
import Doodle from '@/components/scrap/Doodle';
import Polaroid from './Polaroid';

// Hadarel's own photo: working on the laptop at home.
const LAPTOP_PHOTO = 'https://media.base44.com/images/public/6ac284b25278ab1689bc08f5/d50e8e6a137182646bc6cf984ad51ebc_hadarel-business.jpg';
const STEPS = [
  'אני לא רוצה שתצאי מהקורס עם רשימה של כלים חדשים ותחושה שיום אחד תצטרכי למצוא זמן ללמוד אותם.',
  'במהלך המפגשים נעבוד באופן מעשי, צעד אחר צעד, וניישם את מה שאנחנו לומדות על העסק שלך.',
  'נתחיל מהבסיס, גם אם עוד לא השתמשת ב-Claude או בכלי AI אחרים, ונבנה בהדרגה את היכולת שלך ליצור ולעבוד באופן עצמאי יותר.',
];

export default function CPractical() {
  const reduce = useReducedMotion();
  return (
    <section className="bg-[#F6EDEE] px-5 md:px-8 py-20 md:py-28 overflow-hidden">
      <div className="mx-auto max-w-[1100px] grid md:grid-cols-[1fr_0.85fr] gap-14 md:gap-16 items-center">
        <div>
          <Heading kicker="איך זה נראה בפועל" title="לא רק לומדות." accent="יוצרות." />
          <ol className="mt-8 space-y-5">
            {STEPS.map((s, i) => (
              <motion.li
                key={s}
                className="flex gap-4 text-[16px] md:text-[17px] leading-relaxed text-[#2a1414]/80"
                initial={reduce ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.8, delay: i * 0.1 }}
              >
                <span className="font-heading text-[28px] leading-none text-[#A86A78] w-8 shrink-0">0{i + 1}</span>
                {s}
              </motion.li>
            ))}
          </ol>
          <p className="mt-9 pt-6 border-t border-[#5E1D1D]/15 font-heading text-[20px] md:text-[23px] leading-snug text-[#5E1D1D]">
            המטרה היא שתצאי עם ידע מעשי, תוצרים ראשונים לעסק שלך (למשל פוסט או קרוסלה, אתר ראשון ותהליך אוטומטי אחד) ויכולת להמשיך להתנסות ולבנות גם בהמשך.
          </p>
        </div>
        <div className="relative">
          <Polaroid src={LAPTOP_PHOTO} alt="יד על מחשב נייד פתוח, על כרית בבית" caption="ככה זה נראה אצלי" focalPointY={0.4} />
          <Doodle name="pen" className="absolute -bottom-6 right-2 w-16 text-[#8E3B46]" delay={0.6} />
        </div>
      </div>
    </section>
  );
}
