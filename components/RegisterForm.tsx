"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { companySizes, degrees, formToObject, sectors, trainingModes, trainingTypes } from "@/lib/forms";
import { regionNames } from "@/lib/site";
import { IconCheck, IconLock } from "./Icons";

type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "date" | "url" | "select" | "textarea";
  options?: string[];
  required?: boolean;
  placeholder?: string;
  full?: boolean;
  dir?: "ltr";
};
type Section = { title: string; fields: Field[] };

const studentSections: Section[] = [
  { title: "البيانات الشخصية", fields: [
    { name: "full_name", label: "الاسم الكامل", required: true, placeholder: "الاسم الثلاثي" },
    { name: "gender", label: "الجنس", type: "select", options: ["ذكر", "أنثى"] },
    { name: "email", label: "البريد الإلكتروني", type: "email", required: true, placeholder: "name@example.com", dir: "ltr" },
    { name: "phone", label: "رقم الجوال", type: "tel", required: true, placeholder: "05xxxxxxxx", dir: "ltr" },
  ]},
  { title: "البيانات الأكاديمية", fields: [
    { name: "university", label: "الجامعة / الكلية", required: true, placeholder: "مثال: جامعة الملك عبدالعزيز" },
    { name: "major", label: "التخصص", required: true, placeholder: "مثال: نظم المعلومات" },
    { name: "degree", label: "الدرجة العلمية", type: "select", options: degrees, required: true },
    { name: "graduation_year", label: "سنة التخرج المتوقعة", type: "number", placeholder: "2027" },
  ]},
  { title: "تفضيلات التدريب", fields: [
    { name: "training_type", label: "نوع التدريب", type: "select", options: trainingTypes, required: true },
    { name: "region", label: "المنطقة المفضلة", type: "select", options: regionNames, required: true },
    { name: "city", label: "المدينة", placeholder: "اختياري" },
    { name: "available_from", label: "متاح للتدريب من", type: "date" },
    { name: "duration_weeks", label: "مدة التدريب (بالأسابيع)", type: "number", placeholder: "مثال: 12" },
    { name: "linkedin_url", label: "رابط LinkedIn", type: "url", placeholder: "https://linkedin.com/in/...", dir: "ltr" },
    { name: "notes", label: "نبذة عنك أو ملاحظات", type: "textarea", full: true, placeholder: "مهاراتك، اهتماماتك، أو أي معلومة تود إضافتها" },
  ]},
];

const companySections: Section[] = [
  { title: "بيانات الجهة", fields: [
    { name: "company_name", label: "اسم الشركة / الجهة", required: true },
    { name: "cr_number", label: "رقم السجل التجاري", placeholder: "10 أرقام (اختياري)", dir: "ltr" },
    { name: "sector", label: "القطاع", type: "select", options: sectors, required: true },
    { name: "company_size", label: "حجم الجهة", type: "select", options: companySizes, required: true },
    { name: "website", label: "الموقع الإلكتروني", type: "url", placeholder: "https://", dir: "ltr" },
    { name: "region", label: "المنطقة", type: "select", options: regionNames, required: true },
    { name: "city", label: "المدينة", placeholder: "اختياري" },
  ]},
  { title: "بيانات المسؤول", fields: [
    { name: "contact_name", label: "اسم المسؤول", required: true },
    { name: "job_title", label: "المسمى الوظيفي", placeholder: "مثال: مدير الموارد البشرية" },
    { name: "email", label: "البريد الرسمي", type: "email", required: true, placeholder: "hr@company.com", dir: "ltr" },
    { name: "phone", label: "رقم الجوال", type: "tel", required: true, placeholder: "05xxxxxxxx", dir: "ltr" },
  ]},
  { title: "الفرص التدريبية", fields: [
    { name: "seats", label: "عدد الفرص المتاحة", type: "number", required: true, placeholder: "مثال: 10" },
    { name: "training_mode", label: "نمط التدريب", type: "select", options: trainingModes, required: true },
    { name: "majors_needed", label: "التخصصات المطلوبة", full: true, placeholder: "مثال: علوم الحاسب، المحاسبة، التسويق" },
    { name: "location", label: "موقع مركز التدريب على الخريطة (اختياري)", full: true, placeholder: "الصق رابط خرائط Google أو الإحداثيات مثل 24.7136, 46.6753", dir: "ltr" },
    { name: "notes", label: "تفاصيل إضافية", type: "textarea", full: true, placeholder: "طبيعة المهام، المزايا، مواعيد البدء..." },
  ]},
];

export function RegisterForm({ kind }: { kind: "student" | "company" }) {
  const sections = kind === "student" ? studentSections : companySections;
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const accent = kind === "student" ? "bg-brand-500 hover:bg-brand-600" : "bg-ink-900 hover:bg-ink-800";

  function pickMyLocation() {
    if (!navigator.geolocation) return setError("المتصفح لا يدعم تحديد الموقع");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const el = document.getElementById("location") as HTMLInputElement | null;
        if (el) el.value = `${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}`;
      },
      () => setError("لم نتمكن من تحديد موقعك — يمكنك لصق رابط خرائط Google بدلاً من ذلك"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setState("sending");
    try {
      const res = await fetch(`/api/apply/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formToObject(new FormData(e.currentTarget))),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFieldErrors(json.fields ?? {});
        setError(json.error ?? "حدث خطأ غير متوقع");
        setState("idle");
        const first = json.fields && Object.keys(json.fields)[0];
        if (first) document.getElementsByName(first)[0]?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      setState("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("تعذر الاتصال، تحقق من الإنترنت وحاول مرة أخرى");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-[2rem] bg-white p-10 text-center shadow-xl ring-1 ring-slate-200 sm:p-16">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand-500/15 text-brand-600"><IconCheck className="h-10 w-10" /></div>
        <h2 className="font-display mt-8 text-3xl font-bold">تم استلام طلبك بنجاح</h2>
        <p className="mx-auto mt-4 max-w-md leading-8 text-slate-500">
          {kind === "student" ? "شكراً لتسجيلك! سيتواصل معك فريقنا عند توفر فرصة تناسب تخصصك ومنطقتك." : "شكراً لثقتكم! سيتواصل معكم فريق الشراكات خلال يومي عمل لاستكمال الإجراءات."}
        </p>
        <Link href="/" className="mt-10 inline-flex rounded-2xl bg-ink-900 px-8 py-3.5 font-bold text-white">العودة للرئيسية</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-[2rem] bg-white p-6 shadow-xl ring-1 ring-slate-200 sm:p-10">
      {/* مصيدة البوتات — مخفية عن المستخدمين */}
      <input type="text" name="company_website_hp" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {sections.map((s, si) => (
        <fieldset key={s.title} className={si ? "mt-10 border-t border-slate-100 pt-10" : ""}>
          <legend className="font-display flex items-center gap-3 text-lg font-bold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink-900 text-sm text-brand-300">{si + 1}</span>
            {s.title}
          </legend>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {s.fields.map((f) => {
              const err = fieldErrors[f.name];
              const common = {
                id: f.name, name: f.name, required: f.required, placeholder: f.placeholder,
                className: "field", "aria-invalid": err ? true : undefined, dir: f.dir,
              } as const;
              return (
                <div key={f.name} className={f.full ? "sm:col-span-2" : ""}>
                  <label htmlFor={f.name} className="mb-2 block text-sm font-medium text-slate-700">
                    {f.label} {f.required && <span className="text-rose-500">*</span>}
                  </label>
                  {f.type === "select" ? (
                    <select {...common} defaultValue="">
                      <option value="" disabled>اختر...</option>
                      {f.options!.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : f.type === "textarea" ? (
                    <textarea {...common} rows={4} maxLength={2000} />
                  ) : (
                    <input {...common} type={f.type ?? "text"} inputMode={f.type === "tel" || f.type === "number" ? "numeric" : undefined} />
                  )}
                  {f.name === "location" && (
                    <button type="button" onClick={pickMyLocation} className="mt-2 inline-flex items-center gap-2 rounded-xl bg-mist px-4 py-2 text-sm font-bold text-ink-900 ring-1 ring-slate-200 hover:bg-white">
                      📍 استخدم موقعي الحالي
                    </button>
                  )}
                  {err && <p className="mt-1.5 text-sm text-rose-600">{err}</p>}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}

      <label className="mt-10 flex cursor-pointer items-start gap-3 rounded-2xl bg-mist p-5 text-sm leading-7 text-slate-600">
        <input type="checkbox" name="consent" className="mt-1.5 h-5 w-5 accent-brand-600" />
        <span>
          أوافق على حفظ بياناتي واستخدامها لغرض الربط بالفرص التدريبية فقط، وأقرّ بصحة المعلومات المدخلة.
          {fieldErrors.consent && <span className="block text-rose-600">{fieldErrors.consent}</span>}
        </span>
      </label>

      {error && <p className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-700" role="alert">{error}</p>}

      <div className="mt-8 flex flex-col-reverse items-center justify-between gap-5 sm:flex-row">
        <p className="flex items-center gap-2 text-sm text-slate-400"><IconLock className="h-4 w-4" /> بياناتك مشفرة ومحمية</p>
        <button disabled={state === "sending"} className={`w-full rounded-2xl px-10 py-4 text-lg font-bold text-white shadow-lg transition disabled:opacity-60 sm:w-auto ${accent}`}>
          {state === "sending" ? "جارٍ الإرسال..." : "إرسال الطلب"}
        </button>
      </div>
    </form>
  );
}
