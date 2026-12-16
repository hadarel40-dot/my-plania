export default function SectionHeading({ kicker, title, center = false, className = '' }) {
  return (
    <div className={className}>
      {kicker && (
        <div className={`flex items-center gap-2.5 ${center ? 'justify-center' : ''}`}>
          <span className="h-px w-6 bg-[#A86A78]" aria-hidden="true" />
          <p className="text-[11px] md:text-xs font-bold tracking-[0.22em] text-[#A86A78]">{kicker}</p>
        </div>
      )}
      <h2
        className={`font-heading text-[28px] md:text-[40px] leading-tight mt-3 max-w-[600px] ${center ? 'mx-auto text-center' : ''}`}
        style={{ textWrap: 'balance' }}
      >
        {title}
      </h2>
    </div>
  );
}