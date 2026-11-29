import Link from "next/link";
export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-ink-900 px-5 text-center text-white">
      <div>
        <p className="font-display text-8xl font-extrabold text-gradient">404</p>
        <p className="mt-4 text-white/60">الصفحة التي تبحث عنها غير موجودة.</p>
        <Link href="/" className="mt-8 inline-flex rounded-2xl bg-brand-400 px-8 py-3 font-bold text-ink-950">العودة للرئيسية</Link>
      </div>
    </main>
  );
}
