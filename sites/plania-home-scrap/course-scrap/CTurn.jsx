import { motion, useReducedMotion } from 'framer-motion';
import Stamp from '@/components/scrap/Stamp';
import Doodle from '@/components/scrap/Doodle';

export default function CTurn() {
  const reduce = useReducedMotion();
  return (
    <section className="px-5 py-24 md:py-32 overflow-hidden" style={{ background: 'repeating-linear-gradient(90deg, #DCE5DE 0 28px, #E9EFEA 28px 56px)' }}>
      <motion.div
        className="relative mx-auto max-w-[760px]"
        initial={reduce ? false : { opacity: 0, y: 50, rotate: -4 }}
        whileInView={{ opacity: 1, y: 0, rotate: -1 }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <Stamp innerClassName="bg-[#fffdf9] px-7 py-12 md:px-16 md:py-16 text-center">
          <Doodle name="sparkle" className="mx-auto w-9 text-[#B5848E]" delay={0.5} />
          <p className="mt-4 font-heading text-[34px] md:text-[54px] leading-[1.1] text-[#5E1D1D]">
            כאן AI יכול <span className="text-[#A86A78]">לשנות את התמונה.</span>
          </p>
          <div className="mt-8 grid md:grid-cols-2 gap-5 md:gap-10 text-right text-[16px] md:text-[17px] leading-relaxed text-[#2a1414]/75">
            <p>לא כי הוא הולך לנהל את העסק במקומך, ולא כי הוא יכול להחליף את הניסיון, היצירתיות וההיכרות שלך עם הלקוחות שלך.</p>
            <p>אלא כי כשאת יודעת לעבוד איתו נכון, יש לך יותר אפשרויות. את יכולה ליצור, לבנות, להתנסות ולפתור בעיות שבעבר דרשו ממך הרבה יותר זמן, כסף או עזרה מבחוץ.</p>
          </div>
          <p className="mt-9 pt-7 border-t border-[#5E1D1D]/15 font-heading text-[22px] md:text-[28px] text-[#5E1D1D]">וזה בדיוק מה שנלמד לעשות בקורס.</p>
        </Stamp>
      </motion.div>
    </section>
  );
}
