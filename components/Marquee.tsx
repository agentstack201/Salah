const items = ["تدريب تعاوني", "تدريب صيفي", "تدريب ميداني", "برامج الخريجين", "تقنية المعلومات", "الطاقة", "البنوك والتمويل", "الصحة", "الهندسة", "الاتصالات", "اللوجستيات"];

export function Marquee({ tone = "brand" }: { tone?: "brand" | "dark" }) {
  const row = [...items, ...items];
  const cls = tone === "brand" ? "bg-brand-400 text-ink-950" : "bg-ink-900 text-white";
  return (
    <div className={`relative z-10 -my-6 overflow-hidden py-5 ${cls} ${tone === "brand" ? "-rotate-2" : "rotate-1"} shadow-2xl`}>
      <div className="marquee flex w-max gap-10 whitespace-nowrap text-2xl font-extrabold sm:text-4xl">
        {row.map((t, i) => (
          <span key={i} className={`flex items-center gap-10 ${i % 2 ? "opacity-60" : ""}`}>{t}<span className={tone === "brand" ? "text-ink-900/40" : "text-gold-400"}>✦</span></span>
        ))}
      </div>
    </div>
  );
}
