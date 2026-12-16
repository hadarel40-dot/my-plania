import { motion, useReducedMotion } from 'framer-motion';
import Title from './Title';

// Section heading: a kicker in brackets, then a playful multi-line Title.
export default function Heading({ kicker, lines, center = false, dark = false, className = '', size = 'text-[34px] md:text-[52px]' }) {
  const reduce = useReducedMotion();
  return (
    <div className={`${center ? 'text-center' : ''} ${className}`}>
      {kicker && (
        <motion.p
          className={`text-[11px] md:text-[12px] tracking-[0.08em] ${dark ? 'text-[#EEDADC]/70' : 'text-[#5E1D1D]/65'}`}
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          ({kicker})
        </motion.p>
      )}
      <Title lines={lines} center={center} dark={dark} className={`mt-3 ${size}`} />
    </div>
  );
}
