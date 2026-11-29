"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const links = [
  { href: "/#about", label: "عن المنصة" },
  { href: "/#vision", label: "رؤيتنا" },
  { href: "/#impact", label: "أثرنا" },
  { href: "/#coverage", label: "نطاقنا" },
  { href: "/#contact", label: "تواصل" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`fixed inset-x-0 z-50 transition-all duration-500 ${scrolled || open ? "top-0 bg-ink-900/85 shadow-lg shadow-black/10 backdrop-blur-xl" : "top-0 md:top-9"}`}>
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" aria-label="الرئيسية"><Logo light /></Link>
        <ul className="hidden items-center gap-8 text-sm text-white/75 lg:flex">
          {links.map((l) => (
            <li key={l.href}><a href={l.href} className="transition hover:text-white">{l.label}</a></li>
          ))}
        </ul>
        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/register/company" className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10">للشركات</Link>
          <Link href="/register/student" className="rounded-full bg-brand-400 px-5 py-2.5 text-sm font-bold text-ink-950 shadow-lg shadow-brand-500/30 transition hover:bg-brand-300">للطلاب</Link>
        </div>
        <button onClick={() => setOpen(!open)} className="grid h-11 w-11 place-items-center rounded-xl text-white lg:hidden" aria-label="القائمة" aria-expanded={open}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
          </svg>
        </button>
      </nav>
      {open && (
        <div className="border-t border-white/10 px-5 pb-6 lg:hidden">
          <ul className="flex flex-col py-3 text-white/85">
            {links.map((l) => (
              <li key={l.href}><a onClick={() => setOpen(false)} href={l.href} className="block py-3">{l.label}</a></li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/register/company" className="rounded-xl border border-white/20 py-3 text-center text-white">للشركات</Link>
            <Link href="/register/student" className="rounded-xl bg-brand-400 py-3 text-center font-bold text-ink-950">للطلاب</Link>
          </div>
        </div>
      )}
    </header>
  );
}
