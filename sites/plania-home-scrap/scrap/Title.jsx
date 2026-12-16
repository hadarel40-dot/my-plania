import { motion, useReducedMotion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

// Editorial title. Each line slides in from below or from above (alternating), can sit
// further in (pad, in em) or at the far side (at: 'end'). Inside a line, *word* is a
// big accent word that grows in after its line lands, and _word_ is accent colored.
function parts(text) {
  return text.split(/(\*[^*]+\*|_[^_]+_)/).filter(Boolean).map((p) => {
    if (p.startsWith('*')) return { t: p.slice(1, -1), big: true };
    if (p.startsWith('_')) return { t: p.slice(1, -1), accent: true };
    return { t: p };
  });
}

export default function Title({ lines, as = 'h2', dark = false, center = false, onLoad = false, delay = 0, className = '' }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const accent = dark ? 'text-[#E3B7C0]' : 'text-[#A86A78]';
  const trigger = onLoad
    ? { initial: reduce ? false : 'hidden', animate: 'show' }
    : { initial: reduce ? false : 'hidden', whileInView: 'show', viewport: { once: true, margin: '0px 0px -12% 0px' } };

  return (
    <Tag
      {...trigger}
      className={`flex flex-col ${center ? 'items-center text-center' : 'items-start'} font-heading leading-[1.08] ${dark ? 'text-[#FAF6F1]' : 'text-[#5E1D1D]'} ${className}`}
    >
      {lines.map((line, i) => {
        const l = typeof line === 'string' ? { t: line } : line;
        const d = delay + i * 0.13;
        return (
          <span
            key={i}
            className={`block overflow-hidden pt-[0.08em] pb-[0.16em] ${l.at === 'end' ? 'self-end' : ''}`}
            style={l.pad ? { paddingInlineStart: `${l.pad}em` } : undefined}
          >
            <motion.span
              className="block"
              variants={{
                hidden: { y: i % 2 ? '-115%' : '115%' },
                show: { y: '0%', transition: { duration: 1, delay: d, ease: EASE } },
              }}
            >
              {parts(l.t).map((p, k) =>
                p.big ? (
                  <motion.span
                    key={k}
                    className={`inline-block text-[1.32em] leading-[0.9] origin-bottom ${accent}`}
                    variants={{
                      hidden: { scale: 0.62, opacity: 0 },
                      show: { scale: 1, opacity: 1, transition: { duration: 0.9, delay: d + 0.45, ease: [0.2, 1.25, 0.4, 1] } },
                    }}
                  >
                    {p.t}
                  </motion.span>
                ) : (
                  <span key={k} className={p.accent ? accent : undefined}>{p.t}</span>
                ),
              )}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}
