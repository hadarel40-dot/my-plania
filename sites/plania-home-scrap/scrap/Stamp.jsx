// A postage-stamp shape: scalloped edges cut with a mask, solid inside.
const MASK =
  'linear-gradient(#000 0 0) content-box, radial-gradient(circle, #0000 4px, #000 4.6px) -6px -6px / 12px 12px';

export default function Stamp({ children, className = '', bg = '#fffdf9', innerClassName = '' }) {
  return (
    <div className={`drop-shadow-[0_6px_14px_rgba(60,20,20,0.16)] ${className}`}>
      <div style={{ WebkitMask: MASK, mask: MASK, padding: 10, background: bg }}>
        <div className={innerClassName}>{children}</div>
      </div>
    </div>
  );
}
