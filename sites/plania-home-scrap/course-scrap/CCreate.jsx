import { motion, useReducedMotion } from 'framer-motion';
import { Image } from '@/components/ui/image';
import { COURSE_PHOTO, COURSE_PHOTO_CREATE, COURSE_PHOTO_VOICE } from '@/lib/course';
import Heading from '@/components/scrap/Heading';
import Doodle from '@/components/scrap/Doodle';

const EASE = [0.22, 1, 0.36, 1];
const BLOCKS = [
  {
    title: 'תוכן שיווקי ועיצוב',
    text: 'נלמד איך ליצור תוכן לעסק, לעצב פוסטים וקרוסלות ולפתח רעיונות לסרטונים, בלי לבהות במסך ולחכות להשראה. והכי חשוב, נלמד איך להתאים את התוצרים לעסק שלך, לקהל שלך ולשפה שלך, כדי שהתוכן לא ייראה כמו עוד תבנית גנרית שנוצרה בלחיצת כפתור.',
    image: COURSE_PHOTO_VOICE, body: '#EEDADC', doodle: 'pen',
  },
  {
    title: 'אתר לעסק שלך',
    text: 'נלמד איך לבנות אתר באמצעות כלי AI, גם בלי לדעת לתכנת. אתר שיציג את העסק שלך, את השירותים שלך ואת מה שמייחד אותך, וייתן ללקוחות שלך מקום להכיר אותך ולפנות אלייך.',
    image: COURSE_PHOTO, body: '#DCE5DE', doodle: 'glass',
  },
  {
    title: 'תהליכים חכמים שחוסכים זמן',
    text: 'נלמד איך ליצור תהליכים אוטומטיים שיכולים לצמצם משימות ידניות שחוזרות על עצמן. המטרה היא שתוכלי להשקיע פחות זמן בעבודה טכנית ומעייפת, ויותר זמן בעבודה עצמה, בלקוחות שלך ובפיתוח העסק.',
    image: COURSE_PHOTO_CREATE, body: '#F2E4BD', doodle: 'clip',
  },
];

function Folder({ b, i }) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay: i * 0.12, ease: EASE }}
      className="group flex flex-col"
    >
      <div className="relative mx-[9%] h-[150px] md:h-[170px] overflow-hidden">
        <motion.div
          className="absolute inset-x-0 top-0 bg-white p-2 shadow-[0_8px_20px_rgba(60,20,20,0.12)] rotate-[-1.5deg] transition-transform duration-500 group-hover:-translate-y-2"
          initial={reduce ? false : { y: 110 }}
          whileInView={{ y: 6 }}
          viewport={{ once: true, margin: '0px 0px -12% 0px' }}
          transition={{ duration: 1.1, delay: 0.35 + i * 0.12, ease: EASE }}
        >
          <Image src={b.image} alt="" className="block w-full h-[200px] md:h-[220px] object-cover" />
        </motion.div>
      </div>
      <div className="relative -mt-3 flex-1 rounded-md px-6 pt-6 pb-16 md:px-7" style={{ background: b.body }}>
        <span className="absolute -top-4 right-0 h-5 w-[40%] rounded-t-md" style={{ background: b.body }} />
        <p className="text-[11px] tracking-[0.06em] text-[#5E1D1D]/65">(0{i + 1})</p>
        <h3 className="mt-2 font-heading text-[26px] md:text-[28px] leading-tight text-[#5E1D1D]">{b.title}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-[#2a1414]/75">{b.text}</p>
        <Doodle name={b.doodle} className="absolute left-5 bottom-4 w-12 text-[#5E1D1D]" delay={0.6} />
      </div>
    </motion.article>
  );
}

export default function CCreate() {
  return (
    <section id="program" className="scroll-mt-4 bg-[#faf6f1] px-5 md:px-8 py-20 md:py-28">
      <div className="mx-auto max-w-[1120px]">
        <Heading center kicker="התוצרים" title="מה תלמדי ליצור" accent="בעצמך?" />
        <div className="mt-14 md:mt-20 grid md:grid-cols-3 gap-x-7 gap-y-14">
          {BLOCKS.map((b, i) => <Folder key={b.title} b={b} i={i} />)}
        </div>
      </div>
    </section>
  );
}
