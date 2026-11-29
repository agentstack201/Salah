"use client";
// صفحة داخلية لتوليد الفيديو السينمائي إطاراً بإطار (غير مفهرسة)
import { useEffect, useRef } from "react";
import { createGlobe } from "@/components/globe/createGlobe";

export default function Studio() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let g: Awaited<ReturnType<typeof createGlobe>> | undefined;
    (async () => {
      g = await createGlobe(ref.current!, { quality: "high" });
      g.setSize(window.innerWidth, window.innerHeight);
      const w = window as unknown as { seek: (t: number) => void; ready: boolean };
      w.seek = (t) => g!.seek(t);
      w.seek(0);
      w.ready = true;
    })();
    return () => g?.dispose();
  }, []);
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", background: "#000" }} />;
}
