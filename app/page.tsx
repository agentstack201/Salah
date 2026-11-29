import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { Counter } from "@/components/Counter";
import { Preloader } from "@/components/Preloader";
import { SmoothScroll } from "@/components/SmoothScroll";
import { TopBar } from "@/components/TopBar";
import { WordReveal } from "@/components/WordReveal";
import { Marquee } from "@/components/Marquee";
import { GlobeSection } from "@/components/globe/GlobeSection";
import { HeroVideo } from "@/components/HeroVideo";
import { ScrollZoom } from "@/components/ScrollZoom";
import Image from "next/image";
import {
  IconArrow, IconBuilding, IconChart, IconCheck, IconEye, IconLink, IconLock,
  IconMap, IconShield, IconSpark, IconStudent, IconTarget, IconUniversity, IconUsers,
} from "@/components/Icons";
import { regions, site, stats } from "@/lib/site";

const goals = [
  { Icon: IconLink, title: "ربط ذكي وفعّال", text: "مواءمة تخصصات الطلاب مع احتياجات الشركات الفعلية." },
  { Icon: IconMap, title: "تغطية وطنية شاملة", text: "فرص عادلة في المناطق الثلاث عشرة دون استثناء." },
  { Icon: IconUsers, title: "تمكين الكفاءات الوطنية", text: "خبرات عملية حقيقية ترفع الجاهزية للتوظيف." },
  { Icon: IconChart, title: "دعم مستهدفات رؤية 2030", text: "رفع مشاركة الشباب وتنمية رأس المال البشري." },
  { Icon: IconUniversity, title: "شراكات مع الجامعات", text: "تكامل مع الجهات التعليمية لمتابعة متدربيها." },
  { Icon: IconSpark, title: "تجربة رقمية سلسة", text: "رحلة تسجيل واضحة وسريعة للطالب والشركة." },
];

export default function Home() {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <TopBar />
      <Nav />
      <main>
        {/* ================= HERO: فيديو سينمائي بكامل الشاشة ================= */}
        <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink-950 pb-16 pt-32 text-white sm:items-center sm:pb-24">
          <HeroVideo />
          <div className="absolute inset-0 bg-gradient-to-l from-ink-950/95 via-ink-950/65 to-ink-950/20" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink-950/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-950 to-transparent" />
          <div className="relative mx-auto w-full max-w-7xl px-5 lg:px-8">
            <div className="max-w-3xl">
              <p className="line-mask"><span style={{ animationDelay: "1.6s" }} className="glass inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm text-white/85">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand-400" /></span>
                المنصة السعودية للفرص التدريبية
              </span></p>
              <h1 className="font-display mt-7 text-[2.6rem] font-extrabold leading-[1.25] sm:text-6xl lg:text-[5.2rem] lg:leading-[1.2]">
                <span className="line-mask"><span style={{ animationDelay: "1.75s" }}>نصنع الجسر بين</span></span>
                <span className="line-mask"><span style={{ animationDelay: "1.9s" }}><span className="text-gradient">طموح الطلاب</span></span></span>
                <span className="line-mask"><span style={{ animationDelay: "2.05s" }}>وفرص الشركات</span></span>
              </h1>
              <p className="line-mask mt-7"><span style={{ animationDelay: "2.25s" }} className="max-w-xl text-lg leading-9 text-white/75">
                منصة وطنية تربط الشركات بالطلاب والخريجين لتوفير فرص التدريب التعاوني والصيفي والميداني في جميع مناطق المملكة العربية السعودية.
              </span></p>
              <div className="line-mask mt-10"><span style={{ animationDelay: "2.4s" }} className="flex flex-col gap-4 sm:flex-row">
                <Link href="/register/student" className="btn-shine group flex items-center justify-center gap-3 rounded-2xl bg-brand-400 px-8 py-4 text-lg font-bold text-ink-950 shadow-xl shadow-brand-500/30 transition hover:bg-brand-300">
                  <IconStudent className="h-6 w-6" /> أنا طالب — سجّل الآن
                  <IconArrow className="h-5 w-5 transition group-hover:-translate-x-1" />
                </Link>
                <Link href="/register/company" className="btn-shine glass flex items-center justify-center gap-3 rounded-2xl px-8 py-4 text-lg font-bold text-white transition hover:bg-white/10">
                  <IconBuilding className="h-6 w-6 text-gold-300" /> أنا شركة — قدّم فرصك
                </Link>
              </span></div>
            </div>
          </div>
          <div className="absolute bottom-8 left-8 hidden gap-3 lg:flex">
            <div className="glass float rounded-2xl px-5 py-4"><p className="text-2xl font-extrabold text-gradient" dir="ltr">+5,000</p><p className="text-xs text-white/60">متدرب ومتدربة</p></div>
            <div className="glass float-slow rounded-2xl px-5 py-4"><p className="text-2xl font-extrabold text-gradient">13</p><p className="text-xs text-white/60">منطقة إدارية</p></div>
          </div>
          <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] tracking-widest text-white/40 sm:flex">
            <span>مرّر للأسفل</span>
            <span className="h-10 w-px overflow-hidden bg-white/15"><span className="block h-1/2 w-full animate-[float_1.6s_ease-in-out_infinite] bg-brand-300" /></span>
          </div>
        </section>

        <Marquee />

        {/* ================= ABOUT: نص يتكشّف مع التمرير ================= */}
        <section id="about" className="relative scroll-mt-20 bg-[#f4f2ec] pb-24 pt-32 lg:pb-32 lg:pt-40">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <p className="flex items-center gap-2 text-sm font-bold text-brand-600"><span className="h-2 w-2 rounded-full bg-brand-500" /> عن المنصة</p>
            <WordReveal
              className="font-display mt-6 max-w-5xl text-3xl font-extrabold leading-[1.6] text-ink-900 sm:text-5xl sm:leading-[1.5]"
              highlight={["الكفاءات", "الواعدة", "المملكة"]}
              text={`${site.nameAr} منصة واحدة تجمع الكفاءات الواعدة مع الجهات الرائدة، لتختصر المسافة بين قاعة الدراسة وبيئة العمل في كل مناطق المملكة.`}
            />
            <div className="mt-16 grid auto-rows-[180px] grid-cols-2 gap-4 sm:auto-rows-[220px] lg:grid-cols-4">
              {[
                { src: "/media/photos/graduate-portrait.jpg", alt: "شاب سعودي بالزي الرسمي", tag: "خريجون جاهزون", cls: "row-span-2" },
                { src: "/media/photos/student-typing.jpg", alt: "طالبة تعمل على حاسوبها", tag: "مهارات رقمية", cls: "row-span-2" },
                { src: "/media/photos/student-wave.jpg", alt: "طالبة سعودية في مقابلة عن بُعد", tag: "مقابلات وتدريب عن بُعد", cls: "col-span-2 lg:col-span-2" },
                { src: "/media/photos/meeting.jpg", alt: "اجتماع عمل في شركة سعودية", tag: "شراكات مع الشركات", cls: "col-span-2 lg:col-span-2" },
              ].map((p, i) => (
                <Reveal key={p.src} delay={i * 90} className={`${p.cls} h-full`}>
                  <figure className="group relative h-full overflow-hidden rounded-[1.75rem] bg-ink-900">
                    <Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover transition duration-[1.2s] ease-out group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
                    <figcaption className="absolute bottom-4 right-4 rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white backdrop-blur-md">{p.tag}</figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>

            <div className="mt-20 grid grid-cols-2 border-t border-ink-900/10 lg:grid-cols-4">
              {stats.map((s, i) => (
                <Reveal key={s.label} delay={i * 100}>
                  <div className={`py-10 ${i ? "lg:border-r lg:border-ink-900/10 lg:pr-8" : ""} ${i % 2 ? "border-r border-ink-900/10 pr-6 lg:pr-8" : ""}`}>
                    <p className="text-5xl font-extrabold text-ink-900 lg:text-6xl"><Counter to={s.value} prefix={s.prefix} suffix={s.suffix} /></p>
                    <p className="mt-3 font-bold text-ink-900/80">{s.label}</p>
                    <p className="mt-1 text-sm text-slate-500">{s.hint}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= صورة تتسع مع التمرير ================= */}
        <section className="bg-[#f4f2ec]">
          <ScrollZoom src="/media/photos/student-wave.jpg" alt="طالبة سعودية متحمسة أمام حاسوبها">
            <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-5 pb-12 text-white lg:px-8 lg:pb-16">
              <p className="text-sm font-bold text-brand-300">وجوه المستقبل</p>
              <p className="font-display mt-3 max-w-2xl text-3xl leading-snug sm:text-5xl">كل فرصة تدريب.. بداية قصة نجاح سعودية.</p>
            </div>
          </ScrollZoom>
        </section>

        {/* ================= VISION / MISSION / GOALS: بطاقات مكدّسة ================= */}
        <section id="vision" className="scroll-mt-20 bg-white py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mb-16 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-brand-600"><span className="h-2 w-2 rounded-full bg-brand-500" /> هويتنا</p>
                <h2 className="font-display mt-4 text-4xl leading-tight sm:text-6xl">رؤية واضحة،<br /><span className="text-brand-600">ورسالة نعيشها.</span></h2>
              </div>
              <p className="max-w-md leading-8 text-slate-500">نؤمن أن كل طالب يستحق فرصة حقيقية، وأن كل شركة تستحق الوصول إلى أفضل المواهب الوطنية.</p>
            </div>

            <div className="space-y-8">
              <article className="sticky top-24 overflow-hidden rounded-[2.5rem] bg-ink-900 p-10 text-white shadow-2xl lg:p-16">
                <div className="orb -left-20 -top-20 h-80 w-80 bg-brand-500/40" />
                <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div>
                    <p className="text-sm tracking-widest text-white/40" dir="ltr">01 / 03</p>
                    <p className="mt-6 flex items-center gap-3 text-xl font-bold text-brand-300"><IconEye className="h-7 w-7" /> رؤيتنا</p>
                    <p className="font-display mt-5 max-w-3xl text-3xl leading-relaxed lg:text-5xl lg:leading-snug">أن نكون المنصة الوطنية الأولى للتدريب في المملكة، والجسر الموثوق بين التعليم وسوق العمل.</p>
                  </div>
                  <IconEye className="hidden h-48 w-48 text-brand-400/20 lg:block" />
                </div>
              </article>

              <article className="sticky top-32 overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-500 to-brand-700 p-10 text-white shadow-2xl lg:p-16">
                <div className="orb -bottom-20 left-10 h-80 w-80 bg-white/20" />
                <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div>
                    <p className="text-sm tracking-widest text-white/60" dir="ltr">02 / 03</p>
                    <p className="mt-6 flex items-center gap-3 text-xl font-bold text-white"><IconTarget className="h-7 w-7" /> رسالتنا</p>
                    <p className="font-display mt-5 max-w-3xl text-3xl leading-relaxed lg:text-[2.6rem] lg:leading-snug">تمكين الطلاب من فرص تدريبية نوعية، وتمكين الشركات من الوصول إلى الكفاءات الوطنية، عبر تجربة رقمية عادلة وآمنة.</p>
                  </div>
                  <IconTarget className="hidden h-48 w-48 text-white/15 lg:block" />
                </div>
              </article>

              <article className="sticky top-40 overflow-hidden rounded-[2.5rem] bg-[#f4f2ec] p-10 shadow-2xl ring-1 ring-ink-900/5 lg:p-16">
                <p className="text-sm tracking-widest text-ink-900/40" dir="ltr">03 / 03</p>
                <p className="mt-6 flex items-center gap-3 text-xl font-bold text-gold-500"><IconSpark className="h-7 w-7" /> أهدافنا</p>
                <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                  {goals.map(({ Icon, title, text }) => (
                    <div key={title} className="group flex gap-4">
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink-900 text-brand-300 transition group-hover:-rotate-6 group-hover:bg-brand-500 group-hover:text-white"><Icon className="h-7 w-7" /></span>
                      <div><h3 className="text-lg font-bold">{title}</h3><p className="mt-1 leading-7 text-slate-500">{text}</p></div>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ================= COVERAGE: خريطة ثلاثية الأبعاد ================= */}
        <section id="coverage" className="relative scroll-mt-20 overflow-hidden bg-ink-950 py-24 text-white lg:py-32">
          <div className="grid-bg absolute inset-0 opacity-60" />
          <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <div>
                <Reveal><p className="flex items-center gap-2 text-sm font-bold text-gold-400"><span className="h-2 w-2 rounded-full bg-gold-400" /> نطاق عملنا</p></Reveal>
                <Reveal delay={100}><h2 className="font-display mt-4 text-4xl leading-tight sm:text-6xl">من تبوك إلى جازان..<br /><span className="text-gradient">فرصك في كل منطقة</span></h2></Reveal>
              </div>
              <Reveal delay={200}><p className="max-w-md text-lg leading-9 text-white/60">نغطي المناطق الإدارية الثلاث عشرة. مرّر المؤشر على الخريطة لاستكشاف المناطق.</p></Reveal>
            </div>
            <Reveal delay={150} className="mt-14"><GlobeSection /></Reveal>
            <div className="mt-8 flex flex-wrap gap-2">
              {regions.map((r) => (
                <span key={r.name} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:border-brand-400/60 hover:text-brand-200">{r.name}</span>
              ))}
            </div>
          </div>
        </section>

        {/* ================= IMPACT ================= */}
        <section id="impact" className="relative scroll-mt-20 overflow-hidden bg-ink-900 py-24 text-white lg:py-32">
          <div className="orb left-1/2 top-0 h-96 w-96 -translate-x-1/2 bg-brand-500/30" />
          <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
            <div className="text-center">
              <Reveal><p className="text-sm font-bold text-brand-300">أثرنا بالأرقام</p></Reveal>
              <Reveal delay={100}><h2 className="font-display mt-4 text-4xl sm:text-6xl">أرقام تحكي قصة نجاح</h2></Reveal>
            </div>
            <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((s, i) => (
                <Reveal key={s.label} delay={i * 120}>
                  <div className="glass card-hover relative h-full overflow-hidden rounded-3xl p-8 text-center">
                    <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-l from-transparent via-brand-300 to-transparent" />
                    <p className="text-5xl font-extrabold text-gradient lg:text-6xl"><Counter to={s.value} prefix={s.prefix} suffix={s.suffix} /></p>
                    <p className="mt-4 text-lg font-bold">{s.label}</p>
                    <p className="mt-1 text-sm text-white/50">{s.hint}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <Marquee tone="dark" />

        {/* ================= TRUST + DUAL CTA ================= */}
        <section className="bg-white pb-24 pt-24 lg:pb-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <Reveal>
              <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 rounded-3xl border border-slate-200 bg-mist p-8 text-center sm:flex-row sm:text-right">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-ink-900 text-gold-300"><IconLock className="h-8 w-8" /></span>
                <div>
                  <h3 className="text-xl font-bold">بياناتك خاصة ومحمية</h3>
                  <p className="mt-2 leading-8 text-slate-500">نتعامل مع بيانات الطلاب والشركات بسرية تامة، وتُحفظ في قاعدة بيانات مشفرة بصلاحيات وصول محددة، ولا تُستخدم إلا لغرض الربط بالفرص التدريبية.</p>
                </div>
              </div>
            </Reveal>
            <div className="mt-16 grid gap-6 lg:grid-cols-2">
              <Reveal>
                <Link href="/register/student" className="group relative block h-full overflow-hidden rounded-[2.5rem] bg-brand-700 p-10 text-white lg:p-14">
                  <Image src="/media/photos/student-typing.jpg" alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover opacity-30 mix-blend-luminosity transition duration-[1.2s] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-l from-brand-600 via-brand-600/85 to-brand-700/40" />
                  <IconStudent className="relative h-14 w-14" />
                  <h3 className="font-display relative mt-8 text-3xl lg:text-4xl">أنت طالب أو خريج؟</h3>
                  <p className="relative mt-4 max-w-md text-lg leading-8 text-white/85">سجّل بياناتك في دقيقتين، ودع فرص التدريب المناسبة لتخصصك ومنطقتك تصل إليك.</p>
                  <span className="relative mt-10 inline-flex items-center gap-3 rounded-2xl bg-white px-6 py-3.5 font-bold text-brand-700 transition-all group-hover:gap-6">سجّل كطالب <IconArrow className="h-5 w-5" /></span>
                </Link>
              </Reveal>
              <Reveal delay={120}>
                <Link href="/register/company" className="group relative block h-full overflow-hidden rounded-[2.5rem] bg-ink-900 p-10 text-white lg:p-14">
                  <Image src="/media/photos/meeting.jpg" alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover opacity-35 transition duration-[1.2s] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-l from-ink-900 via-ink-900/85 to-ink-900/40" />
                  <IconBuilding className="relative h-14 w-14 text-gold-300" />
                  <h3 className="font-display relative mt-8 text-3xl lg:text-4xl">تمثّل شركة أو جهة؟</h3>
                  <p className="relative mt-4 max-w-md text-lg leading-8 text-white/75">انضم لشركائنا واطرح فرصك التدريبية لتصل إلى آلاف الطلاب المؤهلين في جميع أنحاء المملكة.</p>
                  <span className="relative mt-10 inline-flex items-center gap-3 rounded-2xl bg-gold-400 px-6 py-3.5 font-bold text-ink-950 transition-all group-hover:gap-6">سجّل كشركة <IconArrow className="h-5 w-5" /></span>
                </Link>
              </Reveal>
            </div>
            <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-slate-500">
              <span className="flex items-center gap-2"><IconCheck className="h-4 w-4 text-brand-500" /> تسجيل مجاني للطلاب</span>
              <span className="flex items-center gap-2"><IconShield className="h-4 w-4 text-brand-500" /> بيانات مشفرة</span>
              <span className="flex items-center gap-2"><IconUniversity className="h-4 w-4 text-brand-500" /> جاهزة لشراكات الجامعات</span>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
