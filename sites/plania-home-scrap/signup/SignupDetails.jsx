import CourseSignupForm from '@/components/course/CourseSignupForm';
import SectionHeading from './SectionHeading';
import SignupPrice from './SignupPrice';
import { CornerFlourish } from './SignupOrnaments';
import {
  COURSE_REGISTRATION_OPENS_TEXT,
  isCourseRegistrationOpen,
} from '@/lib/course';

const [OPENS_DAY, OPENS_DATE, OPENS_TIME] = COURSE_REGISTRATION_OPENS_TEXT.split(', ');
const OPENS_LINES = [OPENS_DAY, `${OPENS_DATE} ${OPENS_TIME}`];

const PARAGRAPHS = [
  'את לא צריכה להפוך למתכנתת או למומחית טכנולוגיה.',
  'את צריכה להכיר את הכלים הנכונים, להבין איך להשתמש בהם וללמוד איך לחבר אותם לצרכים האמיתיים של העסק שלך.',
  'אני מזמינה אותך לשני מפגשים שבהם נלמד, נתנסה ונבנה יחד, כדי שתוכלי לצאת עם יותר ידע, יותר עצמאות ויותר אפשרויות לקדם את העסק שלך.',
];

export default function SignupDetails() {
  const open = isCourseRegistrationOpen();

  return (
    <section className="mt-16 md:mt-24">
      <SectionHeading
        center
        kicker="לסיום"
        title="הגיע הזמן להפסיק רק לחשוב על מה שאפשר לעשות עם AI, ולהתחיל ליצור."
      />

      <div className="mt-8 max-w-[640px] mx-auto space-y-4">
        {PARAGRAPHS.map((paragraph) => (
          <p key={paragraph} className="text-sm md:text-base leading-relaxed text-[#5E1D1D]/85 text-center">
            {paragraph}
          </p>
        ))}
      </div>

      <p className="mt-6 max-w-[640px] mx-auto bg-[#ECE2D4]/70 border-r-2 border-[#A86A78] px-5 py-4 text-sm md:text-base font-bold text-center">
        מספר המקומות מוגבל לשש משתתפות בלבד.
      </p>

      <p className="font-heading text-lg md:text-xl mt-8 w-full text-center">מתרגשת לפגוש אתכן, הדראל</p>

      <div
        id="signup"
        className="relative overflow-hidden mt-12 scroll-mt-6 bg-[#5E1D1D] text-[#FAF6F1] px-6 py-10 md:px-12 md:py-12"
      >
        <CornerFlourish className="pointer-events-none absolute top-0 right-0 h-14 w-14 md:h-20 md:w-20" />
        <CornerFlourish flip className="pointer-events-none absolute bottom-0 left-0 h-14 w-14 md:h-20 md:w-20" />
        {open ? (
          <div className="text-center max-w-[440px] mx-auto">
            <p className="font-body font-bold text-lg md:text-2xl">ההרשמה לקורס פתוחה</p>

            <SignupPrice />
            <p className="text-xs text-[#FAF6F1]/70 mt-2">ההרשמה סופית, ללא ביטולים או החזרים.</p>
          </div>
        ) : (
          <div className="max-w-[440px] mx-auto text-center">
            <p className="font-body font-bold text-lg md:text-2xl">
              ההרשמה נפתחת {OPENS_LINES[0]},<br />
              {OPENS_LINES[1]}
            </p>
            <p className="text-sm md:text-base leading-relaxed mt-3 text-[#FAF6F1]/90">
              רוצה שנעדכן אותך ברגע שההרשמה נפתחת? השאירי כאן פרטים ואחזור אלייך.
            </p>
            <div className="mt-5">
              <CourseSignupForm />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}