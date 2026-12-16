import { motion, useReducedMotion } from 'framer-motion';
import Stamp from './Stamp';
import Doodle from './Doodle';
import Heading from './Heading';

const EASE = [0.22, 1, 0.36, 1];

const STEPS = [
  { n: '01', title: 'מדברות', text: 'את מספרת לי מה תוקע אותך ביום יום של העסק, ואני מקשיבה איפה הולך לך הזמן.', bg: '#EEDADC', doodle: 'glass', r: -3 },
  { n: '02', title: 'אני בונה', text: 'אתר, אפליקציה או תהליך אוטומטי, בדיוק לפי איך שהעסק שלך עובד. בלי תבניות.', bg: '#F2E4BD', doodle: 'pen', r: 2 },
  { n: '03', title: 'זה עובד', text: 'את מקבלת מערכת מוכנה, ויודעת להשתמש בה בעצמך. פחות בלגן, יותר זמן.', bg: '#DCE5DE', doodle: 'sparkle', r: -1.5 },
];

// How working together looks, as three stamped steps on the striped paper.
export default function AboutStamp() {
  const reduce = useReducedMotion();
  return (
    <section
      className="px-5 md:px-8 py-20 md:py-28 overflow-hidden"
      style={{ background: 'repeating-linear-gradient(90deg, #DCE5DE 0 28px, #E9EFEA 28px 56px)' }}
    >
      <div className="mx-auto max-w-[1040px]">
        <div className="mx-auto w-fit bg-[#FAF6F1]/85 px-8 py-6 md:px-12">
          <Heading center kicker="איך זה עובד" lines={['שלושה צעדים,', { t: '*וזהו.*', pad: 0 }]} size="text-[36px] md:text-[52px]" />
        </div>
        <div className="mt-12 md:mt-16 grid md:grid-cols-3 gap-8 md:gap-7">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={reduce ? false : { opacity: 0, y: 50, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: s.r }}
              viewport={{ once: true, margin: '0px 0px -12% 0px' }}
              transition={{ duration: 0.9, delay: i * 0.12, ease: EASE }}
              className="mx-auto w-full max-w-[330px]"
            >
              <Stamp bg="#fffdf9" innerClassName="bg-[#fffdf9] px-7 py-9 md:py-10 text-right">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-[40px] leading-none text-[#A86A78]">{s.n}</span>
                  <span className="grid place-items-center w-12 h-12 rounded-full" style={{ background: s.bg }}>
                    <Doodle name={s.doodle} className="w-7 h-7 text-[#5E1D1D]" delay={0.5 + i * 0.12} />
                  </span>
                </div>
                <h3 className="mt-6 font-heading text-[28px] leading-tight text-[#5E1D1D]">{s.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#2a1414]/75">{s.text}</p>
              </Stamp>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
