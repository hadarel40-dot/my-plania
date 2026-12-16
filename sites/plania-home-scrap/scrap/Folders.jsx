import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Image } from '@/components/ui/image';
import { getProduct } from '@/lib/products';
import { COURSE_PHOTO_CREATE } from '@/lib/course';
import Doodle from './Doodle';

const EASE = [0.22, 1, 0.36, 1];
const plania = getProduct('plania');
const business = getProduct('business');
const travel = getProduct('travel');

const FOLDERS = [
  { to: plania.path, kicker: '(בבית)', title: 'Plania', text: plania.home.text, image: plania.home.image, fit: 'fit', body: '#DCE5DE', doodle: 'bow', ink: '#3E5449' },
  { to: business.path, kicker: '(בעסק)', title: 'אתרים ואפליקציות', text: business.home.text, image: business.home.image, body: '#E8DCCB', doodle: 'clip', ink: '#5E1D1D' },
  { to: travel.path, kicker: '(בטיול)', title: 'תכנון טיול אישי', text: travel.home.text, image: travel.home.image, body: '#EEDADC', doodle: 'plane', ink: '#5E1D1D' },
  { to: '/course', kicker: '(חדש)', title: 'קורס AI לבעלות עסקים', text: 'אתר, עיצובים לרשתות, סרטונים ותהליכים אוטומטיים. דברים שאפשר ליצור לבד, בעזרת AI.', image: COURSE_PHOTO_CREATE, body: '#F2E4BD', doodle: 'pen', ink: '#5E1D1D' },
];

function Folder({ f, i }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay: (i % 2) * 0.12, ease: EASE }}
    >
      <Link to={f.to} className="group relative block focus-visible:outline-offset-8">
        {/* the photo, tucked into the folder; it slides out once the folder is on screen */}
        <div className="relative mx-[9%] h-[170px] md:h-[200px] overflow-hidden">
          <motion.div
            className="absolute inset-x-0 top-0 bg-white p-2 shadow-[0_8px_20px_rgba(60,20,20,0.12)] rotate-[-1.5deg] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:rotate-[-3deg]"
            initial={reduce ? false : { y: 120 }}
            whileInView={{ y: 6 }}
            viewport={{ once: true, margin: '0px 0px -12% 0px' }}
            transition={{ duration: 1.1, delay: 0.35 + (i % 2) * 0.12, ease: EASE }}
          >
            <Image
              src={f.image}
              alt=""
              fittingType={f.fit || 'fill'}
              className={`block w-full h-[230px] md:h-[260px] ${f.fit ? 'object-contain bg-[#f6f2ec]' : 'object-cover'}`}
            />
          </motion.div>
        </div>
        <div className="relative -mt-3 rounded-md px-6 pt-6 pb-7 md:px-7 min-h-[176px] shadow-[0_-6px_18px_rgba(60,20,20,0.06)]" style={{ background: f.body }}>
          <span className="absolute -top-4 right-0 h-5 w-[38%] rounded-t-md" style={{ background: f.body }} />
          <p className="text-[11px] tracking-[0.06em]" style={{ color: f.ink, opacity: 0.7 }}>{f.kicker}</p>
          <h3 className="mt-2 font-heading text-[26px] md:text-[30px] leading-tight" style={{ color: f.ink }}>{f.title}</h3>
          <p className="mt-2 max-w-[78%] text-[15px] leading-relaxed text-[#2a1414]/70">{f.text}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-[14px] font-semibold" style={{ color: f.ink }}>
            לפרטים
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">&larr;</span>
          </span>
          <Doodle name={f.doodle} className="absolute left-5 bottom-5 w-14 md:w-16" color={f.ink} delay={0.6} />
        </div>
      </Link>
    </motion.div>
  );
}

export default function Folders() {
  return (
    <section className="bg-[#faf6f1] px-5 md:px-8 py-20 md:py-28">
      <div className="mx-auto max-w-[920px]">
        <motion.h2
          className="text-center font-heading text-[40px] md:text-[56px] text-[#5E1D1D] leading-tight"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          מה אני <span className="text-[#A86A78]">עושה</span>
        </motion.h2>
        <div className="mt-14 md:mt-20 grid md:grid-cols-2 gap-x-10 gap-y-16">
          {FOLDERS.map((f, i) => <Folder key={f.to} f={f} i={i} />)}
        </div>
      </div>
    </section>
  );
}
