"use client";
import { useEffect, useState } from "react";
import { LogoMark } from "./Logo";

export function Preloader() {
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const s = performance.now(); let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - s) / 1500);
      setN(Math.round(100 * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
      else { setDone(true); setTimeout(() => setGone(true), 1100); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  if (gone) return null;
  return (
    <div className={`fixed inset-0 z-[100] grid place-items-center bg-ink-950 transition-[clip-path] duration-1000 ease-[cubic-bezier(.77,0,.18,1)] ${done ? "[clip-path:inset(0_0_100%_0)]" : "[clip-path:inset(0_0_0_0)]"}`}>
      <div className="flex flex-col items-center">
        <LogoMark className="h-20 w-20 animate-pulse" />
        <p className="mt-6 text-sm tracking-[0.5em] text-white/40">TADREEBNA</p>
        <div className="mt-8 h-px w-56 overflow-hidden bg-white/10"><div className="h-full bg-gradient-to-l from-gold-400 to-brand-400" style={{ width: `${n}%` }} /></div>
        <p className="mt-4 font-bold tabular-nums text-white/70" dir="ltr">{n}%</p>
      </div>
    </div>
  );
}
