import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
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

export default function HomeHeader() {
  // While the intro animation runs, the animated logo lands on data-splash-logo,
  // so this one stays hidden until it arrives.
  const [logoShown, setLogoShown] = useState(() => !isSplashRunning());
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (logoShown) return undefined;
    return onSplashDone(() => setLogoShown(true));
  }, [logoShown]);

  return (
    <header className="relative z-30 bg-[#DCE5DE] border-b border-[#4A6355]/15">
      <span className="absolute top-1.5 right-3 text-[10px] leading-none text-[#5E1D1D]/70">בס״ד</span>
      <div className="mx-auto max-w-[1200px] h-16 md:h-[72px] px-5 md:px-8 flex items-center justify-between gap-6">
        <Link to="/" aria-label="Plania's" className="shrink-0">
          <div data-splash-logo className="inline-block">
            <div className="transition-opacity duration-300" style={{ opacity: logoShown ? 1 : 0 }}>
              <Image src={LOGO_URL} alt="PLANIA'S" className="w-32 h-8 md:w-40 md:h-10" />
            </div>
          </div>
        </Link>
        <nav aria-label="ניווט ראשי" className="hidden md:flex items-center gap-7 text-[15px] text-[#2a1414]">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="relative py-1 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-[#5E1D1D] after:origin-right after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300">
              {n.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'סגירת התפריט' : 'פתיחת התפריט'}
          className="md:hidden h-10 w-10 -ml-2 grid place-items-center rounded-md text-[#5E1D1D]"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="ניווט ראשי"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden border-t border-[#4A6355]/15"
          >
            <ul className="px-5 py-3">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="block py-3 font-heading text-[22px] text-[#5E1D1D]">{n.label}</Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
