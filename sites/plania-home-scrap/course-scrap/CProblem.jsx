import { motion, useReducedMotion } from 'framer-motion';
import Heading from '@/components/scrap/Heading';
import Doodle from '@/components/scrap/Doodle';

const EASE = [0.22, 1, 0.36, 1];
const POINTS = [
  { text: 'את צריכה לפרסם תוכן, אבל כל פוסט לוקח לך שעות.', bg: '#E8DCCB', doodle: 'clip', r: -3 },
  { text: 'את רוצה אתר לעסק, אבל הצעות המחיר שקיבלת מרגישות כמו הוצאה גדולה, ואת לא יודעת מאיפה להתחיל לבנות אחד בעצמך.', bg: '#DCE5DE', doodle: 'glass', r: 2 },
  { text: 'יש לך רעיונות לדברים שיכולים לקדם את העסק, אבל חסרים לך הזמן, הידע או התקציב כדי להוציא אותם לפועל.', bg: '#F2E4BD', doodle: 'pen', r: -2 },
  { text: 'ובינתיים, את ממשיכה לעשות הכול בעצמך, או משלמת לאחרים על דברים שאולי היית יכולה ליצור בעצמך.', bg: '#EEDADC', doodle: 'bow', r: 3 },
];

export default function CProblem() {
  const reduce = useReducedMotion();
  return (
    <section className="bg-[#5E1D1D] px-5 py-20 md:py-28 overflow-hidden">
      <Heading center dark kicker="המצב היום" title="כמה דברים בעסק שלך היו יכולים להיות" accent="פשוטים יותר?" />
      <ul className="mt-12 md:mt-16 mx-auto max-w-[1080px] grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-7">
        {POINTS.map((n, i) => (
          <motion.li
            key={n.text}
            className="p-6 md:p-7 min-h-[230px] flex flex-col items-center text-center shadow-[0_14px_30px_rgba(0,0,0,0.25)]"
            style={{ background: n.bg }}
            initial={reduce ? false : { opacity: 0, y: 50, rotate: 0 }}
            whileInView={{ opacity: 1, y: 0, rotate: n.r }}
            whileHover={reduce ? undefined : { rotate: 0, y: -6 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.9, delay: i * 0.1, ease: EASE }}
          >
            <Doodle name={n.doodle} className="w-10 h-10 text-[#5E1D1D]" delay={0.4 + i * 0.1} />
            <p className="mt-4 font-heading text-[19px] leading-snug text-[#3a1a1a]">{n.text}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
