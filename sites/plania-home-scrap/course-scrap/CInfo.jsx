import { motion, useReducedMotion } from 'framer-motion';
import Heading from '@/components/scrap/Heading';
import Doodle from '@/components/scrap/Doodle';

const ROWS = [
  { label: 'שם הקורס', value: 'קורס AI לבעלות עסקים' },
  { label: 'מתי?', value: 'יום שלישי, 15.12, ויום שלישי, 22.12' },
  { label: 'שעות', value: '18:00 עד 21:00' },
  { label: 'איפה?', value: 'קליקה, איתמר' },
];

// The course details as an admission ticket with a tear-off stub.
export default function CInfo() {
  const reduce = useReducedMotion();
  return (
    <section className="bg-[#faf6f1] px-5 md:px-8 py-20 md:py-28 overflow-hidden">
      <div className="mx-auto max-w-[1000px]">
        <Heading center kicker="הפרטים" title="פרטי" accent="הקורס" />
        <motion.div
          className="relative mt-12 md:mt-14 grid md:grid-cols-[1fr_200px] bg-[#F2E4BD] shadow-[0_18px_40px_rgba(60,20,20,0.12)]"
          initial={reduce ? false : { opacity: 0, y: 40, rotate: 2 }}
          whileInView={{ opacity: 1, y: 0, rotate: -0.6 }}
          viewport={{ once: true, margin: '0px 0px -12% 0px' }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <dl className="grid grid-cols-2 gap-x-6 gap-y-7 px-7 py-9 md:px-10 md:py-10">
            {ROWS.map((r) => (
              <div key={r.label}>
                <dt className="text-[12px] text-[#5E1D1D]/65">{r.label}</dt>
                <dd className="mt-1 font-heading text-[20px] md:text-[24px] leading-snug text-[#5E1D1D]">{r.value}</dd>
              </div>
            ))}
          </dl>
          <div className="relative flex md:flex-col items-center justify-center gap-3 px-7 py-6 border-t-2 md:border-t-0 md:border-r-2 border-dashed border-[#5E1D1D]/30 text-[#5E1D1D] text-center">
            <Doodle name="sparkle" className="w-9 text-[#A86A78]" delay={0.6} />
            <div>
              <p className="font-heading text-[26px] leading-none">6 מקומות</p>
              <p className="mt-1 text-[12px] text-[#5E1D1D]/70">קבוצה קטנה ואינטימית</p>
            </div>
            <span className="hidden md:block absolute -top-3 -right-3 w-6 h-6 rounded-full bg-[#faf6f1]" />
            <span className="hidden md:block absolute -bottom-3 -right-3 w-6 h-6 rounded-full bg-[#faf6f1]" />
            <span className="md:hidden absolute -top-3 -right-3 w-6 h-6 rounded-full bg-[#faf6f1]" />
            <span className="md:hidden absolute -top-3 -left-3 w-6 h-6 rounded-full bg-[#faf6f1]" />
          </div>
        </motion.div>
        <div className="mt-16 grid md:grid-cols-[0.6fr_1fr] gap-6 md:gap-14">
          <h3 className="font-heading text-[30px] md:text-[42px] leading-tight text-[#5E1D1D]">למי הקורס <span className="text-[#A86A78]">מתאים?</span></h3>
          <div className="space-y-4 text-[16px] md:text-[17px] leading-relaxed text-[#2a1414]/80">
            <p>לבעלות עסקים שרוצות ללמוד להשתמש בכלי AI כדי ליצור תוכן, לבנות נכסים דיגיטליים ולייעל את העבודה שלהן.</p>
            <p>הקורס מתאים גם למי שעדיין לא התנסתה בכלים האלה, וגם למי שכבר התחילה לשחק איתם ורוצה להבין איך להפוך אותם לכלים מעשיים בעסק.</p>
          </div>
        </div>
        <p className="mt-12 text-[14px] leading-relaxed text-[#5E1D1D]/70 px-5 py-4 border border-dashed border-[#5E1D1D]/25 rounded-md">
          ההרשמה סופית, אין ביטולים או החזרים. הקורס מתארגן לפי מספר המשתתפות: אני שוכרת את המקום ומזמינה אוכל מראש, ולכן לא אוכל להחזיר תשלום אחרי ההרשמה.
          <br />
          חשוב לדעת: במהלך הקורס נעבוד עם Claude, Claude Code ו-GitHub. לעבודה עם Claude Code נדרש מנוי בתשלום של Claude, והתשלום מתבצע ישירות מול החברה ואינו כלול במחיר הקורס. את שאר הכלים אפשר להתחיל בגרסאות החינמיות.
        </p>
      </div>
    </section>
  );
}
