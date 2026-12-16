import HomeHeader from '@/components/scrap/HomeHeader';
import Marquee from '@/components/scrap/Marquee';
import { BHero, BForYou, BYouGet, BWork, BPrices, BStart } from '@/components/business/scrap/BizSections';

const MARQUEE = ['דף נחיתה', 'אתר לעסק', 'מערכת לניהול לקוחות', 'אפליקציה עם אזור אישי', 'תחזוקה ותמיכה'];

export default function Business() {
  return (
    <div className="bg-[#FAF6F1] overflow-x-clip [&_.font-heading]:font-light" style={{ '--font-heading': '"Frank Ruhl Libre", "Assistant", serif' }}>
      <HomeHeader />
      <BHero />
      <Marquee items={MARQUEE} />
      <BForYou />
      <BYouGet />
      <BWork />
      <BPrices />
      <BStart />
    </div>
  );
}
