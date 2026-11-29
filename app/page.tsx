import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { Counter } from "@/components/Counter";
import { SaudiMap } from "@/components/SaudiMap";
import { LogoMark } from "@/components/Logo";
import {
  IconArrow, IconBuilding, IconChart, IconCheck, IconEye, IconFlag, IconLink, IconLock,
  IconMap, IconShield, IconSpark, IconStudent, IconTarget, IconUniversity, IconUsers,
} from "@/components/Icons";
import { regions, site, stats } from "@/lib/site";

const goals = [
  { Icon: IconLink, title: "ربط ذكي وفعّال", text: "مواءمة تخصصات الطلاب مع احتياجات الشركات الفعلية لتقليل الفجوة بين التعليم وسوق العمل." },
  { Icon: IconMap, title: "تغطية وطنية شاملة", text: "إتاحة فرص تدريبية عادلة في جميع مناطق المملكة الثلاث عشرة دون استثناء." },
  { Icon: IconUsers, title: "تمكين الكفاءات الوطنية", text: "تأهيل الشباب السعودي بخبرات عملية حقيقية ترفع جاهزيتهم للتوظيف." },
  { Icon: IconChart, title: "دعم مستهدفات رؤية 2030", text: "المساهمة في رفع مشاركة الشباب في سوق العمل وتنمية رأس المال البشري." },
  { Icon: IconUniversity, title: "شراكات مع الجامعات", text: "بنية جاهزة للتكامل مع الجامعات والجهات التعليمية لمتابعة متدربيها." },
  { Icon: IconSpark, title: "تجربة رقمية سلسة", text: "رحلة تسجيل واضحة وسريعة تحترم وقت الطالب والشركة على حدٍّ سواء." },
];

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        {/* ================= HERO ================= */}
        <section className="relative isolate overflow-hidden bg-ink-900 pb-24 pt-36 text-white lg:pb-32 lg:pt-44">
          <div className="grid-bg absolute inset-0 -z-10" />
          <div className="orb -right-32 -top-20 -z-10 h-[28rem] w-[28rem] bg-brand-500/40" />
          <div className="orb -left-20 top-60 -z-10 h-80 w-80 bg-gold-500/25" />
          <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 lg:grid-cols-2 lg:px-8">
            <div>
              <Reveal>
                <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white/80">
                  <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand-400" /></span>
                  المنصة السعودية للفرص التدريبية
                </span>
              </Reveal>
              <Reveal delay={100}>
                <h1 className="font-display mt-7 text-4xl font-bold leading-[1.3] sm:text-5xl lg:text-6xl lg:leading-[1.25]">
                  نصنع الجسر بين <span className="text-gradient">طموح الطلاب</span> وفرص الشركات
                </h1>
              </Reveal>
              <Reveal delay={200}>
                <p className="mt-7 max-w-xl text-lg leading-9 text-white/65">
                  {site.nameAr} منصة وطنية تربط الشركات بالطلاب والخريجين لتوفير فرص التدريب التعاوني والصيفي والميداني في جميع مناطق المملكة العربية السعودية.
                </p>
              </Reveal>
              <Reveal delay={300}>
                <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                  <Link href="/register/student" className="group flex items-center justify-center gap-3 rounded-2xl bg-brand-400 px-7 py-4 text-lg font-bold text-ink-950 shadow-xl shadow-brand-500/30 transition hover:-translate-y-0.5 hover:bg-brand-300">
                    <IconStudent className="h-6 w-6" /> أنا طالب — سجّل الآن
                    <IconArrow className="h-5 w-5 transition group-hover:-translate-x-1" />
                  </Link>
                  <Link href="/register/company" className="group glass flex items-center justify-center gap-3 rounded-2xl px-7 py-4 text-lg font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10">
                    <IconBuilding className="h-6 w-6 text-gold-300" /> أنا شركة — قدّم فرصك
                  </Link>
                </div>
              </Reveal>
              <Reveal delay={400}>
                <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-white/55">
                  <span className="flex items-center gap-2"><IconCheck className="h-4 w-4 text-brand-400" /> تسجيل مجاني للطلاب</span>
                  <span className="flex items-center gap-2"><IconCheck className="h-4 w-4 text-brand-400" /> 13 منطقة إدارية</span>
                  <span className="flex items-center gap-2"><IconShield className="h-4 w-4 text-brand-400" /> بيانات محمية</span>
                </div>
              </Reveal>
            </div>

            {/* لوحة بصرية */}
            <Reveal delay={250} className="relative mx-auto w-full max-w-lg">
              <div className="relative aspect-square">
                <div className="absolute inset-8 rounded-full border border-white/10" />
                <div className="absolute inset-20 rounded-full border border-dashed border-white/10" />
                <div className="absolute inset-0 grid place-items-center">
                  <div className="relative">
                    <div className="absolute -inset-10 rounded-full bg-brand-400/20 blur-2xl" />
                    <LogoMark className="relative h-28 w-28 drop-shadow-2xl" />
                  </div>
                </div>
                <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 400" fill="none">
                  <path className="draw" d="M95 105 C 160 140, 170 180, 200 200" stroke="#2dd4aa" strokeWidth="1.5" strokeDasharray="4 6" />
                  <path className="draw" d="M310 300 C 250 270, 230 220, 200 200" stroke="#e6bf6a" strokeWidth="1.5" strokeDasharray="4 6" />
                  <path className="draw" d="M320 90 C 270 130, 240 170, 200 200" stroke="#ffffff55" strokeWidth="1.2" strokeDasharray="3 6" />
                </svg>
                <div className="glass float absolute right-0 top-6 w-56 rounded-2xl p-4 shadow-2xl">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-400/20 text-brand-300"><IconStudent className="h-5 w-5" /></span>
                    <div><p className="text-sm font-semibold">طالبة هندسة برمجيات</p><p className="text-xs text-white/50">جامعة الملك سعود · الرياض</p></div>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-4/5 rounded-full bg-gradient-to-l from-brand-300 to-brand-500" /></div>
                  <p className="mt-2 text-[11px] text-white/45">جاهزية الملف 80٪</p>
                </div>
                <div className="glass float-slow absolute bottom-6 left-0 w-60 rounded-2xl p-4 shadow-2xl">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-400/20 text-gold-300"><IconBuilding className="h-5 w-5" /></span>
                    <div><p className="text-sm font-semibold">شركة تقنية رائدة</p><p className="text-xs text-white/50">12 فرصة تدريب تعاوني</p></div>
                  </div>
                  <div className="mt-3 flex gap-1.5 text-[11px]">
                    <span className="rounded-full bg-white/10 px-2 py-1">حضوري</span>
                    <span className="rounded-full bg-white/10 px-2 py-1">هجين</span>
                    <span className="rounded-full bg-white/10 px-2 py-1">الشرقية</span>
                  </div>
                </div>
                <div className="glass absolute left-6 top-14 flex items-center gap-2 rounded-full px-4 py-2 text-sm shadow-xl">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-400 text-ink-950"><IconCheck className="h-4 w-4" /></span>
                  تم الربط بنجاح
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= VIDEO ================= */}
        <section className="relative bg-ink-900 pb-24">
          <div className="mx-auto max-w-5xl px-5 lg:px-8">
            <Reveal>
              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-black p-2 shadow-[0_40px_120px_-30px_rgb(16_185_138/0.45)]">
                <video className="aspect-video w-full rounded-[1.6rem] object-cover" src="/media/promo.mp4" poster="/media/poster.jpg" autoPlay muted loop playsInline preload="metadata" aria-label={`الفيديو التعريفي لمنصة ${site.nameAr}`} />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= ABOUT ================= */}
        <section id="about" className="relative scroll-mt-20 py-24 lg:py-32">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-6">
              <Reveal><p className="font-display text-sm font-semibold text-brand-600">عن المنصة</p></Reveal>
              <Reveal delay={100}>
                <h2 className="font-display mt-4 text-3xl font-bold leading-snug sm:text-4xl lg:text-[2.75rem]">
                  منصة واحدة تجمع <span className="text-brand-600">الكفاءات الواعدة</span> مع <span className="text-gold-500">الجهات الرائدة</span>
                </h2>
              </Reveal>
              <Reveal delay={200}>
                <p className="mt-6 text-lg leading-9 text-slate-600">
                  وُلدت {site.nameAr} من حاجة حقيقية: طلاب يبحثون عن فرصة تدريب تصنع بداية مسيرتهم، وشركات تبحث عن مواهب جاهزة للانطلاق. نختصر المسافة بين الطرفين عبر منصة موثوقة تخدم كل مناطق المملكة، وتمنح الجامعات والجهات التعليمية نافذة واضحة لمتابعة متدربيها.
                </p>
              </Reveal>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6">
              {[
                { Icon: IconStudent, t: "للطلاب والخريجين", d: "وصول مباشر لفرص تدريبية تناسب تخصصك ومنطقتك.", c: "from-brand-400/15 to-brand-400/0 text-brand-600" },
                { Icon: IconBuilding, t: "للشركات والجهات", d: "استقطاب مواهب مؤهلة وبناء خط مواهب مستدام.", c: "from-gold-400/20 to-gold-400/0 text-gold-500" },
                { Icon: IconUniversity, t: "للجامعات", d: "متابعة المتدربين وقياس أثر البرامج التدريبية.", c: "from-sky-400/15 to-sky-400/0 text-sky-600" },
                { Icon: IconShield, t: "موثوقية وأمان", d: "صلاحيات وصول منظمة وحماية كاملة للبيانات.", c: "from-violet-400/15 to-violet-400/0 text-violet-600" },
              ].map(({ Icon, t, d, c }, i) => (
                <Reveal key={t} delay={i * 100}>
                  <div className={`card-hover h-full rounded-3xl border border-slate-200/80 bg-gradient-to-b ${c} bg-white p-7`}>
                    <Icon className="h-9 w-9" />
                    <h3 className="font-display mt-5 text-lg font-bold text-ink-900">{t}</h3>
                    <p className="mt-2 leading-7 text-slate-500">{d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= VISION / MISSION / GOALS ================= */}
        <section id="vision" className="scroll-mt-20 bg-white py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="grid gap-6 lg:grid-cols-2">
              <Reveal>
                <div className="relative h-full overflow-hidden rounded-[2rem] bg-ink-900 p-10 text-white lg:p-12">
                  <div className="orb -left-10 -top-10 h-56 w-56 bg-brand-500/40" />
                  <IconEye className="relative h-12 w-12 text-brand-300" />
                  <p className="font-display relative mt-8 text-sm font-semibold tracking-wide text-brand-300">رؤيتنا</p>
                  <p className="font-display relative mt-3 text-2xl font-bold leading-relaxed lg:text-3xl lg:leading-relaxed">
                    أن نكون المنصة الوطنية الأولى للتدريب في المملكة، والجسر الموثوق بين التعليم وسوق العمل.
                  </p>
                </div>
              </Reveal>
              <Reveal delay={120}>
                <div className="relative h-full overflow-hidden rounded-[2rem] bg-gradient-to-br from-gold-300/40 via-white to-brand-300/30 p-10 ring-1 ring-slate-200 lg:p-12">
                  <IconTarget className="h-12 w-12 text-gold-500" />
                  <p className="font-display mt-8 text-sm font-semibold tracking-wide text-gold-500">رسالتنا</p>
                  <p className="font-display mt-3 text-2xl font-bold leading-relaxed text-ink-900 lg:text-3xl lg:leading-relaxed">
                    تمكين الطلاب من فرص تدريبية نوعية، وتمكين الشركات من الوصول إلى الكفاءات الوطنية، عبر تجربة رقمية عادلة وآمنة في كل مناطق المملكة.
                  </p>
                </div>
              </Reveal>
            </div>

            <div className="mt-24 text-center">
              <Reveal><p className="font-display inline-flex items-center gap-2 text-sm font-semibold text-brand-600"><IconFlag className="h-4 w-4" /> أهدافنا</p></Reveal>
              <Reveal delay={100}><h2 className="font-display mt-4 text-3xl font-bold sm:text-4xl">أهداف واضحة.. وأثر يُقاس</h2></Reveal>
            </div>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {goals.map(({ Icon, title, text }, i) => (
                <Reveal key={title} delay={(i % 3) * 100}>
                  <div className="card-hover group h-full rounded-3xl border border-slate-200 bg-mist p-8 hover:border-brand-400/50 hover:bg-white">
                    <div className="flex items-center justify-between">
                      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ink-900 text-brand-300 transition group-hover:bg-brand-500 group-hover:text-white"><Icon className="h-7 w-7" /></span>
                      <span className="font-display text-4xl font-bold text-slate-200">0{i + 1}</span>
                    </div>
                    <h3 className="font-display mt-6 text-xl font-bold">{title}</h3>
                    <p className="mt-3 leading-8 text-slate-500">{text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= IMPACT ================= */}
        <section id="impact" className="relative scroll-mt-20 overflow-hidden bg-ink-900 py-24 text-white lg:py-32">
          <div className="grid-bg absolute inset-0" />
          <div className="orb left-1/2 top-0 h-96 w-96 -translate-x-1/2 bg-brand-500/30" />
          <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
            <div className="text-center">
              <Reveal><p className="font-display text-sm font-semibold text-brand-300">أثرنا بالأرقام</p></Reveal>
              <Reveal delay={100}><h2 className="font-display mt-4 text-3xl font-bold sm:text-4xl lg:text-5xl">أرقام تحكي قصة نجاح مستمرة</h2></Reveal>
            </div>
            <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((s, i) => (
                <Reveal key={s.label} delay={i * 120}>
                  <div className="glass card-hover relative h-full overflow-hidden rounded-3xl p-8 text-center">
                    <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-l from-transparent via-brand-300 to-transparent" />
                    <p className="font-display text-5xl font-extrabold text-gradient lg:text-6xl">
                      <Counter to={s.value} prefix={s.prefix} suffix={s.suffix} />
                    </p>
                    <p className="font-display mt-4 text-lg font-semibold">{s.label}</p>
                    <p className="mt-1 text-sm text-white/50">{s.hint}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= COVERAGE ================= */}
        <section id="coverage" className="scroll-mt-20 bg-ink-950 py-24 text-white lg:py-32">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <Reveal><p className="font-display text-sm font-semibold text-gold-400">نطاق عملنا</p></Reveal>
              <Reveal delay={100}><h2 className="font-display mt-4 text-3xl font-bold leading-snug sm:text-4xl">من الشمال إلى الجنوب.. فرصك في كل منطقة</h2></Reveal>
              <Reveal delay={200}><p className="mt-6 text-lg leading-9 text-white/60">نغطي المناطق الإدارية الثلاث عشرة في المملكة، لنضمن لكل طالب فرصة قريبة منه، ولكل شركة وصولاً إلى المواهب أينما كانت.</p></Reveal>
              <Reveal delay={300}>
                <div className="mt-8 flex flex-wrap gap-2">
                  {regions.map((r) => (
                    <span key={r.name} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:border-brand-400/60 hover:text-brand-200">{r.name}</span>
                  ))}
                </div>
              </Reveal>
            </div>
            <Reveal delay={150} className="lg:col-span-7">
              <div className="relative rounded-[2rem] border border-white/10 bg-gradient-to-b from-ink-800/80 to-ink-950 p-4 sm:p-8">
                <SaudiMap />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= TRUST NOTE ================= */}
        <section className="bg-white py-14">
          <div className="mx-auto max-w-5xl px-5 lg:px-8">
            <Reveal>
              <div className="flex flex-col items-center gap-6 rounded-3xl border border-slate-200 bg-mist p-8 text-center sm:flex-row sm:text-right">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-ink-900 text-gold-300"><IconLock className="h-8 w-8" /></span>
                <div>
                  <h3 className="font-display text-xl font-bold">بياناتك خاصة ومحمية</h3>
                  <p className="mt-2 leading-8 text-slate-500">نتعامل مع بيانات الطلاب والشركات بسرية تامة، وتُحفظ في قاعدة بيانات مشفرة بصلاحيات وصول محددة، ولا تُستخدم إلا لغرض الربط بالفرص التدريبية.</p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= DUAL CTA ================= */}
        <section className="bg-white pb-24 lg:pb-32">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 lg:grid-cols-2 lg:px-8">
            <Reveal>
              <Link href="/register/student" className="group relative block h-full overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-500 to-brand-700 p-10 text-white lg:p-14">
                <div className="orb -bottom-16 -left-16 h-64 w-64 bg-white/20" />
                <IconStudent className="relative h-14 w-14" />
                <h3 className="font-display relative mt-8 text-3xl font-bold">أنت طالب أو خريج؟</h3>
                <p className="relative mt-4 max-w-md text-lg leading-8 text-white/85">سجّل بياناتك في دقيقتين، ودع فرص التدريب المناسبة لتخصصك ومنطقتك تصل إليك.</p>
                <span className="relative mt-10 inline-flex items-center gap-3 rounded-2xl bg-white px-6 py-3.5 font-bold text-brand-700 transition group-hover:gap-5">سجّل كطالب <IconArrow className="h-5 w-5" /></span>
              </Link>
            </Reveal>
            <Reveal delay={120}>
              <Link href="/register/company" className="group relative block h-full overflow-hidden rounded-[2rem] bg-ink-900 p-10 text-white lg:p-14">
                <div className="orb -bottom-16 -left-16 h-64 w-64 bg-gold-500/30" />
                <IconBuilding className="relative h-14 w-14 text-gold-300" />
                <h3 className="font-display relative mt-8 text-3xl font-bold">تمثّل شركة أو جهة؟</h3>
                <p className="relative mt-4 max-w-md text-lg leading-8 text-white/75">انضم لشركائنا واطرح فرصك التدريبية لتصل إلى آلاف الطلاب المؤهلين في جميع أنحاء المملكة.</p>
                <span className="relative mt-10 inline-flex items-center gap-3 rounded-2xl bg-gold-400 px-6 py-3.5 font-bold text-ink-950 transition group-hover:gap-5">سجّل كشركة <IconArrow className="h-5 w-5" /></span>
              </Link>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
