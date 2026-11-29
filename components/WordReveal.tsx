"use client";
import { useEffect, useRef } from "react";

/** نص تتلوّن كلماته تدريجياً مع التمرير (بأسلوب مواقع Awwwards) */
export function WordReveal({ text, highlight = [], className = "" }: { text: string; highlight?: string[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current!; const words = [...el.querySelectorAll<HTMLSpanElement>("span[data-w]")];
    let raf = 0;
    const update = () => {
      const r = el.getBoundingClientRect(); const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const n = p * words.length;
      words.forEach((w, i) => { w.style.opacity = String(0.18 + 0.82 * Math.min(1, Math.max(0, n - i))); });
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <p ref={ref} className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} data-w className={`transition-opacity duration-150 ${highlight.some((h) => w.includes(h)) ? "text-brand-600" : ""}`} style={{ opacity: 0.18 }}>{w} </span>
      ))}
    </p>
  );
}
