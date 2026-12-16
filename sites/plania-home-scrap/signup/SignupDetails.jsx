import CInterestForm from '@/components/course/scrap/CInterestForm';
import Title from '@/components/scrap/Title';
import { CornerFlourish } from './SignupOrnaments';

const PARAGRAPHS = [
  'את לא צריכה להפוך למתכנתת. צריך להכיר את הכלים הנכונים ולחבר אותם למה שהעסק שלך באמת צריך.',
  'המחזור הבא נפתח בקרוב, בקבוצה קטנה של שש משתתפות. השאירי פרטים ותהיי מהראשונות לשמוע.',
  'יש לכן קבוצה של בעלות עסקים, צוות או קהילה? אני מגיעה אליכן ומעבירה את הקורס במקום ובמועד שנוח לכן.',
];

export default function SignupDetails() {
  return (
    <section className="mt-16 md:mt-24">
      <div className="text-center">
        <p className="text-[12px] tracking-[0.06em] text-[#5E1D1D]/70">(המחזור הבא)</p>
        <Title center lines={['רוצה להיות', { t: 'בפעם *הבאה?*', pad: 0 }]} className="mt-3 text-[34px] md:text-[52px]" />
      </div>

      <div className="mt-8 max-w-[600px] mx-auto space-y-4">
        {PARAGRAPHS.map((p) => (
          <p key={p} className="text-[15px] md:text-[17px] leading-relaxed text-[#2a1414]/80 text-center">{p}</p>
        ))}
      </div>

      <p className="font-heading text-lg md:text-xl mt-8 w-full text-center text-[#5E1D1D]">מחכה לשמוע ממך, הדראל</p>

      <div
        id="signup"
        className="relative overflow-hidden mt-12 scroll-mt-20 bg-[#5E1D1D] text-[#FAF6F1] px-6 py-10 md:px-12 md:py-12"
      >
        <CornerFlourish className="pointer-events-none absolute top-0 right-0 h-14 w-14 md:h-20 md:w-20" />
        <CornerFlourish flip className="pointer-events-none absolute bottom-0 left-0 h-14 w-14 md:h-20 md:w-20" />
        <div className="max-w-[480px] mx-auto">
          <p className="font-heading text-[26px] md:text-[32px] text-center">רשימת המתעניינות</p>
          <p className="text-sm text-[#FAF6F1]/80 text-center mt-2 mb-6">בלי התחייבות ובלי תשלום. רק שאדע שאת שם.</p>
          <CInterestForm />
        </div>
      </div>
    </section>
  );
}
