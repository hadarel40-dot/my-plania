import HomeHeader from '@/components/scrap/HomeHeader';
import Hero from '@/components/scrap/Hero';
import Marquee from '@/components/scrap/Marquee';
import Folders from '@/components/scrap/Folders';
import Notes from '@/components/scrap/Notes';
import AboutStamp from '@/components/scrap/AboutStamp';
import CourseBlock from '@/components/scrap/CourseBlock';

export default function Home() {
  return (
    <div className="bg-[#FAF6F1] overflow-x-clip [&_.font-heading]:font-light" style={{ '--font-heading': '"Frank Ruhl Libre", "Assistant", serif' }}>
      <HomeHeader />
      <Hero />
      <Marquee />
      <Folders />
      <Notes />
      <AboutStamp />
      <CourseBlock />
    </div>
  );
}
