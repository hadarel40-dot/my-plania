import { useRef, useState } from 'react';
import SectionHeading from './SectionHeading';
import { InstagramPhone, VideoPhone } from './PhoneMockups';
import ClaudeWorkDemo from './ClaudeWorkDemo';
import Reveal from '@/components/Reveal';

const HOUSE_VIDEOS = [
  'https://base44.app/api/apps/6ac284b25278ab1689bc08f5/files/mp/public/6ac284b25278ab1689bc08f5/810fad2072db65dd35d43a66c6200be3_Housetour1cropped.mp4',
  'https://base44.app/api/apps/6ac284b25278ab1689bc08f5/files/mp/public/6ac284b25278ab1689bc08f5/1ac0e781eb0aafa6cb60af6e3e92f0be_Housetour2cropped.mp4',
];
const TRIP_VIDEO =
  'https://base44.app/api/apps/6ac284b25278ab1689bc08f5/files/mp/public/6ac284b25278ab1689bc08f5/17013707b729f31dcf1bbe500339a6f3_Triproutecropped.mp4';

const SLIDES = [
  {
    src: 'https://media.base44.com/images/public/6ac284b25278ab1689bc08f5/270fbe1727d2b49cf2936cc5ab0bcc67_carousel-example-1.webp',
    alt: 'שקופית פתיחה של קרוסלה: לפני הסופר',
  },
  {
    src: 'https://media.base44.com/images/public/6ac284b25278ab1689bc08f5/d51ba4579ed996ffaf327f5ddf0a4fc6_carousel-example-2.webp',
    alt: 'שקופית מתוך קרוסלה: מה כבר יש',
  },
  {
    src: 'https://media.base44.com/images/public/6ac284b25278ab1689bc08f5/a8e24ba91c7244c23507553b0cff687d_carousel-example-3.webp',
    alt: 'שקופית סיום של קרוסלה: שמרי את זה',
  },
];

function HouseTour({ videos }) {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const child = el.firstElementChild;
    const step = child ? child.getBoundingClientRect().width + 20 : el.clientWidth;
    setIndex(Math.min(videos.length - 1, Math.max(0, Math.round(el.scrollLeft / step))));
  };

  return (
    <div className="w-full md:w-auto md:order-2">
      <div
        ref={ref}
        onScroll={onScroll}
        dir="ltr"
        className="flex w-full gap-5 overflow-x-auto snap-x snap-mandatory px-[calc(50%-100px)] pb-4 md:px-2 md:justify-center md:overflow-visible"
        style={{ scrollbarWidth: 'none' }}
      >
        {videos.map((src) => (
          <VideoPhone
            key={src}
            src={src}
            label="סיור בהדמיית הבית"
            className="snap-center !mx-0 w-[200px] md:w-[210px]"
          />
        ))}
      </div>
      <div className="mt-1 flex items-center justify-center gap-2 md:hidden" aria-hidden="true">
        {videos.map((src, i) => (
          <span
            key={src}
            className={`h-1.5 w-1.5 rounded-full transition-colors ${i === index ? 'bg-[#5E1D1D]' : 'bg-[#5E1D1D]/25'}`}
          />
        ))}
        <span className="mr-2 text-xs font-bold text-[#5E1D1D]/60">החליקי הצידה</span>
      </div>
    </div>
  );
}

const cardClass =
  'bg-[#FAF6F1] border border-[#5E1D1D]/25 px-6 py-7 md:px-7 md:py-8 shadow-[6px_6px_0_0_rgba(181,132,142,0.45)]';

export default function SignupExamples() {
  return (
    <section className="mt-16 md:mt-24">
      <Reveal>
        <SectionHeading center kicker="מה אפשר לבנות" title="רעיון שהיה רק בראש, והופך למשהו אמיתי" />

        <p className="mt-5 max-w-[620px] mx-auto text-center text-base md:text-lg leading-relaxed text-[#5E1D1D]/90">
          כל חזון, רעיון או חלום יכולים להפוך למשהו שקיים: מוצר דיגיטלי, כלי שעוזר לך בעסק או תוכן שמוכן לפרסום.
          ולא רק לעסק. הנה כמה דברים שבניתי בעצמי עם Claude, גם כאלה שלא קשורים לעסק בכלל.
        </p>
      </Reveal>

      <div className="mt-8 space-y-6 md:space-y-7">
        <Reveal>
          <article className={`${cardClass} flex flex-col items-center gap-8 md:flex-row md:gap-10`}>
            <InstagramPhone
              slides={SLIDES}
              handle="plania.il"
              caption="רוב הבזבוז קורה עוד לפני שמגיעים לסופר."
              className="md:order-2"
            />
            <div className="md:order-1 md:flex-1">
              <h3 className="font-heading text-2xl md:text-3xl leading-tight">קרוסלה שלמה, מרעיון לשקופיות מוכנות</h3>
              <p className="mt-3 text-sm md:text-base leading-relaxed text-[#5E1D1D]/85">
                תמונות שלך, טקסט בקול שלך ועיצוב שנראה כמו המותג, ביחד עם הכיתוב לפוסט. כך זה נראה כשמדפדפים בפיד.
              </p>
              <p className="mt-3 text-sm md:text-base font-bold leading-relaxed">אפשר לדפדף בקרוסלה.</p>
            </div>
          </article>
        </Reveal>

        <Reveal>
          <article className={`${cardClass} flex flex-col items-center gap-8 md:flex-row md:gap-10`}>
            {HOUSE_VIDEOS.length > 0 && <HouseTour videos={HOUSE_VIDEOS} />}
            <div className="md:order-1 md:flex-1">
              <h3 className="font-heading text-2xl md:text-3xl leading-tight">הדמיה אינטראקטיבית של הבית שלי</h3>
              <p className="mt-3 text-sm md:text-base leading-relaxed text-[#5E1D1D]/85">
                בית שלם שאפשר להסתובב בו, לראות מבחוץ ולעבור בין החדרים. רעיון שהיה רק בראש, ועכשיו אפשר לראות אותו.
              </p>
            </div>
          </article>
        </Reveal>

        <Reveal>
          <article className={`${cardClass} flex flex-col items-center gap-8 md:flex-row md:gap-10`}>
            {TRIP_VIDEO && <VideoPhone src={TRIP_VIDEO} label="אפליקציה אישית למסלול טיול" className="md:order-1" />}
            <div className="md:order-2 md:flex-1">
              <h3 className="font-heading text-2xl md:text-3xl leading-tight">אפליקציה אישית למסלול הטיול</h3>
              <p className="mt-3 text-sm md:text-base leading-relaxed text-[#5E1D1D]/85">
                מפה עם התחנות לפי ימים, אוכל, תקציב והכנות, הכול במקום אחד ומותאם בדיוק לך. כשיש לך רעיון, אין צורך לחכות
                למישהו שיבנה אותו.
              </p>
              <p className="mt-3 text-sm md:text-base font-bold leading-relaxed">
                השמיים הם הגבול. מה שרצית שיהיה קיים, אפשר ליצור.
              </p>
            </div>
          </article>
        </Reveal>

        <Reveal>
          <article className={`${cardClass} flex flex-col items-center gap-8 md:flex-row md:gap-10`}>
            <ClaudeWorkDemo className="md:order-2 md:w-[360px] md:shrink-0" />
            <div className="md:order-1 md:flex-1">
              <h3 className="font-heading text-2xl md:text-3xl leading-tight">Claude שעובד בשבילך</h3>
              <p className="mt-3 text-sm md:text-base leading-relaxed text-[#5E1D1D]/85">
                לומדות לתת ל-Claude קבצים של העסק, ואז לבקש ממנו לעשות את העבודה: לסרוק את כל חיובי האשראי, לעשות השוואות,
                לסכם ולמצוא מה שדורש תשומת לב.
              </p>
              <p className="mt-3 text-sm md:text-base font-bold leading-relaxed">במקום שעות מול אקסל, מבקשים והוא עושה.</p>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
