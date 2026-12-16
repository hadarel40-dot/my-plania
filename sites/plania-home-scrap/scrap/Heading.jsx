import { motion, useReducedMotion } from 'framer-motion';

// Kicker in brackets, then a large light serif title with an optional accent part.
export default function Heading({ kicker, title, accent, center = false, dark = false, className = '', as: Tag = 'h2' }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`${center ? 'text-center' : ''} ${className}`}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      {kicker && (
        <p className={`text-[11px] md:text-[12px] tracking-[0.08em] ${dark ? 'text-[#EEDADC]/70' : 'text-[#5E1D1D]/65'}`}>({kicker})</p>
      )}
      <Tag
        className={`mt-3 font-heading text-[34px] md:text-[52px] leading-[1.12] ${dark ? 'text-[#faf6f1]' : 'text-[#5E1D1D]'} ${center ? 'mx-auto' : ''} max-w-[20ch]`}
        style={{ textWrap: 'balance' }}
      >
        {title}
        {accent && (
          <>
            {' '}
            <span className={dark ? 'text-[#E3B7C0]' : 'text-[#A86A78]'}>{accent}</span>
          </>
        )}
      </Tag>
    </motion.div>
  );
}
