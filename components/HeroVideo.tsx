"use client";
import { useEffect, useRef } from "react";

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    v.src = window.innerWidth < 900 ? "/media/hero-ksa-720.mp4" : "/media/hero-ksa.mp4";
    v.play().catch(() => {});
  }, []);
  return (
    <video ref={ref} className="absolute inset-0 h-full w-full object-cover" poster="/media/hero-ksa.jpg" muted loop playsInline autoPlay preload="auto" aria-hidden />
  );
}
