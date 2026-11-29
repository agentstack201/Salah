"use client";
import { useEffect, useRef } from "react";

/** فيديو خلفية بدون صوت: نسخة 720p للجوال و1080p للكمبيوتر */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    v.src = window.innerWidth < 900 ? "/media/riyadh-720.mp4" : "/media/riyadh.mp4";
    v.play().catch(() => {});
  }, []);
  return (
    <video ref={ref} className="absolute inset-0 h-full w-full scale-105 object-cover" poster="/media/riyadh.jpg" muted loop playsInline autoPlay preload="auto" aria-hidden />
  );
}
