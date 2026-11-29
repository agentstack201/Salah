"use client";
import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

/** صورة تتسع من إطار صغير إلى كامل العرض مع التمرير */
export function ScrollZoom({ src, alt, children }: { src: string; alt: string; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const el = box.current; const im = img.current;
      if (el && im) {
        const r = el.getBoundingClientRect(); const vh = window.innerHeight;
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * 0.4)));
        const inset = (1 - Math.min(1, p * 1.5)) * 12;
        el.style.clipPath = `inset(${inset}% ${inset}% ${inset}% ${inset}% round ${2.5 - inset / 12}rem)`;
        im.style.transform = `scale(${1.25 - p * 0.25}) translateY(${(p - 0.5) * -6}%)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div ref={box} className="relative h-[70vh] min-h-[420px] w-full overflow-hidden">
      <div ref={img} className="absolute inset-0 will-change-transform">
        <Image src={src} alt={alt} fill sizes="100vw" className="object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />
      {children}
    </div>
  );
}
