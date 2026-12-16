import { motion, useReducedMotion } from 'framer-motion';

// Small hand-drawn marks (bow, paper clip, magnifier, pen, plane, sparkle) that draw
// themselves when they scroll into view.
const PATHS = {
  bow: [
    'M24 21c-5-7-15-10-16-3s9 6 16 3z',
    'M24 21c5-7 15-10 16-3s-9 6-16 3z',
    'M24 21l-6 17',
    'M24 21l7 16',
  ],
  clip: ['M30 9v24a7 7 0 0 1-14 0V13a5 5 0 0 1 10 0v19a2.5 2.5 0 0 1-5 0V16'],
  glass: ['M9 20a11 11 0 1 0 22 0a11 11 0 1 0-22 0', 'M28 28l11 11', 'M14 17a6 6 0 0 1 5-4'],
  pen: ['M33 8l7 7-21 21-9 2 2-9z', 'M29 12l7 7', 'M8 42c6-2 10 1 16-1'],
  plane: ['M6 23l35-14-11 31-8-12z', 'M22 28l19-19', 'M8 36c4 0 6-3 9-5'],
  sparkle: ['M24 6c1 10 4 15 14 18-10 3-13 8-14 18-1-10-4-15-14-18 10-3 13-8 14-18z'],
};

export default function Doodle({ name, className = '', color = 'currentColor', delay = 0, width = 1.6 }) {
  const reduce = useReducedMotion();
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[name].map((d, i) => (
        <motion.path
          key={i}
          d={d}
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
          transition={{ duration: 1.1, delay: delay + i * 0.22, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  );
}
