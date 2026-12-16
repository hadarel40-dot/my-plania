import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Image } from '@/components/ui/image';
import { getProduct, waLink } from '@/lib/products';
import Stamp from '@/components/scrap/Stamp';
import Doodle from '@/components/scrap/Doodle';
import Title from '@/components/scrap/Title';
import Heading from '@/components/scrap/Heading';
import BusinessWorkSample from '@/components/business/WorkSample';

const EASE = [0.22, 1, 0.36, 1];
const biz = getProduct('business');
const inView = { once: true, margin: '0px 0px -12% 0px' };
const YOU_GET = [
  'עיצוב לפי המיתוג והצבעים של העסק',
  'מותאם לנייד, כי שם הלקוחות נמצאים',
  'התחברות ואזור אישי לכל לקוח (באפליקציה)',
  'הדרכה קצרה, כדי לעדכן תוכן לבד',
  'חודש ראשון של תמיכה',
];

function Collage() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yPhoto = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const yNote = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const yStamp = useTransform(scrollYProgress, [0, 1], [0, 30]);
  const s = (v) => (reduce ? undefined : v);
  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[560px] aspect-[1/1] md:aspect-[11/10]">
      <motion.div
        className="absolute top-[7%] bottom-[6%] left-[12%] right-[5%] bg-[#DCE5DE]/70 rounded-[2px]"
        initial={reduce ? false : { opacity: 0, rotate: 0 }}
        animate={{ opacity: 1, rotate: 3 }}
        transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
      />
      <motion.div className="absolute top-[10%] left-[18%] w-[64%]" style={{ y: s(yPhoto) }}>
        <motion.div
          className="relative bg-white p-2.5 pb-10 md:p-3 md:pb-12 shadow-[0_14px_30px_rgba(60,20,20,0.16)]"
          initial={reduce ? false : { opacity: 0, y: 60, rotate: -8 }}
          animate={{ opacity: 1, y: 0, rotate: -2 }}
          transition={{ duration: 1.2, delay: 0.35, ease: EASE }}
        >
          <Image src={biz.home.image} alt="שולחן עבודה עם מחשב נייד, קפה וכרטיסי ביקור" className="block w-full aspect-[4/5]" />
          <span className="absolute bottom-3 md:bottom-4 inset-x-0 text-center font-heading text-[15px] md:text-[17px] text-[#5E1D1D]/80">מקום אחד לכל הלקוחות</span>
          <span className="absolute -top-3 left-10 w-24 h-6 bg-[#EEDADC]/90 rotate-[-5deg]" />
        </motion.div>
      </motion.div>
      <motion.div className="absolute top-[3%] left-0 w-[40%] z-10" style={{ y: s(yNote) }}>
        <motion.div
          className="relative bg-[#F2E4BD] px-4 py-5 md:px-5 md:py-6 shadow-[0_12px_24px_rgba(60,20,20,0.18)]"
          initial={reduce ? false : { opacity: 0, x: -70, rotate: -20 }}
          animate={{ opacity: 1, x: 0, rotate: -7 }}
          transition={{ duration: 1.1, delay: 0.7, ease: EASE }}
        >
          <Doodle name="clip" className="absolute -top-6 right-3 w-9 text-[#5E1D1D]/70" delay={1.2} />
          <p className="text-[10px] md:text-[11px] text-[#5E1D1D]/70">כולל</p>
          <p className="mt-1 font-heading text-[19px] md:text-[24px] leading-tight text-[#5E1D1D]">חודש ראשון של תמיכה</p>
        </motion.div>
      </motion.div>
      <motion.div className="absolute bottom-[2%] right-0 w-[32%] z-10" style={{ y: s(yStamp) }}>
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 1.4, rotate: 16 }}
          animate={{ opacity: 1, scale: 1, rotate: 6 }}
          transition={{ duration: 0.45, delay: 1.25, ease: [0.3, 1.4, 0.5, 1] }}
        >
          <Stamp innerClassName="bg-[#EEDADC] aspect-[4/5] flex flex-col items-center justify-center gap-1 text-[#5E1D1D] text-center px-1">
            <Doodle name="sparkle" className="w-[34%] h-auto" delay={1.5} />
            <span className="font-heading text-[clamp(14px,2vw,20px)] leading-tight">בהתאמה אישית</span>
            <span className="text-[clamp(8px,0.9vw,10px)]">בלי תבניות</span>
          </Stamp>
        </motion.div>
      </motion.div>
      <Doodle name="pen" className="absolute bottom-[10%] left-[6%] w-14 md:w-16 text-[#A86A78]" delay={1.8} />
    </div>
  );
}

export function BHero() {
  const reduce = useReducedMotion();
  const fade = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: EASE },
  });
  return (
    <section className="relative overflow-hidden bg-[#FAF6F1]">
      <div className="mx-auto max-w-[1200px] px-5 md:px-8 pt-12 pb-16 md:pt-20 md:pb-24 grid md:grid-cols-[1fr_1.05fr] gap-10 md:gap-12 items-center">
        <div>
          <motion.p {...fade(0)} className="text-[12px] tracking-[0.06em] text-[#5E1D1D]/70">(מערכות לעסקים)</motion.p>
          <Title as="h1" onLoad delay={0.1} lines={['לא עוד אתר.', { t: 'מערכת *שעובדת*', pad: 1.2 }, { t: '_בשבילך._', pad: 3 }]} className="mt-5 text-[44px] md:text-[62px] lg:text-[72px]" />
          <motion.p {...fade(0.6)} className="mt-6 max-w-[460px] text-[17px] md:text-[18px] leading-relaxed text-[#2a1414]/80">
            אתר, דף נחיתה או אפליקציה שנראים כמו העסק שלך ועובדים בשבילך. הלקוחות מקבלים מקום אחד שבו הכול מסודר, במקום עשרות הודעות בוואטסאפ.
          </motion.p>
          <motion.div {...fade(0.8)} className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#start" className="h-12 px-7 inline-flex items-center rounded-md bg-[#5E1D1D] text-[#FAF6F1] text-[15px] font-semibold transition-colors hover:bg-[#4a1616]">
              אני רוצה להתחיל
            </a>
            <a href="#prices" className="h-12 px-7 inline-flex items-center rounded-md border border-[#5E1D1D]/40 text-[#5E1D1D] text-[15px] font-semibold transition-colors hover:bg-[#5E1D1D]/5">
              כמה זה עולה
            </a>
          </motion.div>
        </div>
        <Collage />
      </div>
    </section>
  );
}

const FOR_YOU = [
  { text: 'הלקוחות מנוהלים בוואטסאפ ובאקסלים.', bg: '#ECE2D4', doodle: 'clip', r: -4 },
  { text: 'הלקוחות מחפשים מידע בין עשרות הודעות.', bg: '#DCE5DE', doodle: 'glass', r: 3 },
  { text: 'העסק צריך להיראות מקצועי, בלי לשלם עשרות אלפים לחברת פיתוח.', bg: '#F2E4BD', doodle: 'pen', r: -2 },
  { text: 'ניסית לבנות לבד ונתקעת באמצע.', bg: '#EEDADC', doodle: 'bow', r: 4 },
];

export function BForYou() {
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden bg-[#5E1D1D] px-5 py-20 md:py-28">
      <Heading center dark kicker="זה בשבילך" lines={['זה בשבילך', { t: '*אם...*', pad: 2 }]} size="text-[38px] md:text-[56px]" />
      <div className="mt-12 md:mt-16 mx-auto max-w-[1100px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-7 justify-items-center">
        {FOR_YOU.map((n, i) => (
          <motion.figure
            key={n.text}
            className="w-full max-w-[260px] aspect-[1/1] p-6 flex flex-col items-center justify-center text-center shadow-[0_14px_30px_rgba(0,0,0,0.25)]"
            style={{ background: n.bg }}
            initial={reduce ? false : { opacity: 0, y: 50, rotate: 0 }}
            whileInView={{ opacity: 1, y: 0, rotate: n.r }}
            whileHover={reduce ? undefined : { rotate: 0, y: -6 }}
            viewport={inView}
            transition={{ duration: 0.9, delay: i * 0.08, ease: EASE }}
          >
            <Doodle name={n.doodle} className="w-11 h-11 text-[#5E1D1D]" delay={0.4 + i * 0.08} />
            <blockquote className="mt-4 font-heading text-[19px] leading-snug text-[#2a1414]">&quot;{n.text}&quot;</blockquote>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}

const PAPER = {
  backgroundColor: '#fffdf9',
  backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 39px, rgba(74,99,85,0.16) 39px 40px)',
};

export function BYouGet() {
  const reduce = useReducedMotion();
  return (
    <section className="bg-[#ECE2D4] px-5 md:px-8 py-20 md:py-28 overflow-hidden">
      <div className="mx-auto max-w-[1000px] grid md:grid-cols-[0.8fr_1fr] gap-10 md:gap-14 items-center">
        <div>
          <p className="text-[12px] tracking-[0.06em] text-[#5E1D1D]/70">(מה מקבלים)</p>
          <Title lines={['מה', { t: 'את *מקבלת*', pad: 1.2 }]} className="mt-4 text-[38px] md:text-[56px]" />
          <p className="mt-5 max-w-[340px] text-[16px] leading-relaxed text-[#2a1414]/75">
            כל מערכת נבנית מאפס, לפי העסק שלך. לא תבנית שמלבישים עליה לוגו.
          </p>
        </div>
        <motion.div
          className="relative px-7 py-9 md:px-10 md:py-10 shadow-[0_18px_40px_rgba(60,20,20,0.14)]"
          style={PAPER}
          initial={reduce ? false : { opacity: 0, y: 40, rotate: -4 }}
          whileInView={{ opacity: 1, y: 0, rotate: 1.2 }}
          viewport={inView}
          transition={{ duration: 1, ease: EASE }}
        >
          <span className="absolute -top-3 right-10 w-24 h-6 bg-[#EEDADC]/90 rotate-[4deg]" />
          <ul>
            {YOU_GET.map((t, i) => (
              <motion.li
                key={t}
                className="flex items-start gap-3 min-h-[40px] py-2 text-[16px] md:text-[17px] leading-[24px] text-[#2a1414]"
                initial={reduce ? false : { opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={inView}
                transition={{ duration: 0.6, delay: 0.3 + i * 0.08, ease: EASE }}
              >
                <svg viewBox="0 0 24 24" className="mt-0.5 w-5 h-5 shrink-0 text-[#A86A78]" aria-hidden="true">
                  <path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t}
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}

export function BWork() {
  return (
    <section className="bg-[#FAF6F1] px-5 md:px-8 py-20 md:py-28">
      <div className="mx-auto max-w-[1000px]">
        <Heading center kicker="מהעבודה שלי" lines={['ככה זה', { t: 'נראה *בפועל*', pad: 1.5 }]} />
        <div className="mt-12 md:mt-16 space-y-10">
          <BusinessWorkSample />
        </div>
      </div>
    </section>
  );
}

// "החל מ־590₪ לחודש" -> prefix, number, rest, so the shekel sign and digits never flip in RTL.
function PriceText({ value }) {
  const m = value.match(/^(.*?)([\d,]+)\s*₪\s*(.*)$/);
  if (!m) return <>{value}</>;
  return (
    <>
      {m[1] && <span className="text-[13px] md:text-[14px] text-[#5E1D1D]/65 ml-1">{m[1]}</span>}
      <bdi className="font-heading text-[22px] md:text-[26px] text-[#5E1D1D]">{m[2]} ₪</bdi>
      {m[3] && <span className="text-[13px] md:text-[14px] text-[#5E1D1D]/65 mr-1">{m[3]}</span>}
    </>
  );
}

export function BPrices() {
  const reduce = useReducedMotion();
  return (
    <section
      id="prices"
      className="px-5 md:px-8 py-20 md:py-28 overflow-hidden scroll-mt-16"
      style={{ background: 'repeating-linear-gradient(90deg, #DCE5DE 0 28px, #E9EFEA 28px 56px)' }}
    >
      <div className="mx-auto max-w-[760px]">
        <div className="mx-auto w-fit bg-[#FAF6F1]/85 px-8 py-6 md:px-12">
          <Heading center kicker="מחירי השקה" lines={['כמה זה', { t: '*עולה?*', pad: 1.5 }]} />
        </div>
        <motion.div
          className="mt-12"
          initial={reduce ? false : { opacity: 0, y: 40, rotate: 3 }}
          whileInView={{ opacity: 1, y: 0, rotate: -0.8 }}
          viewport={inView}
          transition={{ duration: 1, ease: EASE }}
        >
          <Stamp bg="#fffdf9" innerClassName="bg-[#fffdf9] px-6 py-8 md:px-12 md:py-12">
            <ul className="divide-y divide-dashed divide-[#5E1D1D]/20">
              {biz.price.priceList.map((p) => (
                <li key={p.name} className="flex items-baseline justify-between gap-4 py-4">
                  <span className="text-[16px] md:text-[18px] text-[#2a1414]">{p.name}</span>
                  <span className="shrink-0 whitespace-nowrap"><PriceText value={p.price} /></span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[14px] leading-relaxed text-[#5E1D1D]/70">{biz.price.afterList}</p>
          </Stamp>
        </motion.div>
      </div>
    </section>
  );
}

const STEPS = [
  { title: 'ממלאים שאלון', text: 'מה העסק עושה, מה צריך לבנות, מי הלקוחות ומה חשוב שיהיה. בסופו חותמים על ההסכם.', bg: '#EEDADC', doodle: 'pen' },
  { title: 'מקבלים הצעה', text: 'אני עוברת על התשובות ושולחת למייל הצעת מחיר ובריף מסודר.', bg: '#F2E4BD', doodle: 'clip' },
  { title: 'אני בונה', text: 'מאשרים, משלמים מקדמה, ואני מתחילה לעבוד, עם עדכונים לאורך הדרך.', bg: '#DCE5DE', doodle: 'sparkle' },
  { title: 'השקה', text: 'המערכת עולה לאוויר, ואת מקבלת הדרכה קצרה כדי לעדכן הכול לבד.', bg: '#ECE2D4', doodle: 'bow' },
];

export function BStart() {
  const reduce = useReducedMotion();
  return (
    <section id="start" className="bg-[#5E1D1D] px-5 md:px-8 py-20 md:py-28 overflow-hidden scroll-mt-16">
      <div className="mx-auto max-w-[1100px]">
        <Heading center dark kicker="איך מתחילים" lines={['אני רוצה', { t: '*להתחיל.*', pad: 1.5 }]} size="text-[38px] md:text-[56px]" />
        <ol className="mt-12 md:mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((s, i) => (
            <motion.li
              key={s.title}
              className="relative p-6 pt-7 shadow-[0_14px_30px_rgba(0,0,0,0.25)]"
              style={{ background: s.bg }}
              initial={reduce ? false : { opacity: 0, y: 40, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? 1.5 : -1.5 }}
              viewport={inView}
              transition={{ duration: 0.9, delay: i * 0.1, ease: EASE }}
            >
              <div className="flex items-center justify-between">
                <span className="font-heading text-[38px] leading-none text-[#5E1D1D]">0{i + 1}</span>
                <Doodle name={s.doodle} className="w-9 h-9 text-[#5E1D1D]/80" delay={0.5 + i * 0.1} />
              </div>
              <h3 className="mt-5 font-heading text-[24px] leading-tight text-[#5E1D1D]">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#2a1414]/80">{s.text}</p>
            </motion.li>
          ))}
        </ol>
        <p className="mt-12 max-w-[620px] mx-auto text-center text-[15px] leading-relaxed text-[#FAF6F1]/80">
          כדאי לפנות לשאלון 20 עד 30 דקות ולענות בפירוט. ככל שהתשובות מדויקות יותר, ההצעה מדויקת יותר והעבודה לוקחת פחות זמן.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/q/business" className="h-12 px-8 inline-flex items-center rounded-md bg-[#FAF6F1] text-[#5E1D1D] text-[15px] font-semibold transition-colors hover:bg-white">
            למילוי השאלון
          </Link>
          <a
            href={waLink('היי הדראל, יש לי שאלה לפני שאני ממלא/ת את השאלון')}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[14px] text-[#FAF6F1]/80 underline underline-offset-4 hover:text-[#FAF6F1]"
          >
            יש שאלה לפני? אפשר לכתוב לי בוואטסאפ
          </a>
        </div>
      </div>
    </section>
  );
}
