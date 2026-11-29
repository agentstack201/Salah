"use client";
import { useEffect, useState } from "react";

/** شريط علوي: التاريخ الهجري ووقت الرياض */
export function TopBar() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const i = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(i); }, []);
  const hijri = now ? new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Riyadh" }).format(now) : "";
  const time = now ? new Intl.DateTimeFormat("ar-SA-u-nu-latn", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Riyadh" }).format(now) : "";
  return (
    <div className="relative z-50 hidden h-9 items-center bg-ink-950 text-[12px] text-white/60 md:flex">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-8">
        <span className="flex items-center gap-2"><span className="inline-block h-3 w-4 rounded-[2px] bg-[#006c35]" aria-hidden /> منصة سعودية للفرص التدريبية — نخدم جميع مناطق المملكة</span>
        <span className="flex items-center gap-5" suppressHydrationWarning>
          <span>{hijri}</span><span className="h-3 w-px bg-white/20" /><span>{time}</span><span className="h-3 w-px bg-white/20" /><span>الرياض</span>
        </span>
      </div>
    </div>
  );
}
