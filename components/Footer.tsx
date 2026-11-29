import Link from "next/link";
import { site } from "@/lib/site";
import { Logo } from "./Logo";
import { IconInstagram, IconLinkedin, IconLock, IconMail, IconTiktok, IconWhatsapp, IconX } from "./Icons";

const socials = [
  { href: site.socials.x, label: "X", Icon: IconX },
  { href: site.socials.linkedin, label: "LinkedIn", Icon: IconLinkedin },
  { href: site.socials.instagram, label: "Instagram", Icon: IconInstagram },
  { href: site.socials.tiktok, label: "TikTok", Icon: IconTiktok },
  { href: site.socials.whatsapp, label: "WhatsApp", Icon: IconWhatsapp },
];

export function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-ink-950 text-white">
      <div className="orb -bottom-40 left-1/4 h-96 w-96 bg-brand-600/30" />
      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo light />
            <p className="mt-5 max-w-sm leading-8 text-white/60">{site.description}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition hover:-translate-y-1 hover:border-brand-400/60 hover:text-brand-300">
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white/40">روابط سريعة</h3>
            <ul className="mt-5 space-y-3 text-white/75">
              <li><a href="/#about" className="hover:text-white">عن المنصة</a></li>
              <li><a href="/#vision" className="hover:text-white">الرؤية والرسالة</a></li>
              <li><a href="/#impact" className="hover:text-white">أثرنا بالأرقام</a></li>
              <li><Link href="/register/student" className="hover:text-white">تسجيل الطلاب</Link></li>
              <li><Link href="/register/company" className="hover:text-white">تسجيل الشركات</Link></li>
            </ul>
          </div>
          <div className="lg:col-span-4">
            <h3 className="font-display text-sm font-semibold text-white/40">تواصل معنا</h3>
            <a href={`mailto:${site.email}`} className="mt-5 flex items-center gap-3 text-white/85 hover:text-white">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-400/15 text-brand-300"><IconMail className="h-5 w-5" /></span>
              <span dir="ltr">{site.email}</span>
            </a>
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm leading-7 text-white/60">
              <IconLock className="mt-1 h-5 w-5 shrink-0 text-gold-400" />
              جميع البيانات المقدَّمة عبر المنصة خاصة ومحمية، ولا يطّلع عليها إلا الفريق المخوَّل ولا تُشارك مع أي طرف دون موافقة صاحبها.
            </div>
          </div>
        </div>
        <p aria-hidden className="pointer-events-none mt-16 select-none text-center text-[22vw] font-extrabold leading-none text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.12)] lg:text-[16rem]">{site.nameAr}</p>
        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} منصة {site.nameAr}. جميع الحقوق محفوظة.</p>
          <p>صُنع بشغف في المملكة العربية السعودية 🇸🇦</p>
        </div>
      </div>
    </footer>
  );
}
