import VisitTracker from '@/components/VisitTracker';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import SignupExamples from '@/components/course/signup/SignupExamples';
import SignupDetails from '@/components/course/signup/SignupDetails';
import SignupFloatingCta from '@/components/course/signup/SignupFloatingCta';
import HomeHeader from '@/components/scrap/HomeHeader';
import Marquee from '@/components/scrap/Marquee';
import CHero from '@/components/course/scrap/CHero';
import CNumbers from '@/components/course/scrap/CNumbers';
import CProblem from '@/components/course/scrap/CProblem';
import CTurn from '@/components/course/scrap/CTurn';
import CCreate from '@/components/course/scrap/CCreate';
import CEvenings from '@/components/course/scrap/CEvenings';
import CPractical from '@/components/course/scrap/CPractical';
import CVoice from '@/components/course/scrap/CVoice';
import CAbout from '@/components/course/scrap/CAbout';
import CInfo from '@/components/course/scrap/CInfo';

const MARQUEE = ['עיצוב פוסטים וקרוסלות', 'בניית אתר לעסק', 'יצירת תוכן וסרטונים', 'תהליכים אוטומטיים', 'בקול שלך'];

// The course landing page, in the same scrapbook style as the home page.
export default function CourseSignup() {
  return (
    <div
      className="relative min-h-[100dvh] bg-[#faf6f1] text-[#5E1D1D] overflow-x-clip [&_.font-heading]:font-light"
      style={{ '--font-heading': '"Frank Ruhl Libre", "Assistant", serif' }}
    >
      <a href="#main" className="skip-link">דלגו לתוכן הראשי</a>
      <HomeHeader />
      <main id="main" tabIndex={-1} className="relative outline-none pb-24 md:pb-28">
        <CHero />
        <Marquee items={MARQUEE} />
        <div className="pt-16 md:pt-20 bg-[#faf6f1]" />
        <CNumbers />
        <CProblem />
        <CTurn />
        <CCreate />
        <CEvenings />
        <section className="bg-[#faf6f1] pt-4 pb-16 md:pb-24">
          <div className="mx-auto w-full max-w-[860px] px-5">
            <SignupExamples />
          </div>
        </section>
        <CPractical />
        <CVoice />
        <CAbout />
        <CInfo />
        <div className="mx-auto w-full max-w-[860px] px-5 pb-10">
          <SignupDetails />
        </div>
      </main>
      <SignupFloatingCta />
      <FloatingWhatsApp bottomOffset="calc(5.5rem + env(safe-area-inset-bottom))" />
      <VisitTracker />
    </div>
  );
}
