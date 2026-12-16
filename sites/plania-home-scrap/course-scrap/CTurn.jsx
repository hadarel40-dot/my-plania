import { motion, useReducedMotion } from 'framer-motion';
import Stamp from '@/components/scrap/Stamp';
import Doodle from '@/components/scrap/Doodle';
import Title from '@/components/scrap/Title';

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
          <Doodle name="sparkle" className="mx-auto w-9 text-[#A86A78]" delay={0.5} />
          <Title center lines={['כאן AI יכול', { t: '*לשנות*', pad: 2 }, 'את התמונה.']} className="mt-4 text-[34px] md:text-[54px]" />
          <div className="mt-8 grid md:grid-cols-2 gap-5 md:gap-10 text-right text-[16px] md:text-[17px] leading-relaxed text-[#2a1414]/75">
            <p>לא כי הוא ינהל את העסק במקומך. הניסיון, היצירתיות וההיכרות עם הלקוחות נשארים שלך.</p>
            <p>אלא כי כשיודעים לעבוד איתו נכון, פתאום יש יותר אפשרויות. דברים שדרשו זמן, כסף או עזרה מבחוץ, את עושה לבד.</p>
          </div>
          <p className="mt-9 pt-7 border-t border-[#5E1D1D]/15 font-heading text-[22px] md:text-[28px] text-[#5E1D1D]">וזה בדיוק מה שנלמד בקורס.</p>
        </Stamp>
      </motion.div>
    </section>
  );
}
