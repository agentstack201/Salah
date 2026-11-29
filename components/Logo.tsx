import { site } from "@/lib/site";

/** الشعار: حرف «ت» على هيئة جسر يربط نقطتين — الطالب والشركة */
export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <defs>
        <linearGradient id="lg-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2dd4aa" />
          <stop offset="1" stopColor="#0ea5a0" />
        </linearGradient>
        <linearGradient id="lg-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f2d595" />
          <stop offset="1" stopColor="#d4a43f" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="#0b1f3a" />
      <path d="M10 19c0 10 6 17 14 17s14-7 14-17" fill="none" stroke="url(#lg-a)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="10" cy="19" r="3.6" fill="#0b1f3a" stroke="url(#lg-a)" strokeWidth="2.4" />
      <circle cx="38" cy="19" r="3.6" fill="#0b1f3a" stroke="url(#lg-b)" strokeWidth="2.4" />
      <rect x="18.6" y="9.5" width="4.4" height="4.4" rx="1.2" transform="rotate(45 20.8 11.7)" fill="url(#lg-b)" />
      <rect x="25" y="9.5" width="4.4" height="4.4" rx="1.2" transform="rotate(45 27.2 11.7)" fill="url(#lg-b)" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-none">
        <span className={`font-display block text-xl font-bold ${light ? "text-white" : "text-ink-900"}`}>{site.nameAr}</span>
        <span className={`block text-[10px] tracking-[0.3em] ${light ? "text-white/50" : "text-slate-400"}`}>{site.nameEn.toUpperCase()}</span>
      </span>
    </span>
  );
}
