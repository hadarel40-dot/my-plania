import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Image } from '@/components/ui/image';

// A taped photo that settles into a slight tilt and drifts gently with the scroll.
export default function Polaroid({ src, alt, caption, tilt = 2.5, tapes = ['#DCE5DE', '#F2E4BD'], focalPointY, className = '' }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);
  return (
    <motion.div ref={ref} className={`relative mx-auto w-full max-w-[420px] ${className}`} style={reduce ? undefined : { y }}>
      <motion.div
        className="relative bg-white p-3 pb-14 shadow-[0_20px_44px_rgba(60,20,20,0.18)]"
        initial={reduce ? false : { opacity: 0, rotate: tilt * 3, y: 40 }}
        whileInView={{ opacity: 1, rotate: tilt, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <Image src={src} alt={alt} focalPointX={0.5} focalPointY={focalPointY ?? 0.5} className="block w-full aspect-[4/5]" />
        {caption && <span className="absolute bottom-4 inset-x-0 text-center font-heading text-[18px] text-[#5E1D1D]/80">{caption}</span>}
        <span className="absolute -top-3 right-8 w-24 h-6 rotate-[6deg]" style={{ background: tapes[0], opacity: 0.88 }} />
        <span className="absolute -top-3 left-8 w-20 h-6 rotate-[-5deg]" style={{ background: tapes[1], opacity: 0.88 }} />
      </motion.div>
    </motion.div>
  );
}
