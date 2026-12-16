import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Image } from '@/components/ui/image';
import Doodle from './Doodle';

const EASE = [0.22, 1, 0.36, 1];
// Hadarel's own photo: working on the laptop at home.
const LAPTOP_PHOTO = 'https://media.base44.com/images/public/6ac284b25278ab1689bc08f5/d50e8e6a137182646bc6cf984ad51ebc_hadarel-business.jpg';

export default function CourseBlock() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [50, -50]);

  return (
    <section ref={ref} className="bg-[#F6EDEE] px-5 md:px-8 py-24 md:py-32 overflow-hidden">
      <div className="mx-auto max-w-[1100px] grid md:grid-cols-[1fr_0.9fr] gap-14 md:gap-16 items-center">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <p className="text-[11px] tracking-[0.08em] text-[#5E1D1D]/65">(חדש · קורס AI לבעלות עסקים)</p>
          <h2 className="mt-4 font-heading text-[40px] md:text-[58px] leading-[1.08] text-[#5E1D1D]">
            לבנות לבד,
            <br />
            <span className="text-[#A86A78]">בלי לחכות לאף אחד.</span>
          </h2>
          <p className="mt-6 max-w-[440px] text-[17px] leading-relaxed text-[#2a1414]/75">
            קורס מעשי שבו את בונה בעצמך אתר, עיצובים לרשתות, סרטונים ותהליכים אוטומטיים לעסק שלך, בעזרת AI. צעד אחר צעד, גם אם לא השתמשת בזה אף פעם.
          </p>
          <Link
            to="/course"
            className="mt-9 inline-flex h-12 px-8 items-center rounded-md bg-[#5E1D1D] text-[#faf6f1] text-[15px] font-semibold transition-colors hover:bg-[#4a1616]"
          >
            לפרטים על הקורס
          </Link>
        </motion.div>
        <motion.div className="relative mx-auto w-full max-w-[420px]" style={reduce ? undefined : { y }}>
          <motion.div
            className="relative bg-white p-3 pb-14 shadow-[0_20px_44px_rgba(60,20,20,0.16)]"
            initial={reduce ? false : { opacity: 0, rotate: 8, y: 40 }}
            whileInView={{ opacity: 1, rotate: 2.5, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 1.2, ease: EASE }}
          >
            <Image src={LAPTOP_PHOTO} alt="יד על מחשב נייד פתוח, על כרית בבית" focalPointX={0.5} focalPointY={0.4} className="block w-full aspect-[4/5]" />
            <span className="absolute bottom-4 inset-x-0 text-center font-heading text-[18px] text-[#5E1D1D]/80">ככה זה נראה אצלי</span>
            <span className="absolute -top-3 right-8 w-24 h-6 bg-[#DCE5DE]/85 rotate-[6deg]" />
            <span className="absolute -top-3 left-8 w-20 h-6 bg-[#F2E4BD]/85 rotate-[-5deg]" />
          </motion.div>
          <Doodle name="pen" className="absolute -bottom-6 -right-4 w-16 text-[#8E3B46]" delay={0.6} />
        </motion.div>
      </div>
    </section>
  );
}
