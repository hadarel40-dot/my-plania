import { useRef, useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal } from 'lucide-react';
import { Image } from '@/components/ui/image';

export function PhoneFrame({ children, screenClass = 'bg-[#FAF6F1]', className = '' }) {
  return (
    <div className={`relative mx-auto w-[236px] shrink-0 ${className}`}>
      <div className="relative rounded-[2.4rem] bg-[#1b1412] p-[7px] shadow-[0_26px_50px_-18px_rgba(94,29,29,0.65),10px_10px_0_0_rgba(181,132,142,0.4)]">
        <span className="absolute -right-[2px] top-24 h-12 w-[3px] rounded-l bg-[#1b1412]" aria-hidden="true" />
        <span className="absolute -left-[2px] top-20 h-8 w-[3px] rounded-r bg-[#1b1412]" aria-hidden="true" />
        <div className={`relative overflow-hidden rounded-[2rem] aspect-[9/18.5] ${screenClass}`}>
          <div
            className="absolute top-[9px] left-1/2 -translate-x-1/2 h-[18px] w-[64px] rounded-full bg-black z-20"
            aria-hidden="true"
          />
          {children}
        </div>
      </div>
    </div>
  );
}

export function VideoPhone({ src, label, className = '' }) {
  return (
    <PhoneFrame className={className}>
      <video
        className="absolute inset-x-0 bottom-0 top-[36px] h-[calc(100%-36px)] w-full object-cover"
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={label}
      />
    </PhoneFrame>
  );
}

export function InstagramPhone({ slides, handle, caption, className = '' }) {
  const stripRef = useRef(null);
  const [index, setIndex] = useState(0);

  const onScroll = () => {
    const el = stripRef.current;
    if (!el || !el.clientWidth) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <PhoneFrame screenClass="bg-white" className={className}>
      <div className="absolute inset-0 flex flex-col pt-[36px] text-[#262626]" dir="ltr">
        <div className="flex items-center gap-2 px-3 py-2">
          <span className="rounded-full p-[2px] bg-gradient-to-tr from-[#A86A78] via-[#c9a0a8] to-[#5E1D1D]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#5E1D1D] border-2 border-white">
              p
            </span>
          </span>
          <span className="text-[12px] font-semibold flex-1">{handle}</span>
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </div>

        <div className="relative">
          <div
            ref={stripRef}
            onScroll={onScroll}
            className="flex w-full overflow-x-auto snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none' }}
          >
            {slides.map((slide) => (
              <Image
                key={slide.src}
                src={slide.src}
                alt={slide.alt}
                className="w-full shrink-0 snap-center aspect-[4/5] object-cover"
              />
            ))}
          </div>
          <span className="absolute top-2 right-2 rounded-full bg-black/60 px-2 py-[2px] text-[10px] font-semibold text-white">
            {index + 1}/{slides.length}
          </span>
        </div>

        <div className="flex items-center px-3 pt-2">
          <div className="flex items-center gap-3">
            <Heart className="h-[18px] w-[18px]" aria-hidden="true" />
            <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
            <Send className="h-[18px] w-[18px]" aria-hidden="true" />
          </div>
          <div className="flex flex-1 items-center justify-center gap-1" aria-hidden="true">
            {slides.map((slide, i) => (
              <span
                key={slide.src}
                className={`h-[5px] w-[5px] rounded-full ${i === index ? 'bg-[#3897f0]' : 'bg-[#c7c7c7]'}`}
              />
            ))}
          </div>
          <Bookmark className="h-[18px] w-[18px]" aria-hidden="true" />
        </div>

        <p className="px-3 pt-2 text-[11px] leading-snug text-right" dir="rtl">
          <span className="font-semibold">{handle}</span> {caption}
        </p>
      </div>
    </PhoneFrame>
  );
}
