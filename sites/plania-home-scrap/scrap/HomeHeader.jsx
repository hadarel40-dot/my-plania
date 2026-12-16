import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Image } from '@/components/ui/image';
import { LOGO_URL } from '@/lib/brand';
import { isSplashRunning, onSplashDone } from '@/lib/splashIntro';

const NAV = [
  { to: '/plania', label: 'Plania' },
  { to: '/business', label: 'לעסקים' },
  { to: '/travel', label: 'טיולים' },
  { to: '/course', label: 'קורס AI' },
  { to: '/social', label: 'מנהלת סושיאל' },
];

const EASE = [0.22, 1, 0.36, 1];

export default function HomeHeader() {
  // While the intro animation runs, the animated logo lands on data-splash-logo,
  // so this one stays hidden until it arrives.
  const [logoShown, setLogoShown] = useState(() => !isSplashRunning());
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    if (logoShown) return undefined;
    return onSplashDone(() => setLogoShown(true));
  }, [logoShown]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        scrolled || open ? 'bg-[#FAF6F1]/92 backdrop-blur-md shadow-[0_1px_0_rgba(94,29,29,0.10)]' : 'bg-[#FAF6F1]'
      }`}
    >
      <div className="relative mx-auto max-w-[1200px] h-14 md:h-[68px] px-5 md:px-8 flex items-center justify-between gap-6">
        <Link to="/" aria-label="Plania's" className="shrink-0" onClick={() => setOpen(false)}>
          <div data-splash-logo className="inline-block">
            <div className="transition-opacity duration-300" style={{ opacity: logoShown ? 1 : 0 }}>
              <Image src={LOGO_URL} alt="PLANIA'S" className="w-[104px] h-[26px] md:w-32 md:h-8" />
            </div>
          </div>
        </Link>

        <nav aria-label="ניווט ראשי" className="hidden md:flex items-center gap-8 text-[14px] text-[#5E1D1D]/80">
          {NAV.map((n) => {
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 transition-colors hover:text-[#5E1D1D] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-[#A86A78] after:origin-right after:transition-transform after:duration-300 ${
                  active ? 'text-[#5E1D1D] after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <span className="text-[10px] leading-none text-[#5E1D1D]/45">בס״ד</span>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'סגירת התפריט' : 'פתיחת התפריט'}
            className="md:hidden h-10 -ml-1 flex items-center gap-2.5 text-[13px] text-[#5E1D1D]"
          >
            <span>{open ? 'סגירה' : 'תפריט'}</span>
            <span className="relative block w-5 h-2.5" aria-hidden="true">
              <span className={`absolute right-0 h-px bg-[#5E1D1D] transition-all duration-300 ${open ? 'top-[5px] w-5 rotate-45' : 'top-0 w-5'}`} />
              <span className={`absolute right-0 h-px bg-[#5E1D1D] transition-all duration-300 ${open ? 'top-[5px] w-5 -rotate-45' : 'top-[9px] w-3'}`} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="ניווט ראשי"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden absolute inset-x-0 top-full h-[calc(100dvh-3.5rem)] bg-[#FAF6F1] px-6 pt-8 pb-10 flex flex-col overflow-y-auto"
          >
            <ul className="space-y-1">
              {NAV.map((n, i) => (
                <motion.li
                  key={n.to}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.05 + i * 0.05, ease: EASE }}
                  className="border-b border-[#5E1D1D]/10"
                >
                  <Link
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline justify-between py-4 font-heading font-light text-[30px] text-[#5E1D1D]"
                  >
                    {n.label}
                    <span className="text-[12px] font-body text-[#A86A78]">0{i + 1}</span>
                  </Link>
                </motion.li>
              ))}
            </ul>
            <p className="mt-auto text-[13px] leading-relaxed text-[#5E1D1D]/60">
              רעיונות שהופכים למערכות שעובדות.
            </p>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
