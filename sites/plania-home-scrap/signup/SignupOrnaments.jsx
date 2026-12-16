// קישוטים גרפיים עדינים לדף ההרשמה לקורס

export function HandUnderline({ className = '', width = 180, color = '#A86A78' }) {
  return (
    <svg
      viewBox="0 0 180 16"
      width={width}
      height={16}
      className={className}
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <path
        d="M3 10.5C30 5.4 62 3.4 92 4.4c21 .7 42 2.6 61 5.2"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        className="orn-draw"
      />
      <path
        d="M24 13.6c30-2.6 61-3.4 92-2.2"
        stroke={color}
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="orn-draw"
        style={{ animationDelay: '420ms' }}
      />
    </svg>
  );
}

export function Sparkle({ className = '', size = 14, color = '#A86A78', delay = 0 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`orn-twinkle ${className}`}
      aria-hidden="true"
      style={{ animationDelay: `${delay}ms` }}
    >
      <path
        d="M12 0.6c1.1 6.1 4.9 9.9 11.4 11.4C16.9 13.5 13.1 17.3 12 23.4 10.9 17.3 7.1 13.5 0.6 12 7.1 10.5 10.9 6.7 12 0.6Z"
        fill={color}
      />
    </svg>
  );
}

export function OrnamentDivider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2.5 ${className}`} aria-hidden="true">
      <span className="h-px w-12 md:w-24 bg-gradient-to-l from-[#A86A78]/70 to-transparent" />
      <Sparkle size={10} color="#A86A78" delay={200} />
      <span className="h-1.5 w-1.5 rounded-full bg-[#5E1D1D]/35" />
      <Sparkle size={16} color="#5E1D1D" delay={900} />
      <span className="h-1.5 w-1.5 rounded-full bg-[#5E1D1D]/35" />
      <Sparkle size={10} color="#A86A78" delay={500} />
      <span className="h-px w-12 md:w-24 bg-gradient-to-r from-[#A86A78]/70 to-transparent" />
    </div>
  );
}

export function CornerFlourish({ className = '', flip = false, color = '#FAF6F1' }) {
  return (
    <svg
      viewBox="0 0 72 72"
      className={className}
      aria-hidden="true"
      fill="none"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d="M3 69V20C3 10.6 10.6 3 20 3h49" stroke={color} strokeOpacity="0.4" strokeWidth="1.5" />
      <path d="M11 69V24c0-7.2 5.8-13 13-13h45" stroke={color} strokeOpacity="0.22" strokeWidth="1" />
      <path
        d="M20 9.5c4.1 0 7.5 3.4 7.5 7.5 0 3.1-2.5 5.6-5.6 5.6-2.4 0-4.4-2-4.4-4.4 0-2 1.6-3.6 3.6-3.6"
        stroke={color}
        strokeOpacity="0.55"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SignupBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="orn-float absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#A86A78]/20 blur-3xl" />
      <div className="absolute top-[36%] -left-28 h-72 w-72 rounded-full bg-[#ECE2D4] blur-3xl" />
      <div className="orn-float absolute bottom-[12%] right-1/4 h-56 w-56 rounded-full bg-[#A86A78]/12 blur-3xl" />
    </div>
  );
}