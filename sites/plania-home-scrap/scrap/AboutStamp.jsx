import { motion, useReducedMotion } from 'framer-motion';
import Stamp from './Stamp';
import Doodle from './Doodle';

const EASE = [0.22, 1, 0.36, 1];

export default function AboutStamp() {
  const reduce = useReducedMotion();
  return (
    <section
      className="px-5 py-24 md:py-32 overflow-hidden"
      style={{ background: 'repeating-linear-gradient(90deg, #DCE5DE 0 28px, #E9EFEA 28px 56px)' }}
    >
      <motion.div
        className="relative mx-auto max-w-[600px]"
        initial={reduce ? false : { opacity: 0, y: 50, rotate: -5 }}
        whileInView={{ opacity: 1, y: 0, rotate: -1 }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration: 1.1, ease: EASE }}
      >
        <Stamp bg="#fffdf9" innerClassName="bg-[#fffdf9] px-7 py-12 md:px-14 md:py-16 text-center">
          <p className="text-[11px] tracking-[0.08em] text-[#5E1D1D]/65">(איך זה התחיל)</p>
          <p className="mt-5 font-heading text-[22px] md:text-[27px] leading-[1.45] text-[#5E1D1D]">
            &quot;התחתנתי צעירה, ופתאום היה צריך לנהל בית, לעבוד ולשלב הכול ביחד. היו לי <span className="text-[#A86A78] text-[1.15em]">מיליון דברים בראש</span>, אז התחלתי בקטן: דף, פתקים, אקסלים. וככה, לאט לאט, נולדה Plania.&quot;
          </p>
          <p className="mt-6 text-[14px] text-[#2a1414]/60">הדראל, Plania's</p>
        </Stamp>
        <motion.div
          className="absolute -bottom-8 -left-4 md:-left-10 w-[104px] md:w-[122px]"
          initial={reduce ? false : { opacity: 0, scale: 1.45, rotate: -18 }}
          whileInView={{ opacity: 1, scale: 1, rotate: -8 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 0.45, delay: 0.7, ease: [0.3, 1.4, 0.5, 1] }}
        >
          <Stamp bg="#fffdf9" innerClassName="bg-[#EEDADC] aspect-[4/5] flex flex-col items-center justify-center gap-1 text-[#5E1D1D]">
            <Doodle name="bow" className="w-12 h-12" delay={1} />
            <span className="font-heading text-[16px] leading-none">P's</span>
          </Stamp>
        </motion.div>
      </motion.div>
    </section>
  );
}
