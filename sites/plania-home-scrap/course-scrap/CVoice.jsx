import { motion, useReducedMotion } from 'framer-motion';
import { COURSE_PHOTO_VOICE } from '@/lib/course';
import Heading from '@/components/scrap/Heading';
import Polaroid from './Polaroid';

const PARAGRAPHS = [
  'אפשר לייצר היום תוכן בכמויות, לבנות אתר במהירות ולכתוב טקסטים בתוך שניות.',
  'אבל עסק הוא לא רק פוסטים, אתר ותהליכים אוטומטיים. הוא האישיות שלך, הדרך שבה את מדברת עם הלקוחות, הניסיון שצברת, הערכים שלך והדברים שרק את יכולה להביא לעסק.',
  'אני לא רוצה שתשתמשי ב-AI כדי להיראות כמו כולן. אני רוצה שתדעי להשתמש בו כדי להביא את עצמך לידי ביטוי טוב יותר.',
  'נלמד איך להיעזר בטכנולוגיה בלי לתת לה להחליט בשבילנו, איך לשמור על הקול האישי שלנו ואיך להפוך את הכלים האלה לעוזרים שלנו, ולא למי שמנהלים את העסק במקומנו.',
];

export default function CVoice() {
  const reduce = useReducedMotion();
  return (
    <section className="bg-[#5E1D1D] px-5 md:px-8 py-20 md:py-28 overflow-hidden">
      <div className="mx-auto max-w-[1100px] grid md:grid-cols-[1fr_0.75fr] gap-14 md:gap-16 items-center">
        <div>
          <Heading dark kicker="הקול שלך" title="אנחנו משתמשות ב-AI, אבל" accent="לא מוותרות על האנושיות שלנו." />
          <div className="mt-8 space-y-4 max-w-[56ch]">
            {PARAGRAPHS.map((p, i) => (
              <motion.p
                key={p}
                className="text-[16px] md:text-[17px] leading-relaxed text-[#faf6f1]/80"
                initial={reduce ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.8, delay: i * 0.08 }}
              >
                {p}
              </motion.p>
            ))}
          </div>
          <p className="mt-10 font-heading text-[24px] md:text-[32px] leading-snug text-[#faf6f1]">
            כי הטכנולוגיה אמורה לעזור לעסק שלך להיות <span className="text-[#E3B7C0]">יותר הוא</span>, לא פחות.
          </p>
        </div>
        <Polaroid src={COURSE_PHOTO_VOICE} alt="ידיים כותבות במחברת לצד מחשב נייד וכוס תה" tilt={-2.5} tapes={['#EEDADC', '#DCE5DE']} />
      </div>
    </section>
  );
}
