import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { IconArrow, IconCheck } from "./Icons";

export function RegisterShell({ eyebrow, title, intro, perks, children, tone }: {
  eyebrow: string; title: string; intro: string; perks: string[]; children: ReactNode; tone: "student" | "company";
}) {
  return (
    <div className="min-h-screen bg-mist">
      <div className="relative overflow-hidden bg-ink-900 pb-40 pt-8 text-white">
        <div className="grid-bg absolute inset-0" />
        <div className={`orb -right-20 -top-20 h-96 w-96 ${tone === "student" ? "bg-brand-500/40" : "bg-gold-500/30"}`} />
        <div className="relative mx-auto flex max-w-5xl items-center justify-between px-5">
          <Link href="/"><Logo light /></Link>
          <Link href="/" className="flex items-center gap-2 text-sm text-white/60 hover:text-white">الرئيسية <IconArrow className="h-4 w-4" /></Link>
        </div>
        <div className="relative mx-auto mt-16 max-w-5xl px-5">
          <p className={`font-display text-sm font-semibold ${tone === "student" ? "text-brand-300" : "text-gold-300"}`}>{eyebrow}</p>
          <h1 className="font-display mt-3 text-3xl font-bold sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/65">{intro}</p>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/75">
            {perks.map((p) => <li key={p} className="flex items-center gap-2"><IconCheck className="h-4 w-4 text-brand-400" />{p}</li>)}
          </ul>
        </div>
      </div>
      <div className="relative mx-auto -mt-28 max-w-5xl px-5 pb-24">{children}</div>
    </div>
  );
}
