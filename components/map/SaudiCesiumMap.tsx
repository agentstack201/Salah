"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { KSA_REGIONS, type TrainingCenter } from "@/lib/ksa";
import type { SaudiMap } from "./cesiumEngine";

type Status = "idle" | "loading" | "ready" | "nowebgl" | "error";

const Btn = ({ label, onClick, children, active }: { label: string; onClick: () => void; children: React.ReactNode; active?: boolean }) => (
  <button type="button" aria-label={label} title={label} onClick={onClick}
    className={`grid h-10 w-10 place-items-center rounded-xl border text-white backdrop-blur-md transition hover:border-gold-400/70 hover:text-gold-300 ${active ? "border-brand-400/70 bg-brand-500/30" : "border-white/15 bg-ink-950/70"}`}>
    {children}
  </button>
);
const I = (d: string) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;

/** خريطة المملكة السينمائية ثلاثية الأبعاد (CesiumJS) */
export function SaudiCesiumMap() {
  const wrap = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<SaudiMap | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [region, setRegion] = useState<number | null>(null);
  const [hoverName, setHoverName] = useState<string | null>(null);
  const [center, setCenter] = useState<TrainingCenter | null>(null);
  const [centers, setCenters] = useState<TrainingCenter[]>([]);
  const [interactive, setInteractive] = useState(false);
  const [streets, setStreets] = useState(false);
  const [buildings, setBuildings] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const el = wrap.current!;
    let disposed = false;
    const io = new IntersectionObserver(async ([e]) => {
      const m = map.current;
      if (m) { m.setVisible(e.isIntersecting); if (!e.isIntersecting) setInteractive(false); return; }
      if (!e.isIntersecting || status !== "idle") return;
      setStatus("loading");
      const { createSaudiMap, hasWebGL } = await import("./cesiumEngine");
      if (!hasWebGL()) { setStatus("nowebgl"); return; }
      try {
        const lowPower = window.matchMedia("(max-width: 768px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
        const inst = await createSaudiMap({
          container: host.current!,
          ionToken: process.env.NEXT_PUBLIC_CESIUM_ION_TOKEN || undefined,
          googleKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || undefined,
          lowPower,
          events: {
            onSelectRegion: (i) => { setRegion(i); setCenter(null); },
            onSelectCenter: (c) => setCenter(c),
            onHoverRegion: (i) => setHoverName(i === null ? null : KSA_REGIONS[i].name),
          },
        });
        if (disposed) { inst.destroy(); return; }
        map.current = inst; setCenters(inst.centers); setStatus("ready");
        inst.setVisible(true);
      } catch (err) {
        console.error(err); setStatus("error");
      }
    }, { threshold: 0.2 });
    io.observe(el);
    const onFs = () => setFull(document.fullscreenElement === el);
    document.addEventListener("fullscreenchange", onFs);
    return () => { disposed = true; io.disconnect(); document.removeEventListener("fullscreenchange", onFs); map.current?.destroy(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleInteractive = useCallback((on: boolean) => { setInteractive(on); map.current?.setInteractive(on); }, []);
  const choose = (i: number | null) => {
    if (status !== "ready") { wrap.current?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    map.current?.selectRegion(i);
  };
  const toggleFull = async () => {
    const el = wrap.current!;
    if (document.fullscreenElement) await document.exitFullscreen(); else await el.requestFullscreen?.().catch(() => {});
    setTimeout(() => map.current?.viewer.resize(), 120);
  };

  const info = region !== null ? KSA_REGIONS[region] : null;
  const regionCenters = info ? centers.filter((c) => c.region === info.name) : [];

  return (
    <div>
      <div ref={wrap} className={`relative w-full overflow-hidden border border-white/10 bg-ink-950 ${full ? "h-screen rounded-none" : "h-[78vh] min-h-[520px] rounded-[2rem]"}`}>
        <div ref={host} className="absolute inset-0" />

        {/* حالات التحميل والبدائل */}
        {(status === "idle" || status === "loading") && (
          <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_center,#0b1f3a,#050d1a_70%)]">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-gold-400" />
              <p className="mt-4 text-sm text-white/50">جارٍ تحميل الخريطة ثلاثية الأبعاد...</p>
            </div>
          </div>
        )}
        {(status === "nowebgl" || status === "error") && (
          <div className="absolute inset-0 overflow-y-auto bg-ink-950 p-8">
            <p className="text-lg font-bold text-white">{status === "nowebgl" ? "متصفحك لا يدعم العرض ثلاثي الأبعاد (WebGL)" : "تعذّر تحميل الخريطة"}</p>
            <p className="mt-2 text-sm text-white/50">هذا عرض بديل لمناطق التغطية:</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {KSA_REGIONS.map((r) => (
                <div key={r.name} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-bold text-gold-300">{r.name}</p>
                  <p className="mt-1 text-xs text-white/50">{r.cities.map((c) => c.name).join(" · ")}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {status === "ready" && (
          <>
            {/* طبقة التفعيل لمنع تعارض التمرير */}
            {!interactive && (
              <button type="button" onClick={() => toggleInteractive(true)}
                className="absolute right-3 top-3 z-10 whitespace-nowrap rounded-full border border-white/15 bg-ink-950/80 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md transition hover:border-gold-400/60 sm:bottom-5 sm:left-1/2 sm:right-auto sm:top-auto sm:-translate-x-1/2 sm:px-5 sm:py-2.5 sm:text-sm">
                🖐️ <span className="sm:hidden">انقر للتحكم بالخريطة</span><span className="hidden sm:inline">انقر هنا للتحكم بالخريطة (تدوير · تكبير · إمالة)</span>
              </button>
            )}
            {interactive && (
              <button type="button" onClick={() => toggleInteractive(false)}
                className="absolute right-3 top-3 z-10 whitespace-nowrap rounded-full bg-brand-400 px-4 py-2 text-xs font-bold text-ink-950 shadow-xl sm:bottom-5 sm:left-1/2 sm:right-auto sm:top-auto sm:-translate-x-1/2 sm:px-5 sm:py-2.5 sm:text-sm">
                ✓ <span className="sm:hidden">التحكم مفعّل — اضغط للإيقاف</span><span className="hidden sm:inline">التحكم مفعّل — انقر لإيقافه ومتابعة التمرير</span>
              </button>
            )}

            {/* أزرار التحكم */}
            <div className="absolute left-3 top-3 z-10 flex flex-col gap-2 sm:left-4 sm:top-4">
              <Btn label="تكبير" onClick={() => map.current?.zoom(true)}>{I("M12 5v14M5 12h14")}</Btn>
              <Btn label="تصغير" onClick={() => map.current?.zoom(false)}>{I("M5 12h14")}</Btn>
              <span className="hidden sm:contents"><Btn label="تدوير لليمين" onClick={() => map.current?.rotate(45)}>{I("M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5")}</Btn>
              <Btn label="تدوير لليسار" onClick={() => map.current?.rotate(-45)}>{I("M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5")}</Btn>
              <Btn label="إمالة أكثر" onClick={() => map.current?.tilt(12)}>{I("M4 18 12 6l8 12")}</Btn>
              <Btn label="منظور علوي" onClick={() => map.current?.tilt(-12)}>{I("M4 6l8 12 8-12")}</Btn></span>
              <Btn label="عرض المملكة كاملة" onClick={() => map.current?.home()}>{I("M3 11 12 3l9 8M5 10v10h14V10")}</Btn>
              <Btn label="ملء الشاشة" onClick={toggleFull}>{I(full ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5")}</Btn>
              <Btn label="الشوارع وأسماء الأماكن" active={streets} onClick={() => { const v = !streets; setStreets(v); map.current?.setStreets(v); }}>{I("M4 20 9 4M15 4l5 16M12 6v2M12 11v2M12 16v2")}</Btn>
              {map.current?.hasGoogle && (
                <Btn label="المباني ثلاثية الأبعاد" active={buildings} onClick={() => { const v = !buildings; setBuildings(v); map.current?.setBuildings(v); }}>{I("M4 21V9l6-4v16M10 21V5l10 4v12M4 21h16")}</Btn>
              )}
            </div>

            {hoverName && region === null && (
              <div className="pointer-events-none absolute right-4 top-4 z-10 hidden rounded-xl sm:block border border-white/15 bg-ink-950/80 px-4 py-2 text-sm font-bold text-white backdrop-blur">منطقة {hoverName}</div>
            )}

            {/* لوحة معلومات المنطقة */}
            {info && (
              <aside className="absolute inset-x-3 bottom-3 z-20 flex max-h-[48%] flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-950/90 text-white shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-4 sm:max-h-none sm:w-[340px]">
                <div className="flex items-start justify-between gap-3 border-b border-white/10 p-4 sm:p-5">
                  <div>
                    <p className="text-xs text-gold-300">المنطقة المحددة</p>
                    <h3 className="mt-1 text-xl font-extrabold sm:text-2xl">منطقة {info.name}</h3>
                    <p className="mt-1 text-sm text-white/55">مقر الإمارة: {info.capital}</p>
                  </div>
                  <button type="button" onClick={() => choose(null)} aria-label="إغلاق" className="text-2xl leading-none text-white/40 hover:text-white">×</button>
                </div>
                <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
                  <p className="text-xs font-bold text-white/40">المدن — اضغط للهبوط إليها</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {info.cities.map((c) => (
                      <button key={c.name} type="button" onClick={() => map.current?.flyToCity(c.lon, c.lat)}
                        className={`rounded-full border px-3 py-1.5 text-sm transition hover:border-gold-400 hover:text-gold-200 ${c.capital ? "border-gold-400/50 text-gold-200" : "border-white/15 text-white/80"}`}>
                        {c.name}
                      </button>
                    ))}
                  </div>
                  <p className="mt-6 text-xs font-bold text-white/40">مراكز التدريب المعتمدة</p>
                  {regionCenters.length === 0 ? (
                    <div className="mt-3 rounded-2xl border border-dashed border-white/15 p-4 text-sm leading-7 text-white/60">
                      لا توجد مراكز تدريب معتمدة بعد في هذه المنطقة.
                      <Link href="/register/company" className="mt-2 block font-bold text-brand-300 hover:underline">سجّل جهتك وكن أول مركز تدريب هنا ←</Link>
                    </div>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {regionCenters.map((c) => (
                        <li key={c.id}>
                          <button type="button" onClick={() => map.current?.flyToCenter(c)}
                            className={`w-full rounded-2xl border p-3 text-right transition hover:border-brand-400/60 ${center?.id === c.id ? "border-brand-400 bg-brand-500/15" : "border-white/10 bg-white/5"}`}>
                            <p className="font-bold">{c.company_name}</p>
                            <p className="mt-1 text-xs text-white/50">{c.sector} · {c.city ?? info.name} · {c.seats} فرصة · {c.training_mode}</p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </aside>
            )}
          </>
        )}
      </div>

      {/* أزرار المناطق الـ13 مرتبطة بالخريطة */}
      <div className="mt-8 flex flex-wrap gap-2">
        {KSA_REGIONS.map((r, i) => (
          <button key={r.name} type="button" onClick={() => choose(i)}
            className={`rounded-full border px-4 py-2 text-sm transition ${region === i ? "border-gold-400 bg-gold-400/15 text-gold-200" : "border-white/10 bg-white/5 text-white/80 hover:border-brand-400/60 hover:text-brand-200"}`}>
            {r.name}
          </button>
        ))}
        <button type="button" onClick={() => choose(null)} className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/60 hover:text-white">عرض المملكة كاملة</button>
      </div>
      <p className="mt-4 text-xs leading-6 text-white/35">
        مصادر الخريطة: CesiumJS · NASA Blue Marble · Sentinel-2 cloudless (EOX, CC BY 4.0) · حدود المناطق: Natural Earth · الشوارع: © OpenStreetMap contributors
      </p>
    </div>
  );
}
