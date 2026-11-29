"use client";
import { useEffect, useRef, useState } from "react";

/** خريطة المملكة التفاعلية ثلاثية الأبعاد — تُحمَّل فقط عند الوصول إليها */
export function GlobeSection() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [tip, setTip] = useState<{ name: string; x: number; y: number } | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "fallback">("idle");

  useEffect(() => {
    const el = wrap.current!;
    let globe: Awaited<ReturnType<typeof import("./createGlobe")["createGlobe"]>> | undefined;
    let ro: ResizeObserver | undefined;
    let started = false;
    const io = new IntersectionObserver(async ([e]) => {
      if (e.isIntersecting && !started) {
        started = true; setState("loading");
        try {
          const { createGlobe } = await import("./createGlobe");
          globe = await createGlobe(canvas.current!, {
            quality: "web", transparent: true,
            onHover: (name, x, y) => setTip(name ? { name, x, y } : null),
          });
          const size = () => { const r = el.getBoundingClientRect(); globe!.setSize(r.width, r.height); };
          size(); ro = new ResizeObserver(size); ro.observe(el);
          globe.play(); setState("ready");
        } catch { setState("fallback"); }
      } else if (globe) {
        if (e.isIntersecting) globe.resume(); else globe.pause();
      }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => { io.disconnect(); ro?.disconnect(); globe?.dispose(); };
  }, []);

  return (
    <div ref={wrap} className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(ellipse_at_center,#0b1f3a,#050d1a_70%)] sm:aspect-[16/10]">
      {state === "fallback" ? (
        <img src="/media/hero-ksa.jpg" alt="خريطة المملكة" className="h-full w-full object-cover" />
      ) : (
        <canvas ref={canvas} className={`h-full w-full transition-opacity duration-1000 ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
      )}
      {state === "loading" && <div className="absolute inset-0 grid place-items-center text-sm text-white/40">جارٍ تحميل الخريطة...</div>}
      {tip && (
        <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] rounded-xl border border-white/15 bg-ink-950/85 px-4 py-2 text-sm font-bold text-white shadow-xl backdrop-blur" style={{ left: tip.x, top: tip.y }}>
          منطقة {tip.name}
        </div>
      )}
      <div className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-ink-950/60 px-3 py-1.5 text-[11px] text-white/50 backdrop-blur">صور الأقمار الصناعية: NASA Blue Marble</div>
    </div>
  );
}
