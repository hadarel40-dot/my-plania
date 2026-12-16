import { motion, useReducedMotion } from 'framer-motion';
import Heading from '@/components/scrap/Heading';

const EASE = [0.22, 1, 0.36, 1];
const EVENINGS = [
  {
    n: '1', title: 'יסודות וחיבורים', date: '15.12', r: -1.5, tape: '#DCE5DE',
    steps: [
      'מכירות את Claude ולומדות לכתוב לו הוראות שנותנות תוצאה',
      'מחברות אותו למייל, ליומן ול-Drive שלך',
      'בונות סקיל ראשון שכותב בסגנון שלך',
      'פותחות פרויקט לעסק ומלמדות אותו מי את',
      'מגדירות ל-Claude מי את, איך את מדברת ומה את מוכרת, ומקבלות עוזרת תוכן שכותבת בקול שלך',
    ],
    outcome: 'תצאי עם Claude מחובר, סקיל, פרויקט עם זיכרון על העסק, ושיעורי בית קצרים לשבוע שבין הערבים.',
  },
  {
    n: '2', title: 'תוכן ואתר', date: '22.12', r: 1.5, tape: '#EEDADC',
    steps: [
      'כותבות דף סגנון אחד, כדי שהכול ייראה וישמע כמוך',
      'יוצרות קרוסלה וטיוטת סרטון לעסק',
      'פותחות מקום בטוח לשמור בו את העבודה (GitHub)',
      'כותבות מפרט, ו-Claude Code בונה את האתר דף אחרי דף',
      'מוסיפות טופס פניות ומעלות את האתר לכתובת זמנית',
    ],
    outcome: 'תצאי עם קרוסלה, טיוטת סרטון, אתר ראשון עם טופס פניות בכתובת זמנית ותכנית ל-30 הימים הבאים.',
  },
];

// Ruled notebook paper with a margin line.
const PAPER = {
  backgroundColor: '#fffdf9',
  backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 31px, rgba(74,99,85,0.16) 31px 32px)',
};

export default function CEvenings() {
  const reduce = useReducedMotion();
  return (
    <section className="bg-[#ECE2D4] px-5 md:px-8 py-20 md:py-28 overflow-hidden">
      <div className="mx-auto max-w-[1080px]">
        <Heading center kicker="התכנית" lines={['מה קורה', { t: 'בכל *ערב?*', pad: 2 }]} />
        <div className="mt-14 md:mt-16 grid md:grid-cols-2 gap-10 md:gap-12">
          {EVENINGS.map((e, i) => (
            <motion.article
              key={e.n}
              className="relative px-7 pt-10 pb-8 md:px-10 md:pt-12 shadow-[0_18px_40px_rgba(60,20,20,0.12)]"
              style={PAPER}
              initial={reduce ? false : { opacity: 0, y: 60, rotate: e.r * 4 }}
              whileInView={{ opacity: 1, y: 0, rotate: e.r }}
              viewport={{ once: true, margin: '0px 0px -12% 0px' }}
              transition={{ duration: 1.1, delay: i * 0.15, ease: EASE }}
            >
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-7 rotate-[-3deg]" style={{ background: e.tape, opacity: 0.9 }} />
              <span className="absolute top-0 bottom-0 right-12 w-px bg-[#A86A78]/45" aria-hidden="true" />
              <div className="pr-8">
                <p className="text-[12px] text-[#A86A78]">ערב {e.n} · {e.date} · 18:00 עד 21:00</p>
                <h3 className="mt-1 font-heading text-[30px] md:text-[36px] leading-tight text-[#5E1D1D]">{e.title}</h3>
                <ol className="mt-5 space-y-2">
                  {e.steps.map((s, k) => (
                    <li key={s} className="flex gap-3 text-[15px] md:text-[16px] leading-[2] text-[#2a1414]/85">
                      <span className="font-heading text-[18px] text-[#A86A78] w-4 shrink-0">{k + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
                <p className="mt-6 bg-[#F2E4BD]/70 px-4 py-3 text-[15px] font-semibold leading-relaxed text-[#5E1D1D]">{e.outcome}</p>
              </div>
            </motion.article>
          ))}
        </div>
        <p className="mt-12 max-w-[640px] mx-auto text-center text-[14px] leading-relaxed text-[#5E1D1D]/70">
          מביאות מחשב נייד. הכול נבנה בחשבונות שלך ושייך לך, ושום דבר לא נשלח, לא מתפרסם ולא משלם כסף בלי האישור שלך.
        </p>
      </div>
    </section>
  );
}
