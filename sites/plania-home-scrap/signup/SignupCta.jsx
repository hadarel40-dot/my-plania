export default function SignupCta({ label, className = '' }) {
  const classes = `inline-flex items-center justify-center w-full px-8 py-4 rounded-lg bg-[#5E1D1D] text-[#FAF6F1] font-bold text-base text-center transition hover:bg-[#4a1616] ${className}`;

  return (
    <a href="#signup" className={classes}>
      {label}
    </a>
  );
}