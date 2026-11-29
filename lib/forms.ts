import { z } from "zod";
import { regionNames } from "./site";

export const degrees = ["دبلوم", "بكالوريوس", "ماجستير", "دكتوراه"];
export const trainingTypes = ["تدريب تعاوني", "تدريب صيفي", "تدريب ميداني", "برنامج خريجين"];
export const trainingModes = ["حضوري", "عن بُعد", "هجين"];
export const sectors = [
  "تقنية المعلومات",
  "الطاقة والبتروكيماويات",
  "البنوك والتمويل",
  "الصحة",
  "الهندسة والإنشاءات",
  "التجزئة والتجارة",
  "الاتصالات",
  "اللوجستيات والنقل",
  "السياحة والضيافة",
  "القطاع الحكومي",
  "التعليم",
  "أخرى",
];
export const companySizes = ["ناشئة (1-10)", "صغيرة (11-50)", "متوسطة (51-250)", "كبيرة (250+)"];

const phone = z
  .string({ error: "هذا الحقل مطلوب" })
  .trim()
  .regex(/^(\+?966|0)?5\d{8}$/, "أدخل رقم جوال سعودي صحيح مثل 05xxxxxxxx");
const email = z.string({ error: "هذا الحقل مطلوب" }).trim().toLowerCase().email("البريد الإلكتروني غير صحيح").max(160);
const optionalUrl = z
  .string({ error: "هذا الحقل مطلوب" })
  .trim()
  .max(300)
  .optional()
  .transform((v) => (v ? v : undefined))
  .refine((v) => !v || /^https?:\/\/[^\s]+$/i.test(v), "الرابط يجب أن يبدأ بـ https://");
const consent = z.literal(true, { message: "يجب الموافقة على استخدام البيانات" });
const oneOf = (list: string[], msg: string) =>
  z.string({ error: "هذا الحقل مطلوب" }).refine((v) => list.includes(v), msg);

export const studentSchema = z.object({
  full_name: z.string({ error: "هذا الحقل مطلوب" }).trim().min(3, "الاسم قصير جداً").max(120),
  email,
  phone,
  gender: z.enum(["ذكر", "أنثى"]).optional(),
  university: z.string({ error: "هذا الحقل مطلوب" }).trim().min(2, "اكتب اسم الجامعة").max(160),
  major: z.string({ error: "هذا الحقل مطلوب" }).trim().min(2, "اكتب التخصص").max(160),
  degree: oneOf(degrees, "اختر الدرجة العلمية"),
  graduation_year: z.coerce.number().int().min(2000).max(2100).optional(),
  region: oneOf(regionNames, "اختر المنطقة"),
  city: z.string({ error: "هذا الحقل مطلوب" }).trim().max(80).optional(),
  training_type: oneOf(trainingTypes, "اختر نوع التدريب"),
  available_from: z
    .string({ error: "هذا الحقل مطلوب" })
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "تاريخ غير صحيح"),
  duration_weeks: z.coerce.number().int().min(1).max(104).optional(),
  linkedin_url: optionalUrl,
  notes: z.string({ error: "هذا الحقل مطلوب" }).trim().max(2000).optional(),
  consent,
});

export const companySchema = z.object({
  company_name: z.string({ error: "هذا الحقل مطلوب" }).trim().min(2, "اكتب اسم الجهة").max(160),
  cr_number: z
    .string({ error: "هذا الحقل مطلوب" })
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => !v || /^\d{10}$/.test(v), "رقم السجل التجاري 10 أرقام"),
  sector: oneOf(sectors, "اختر القطاع"),
  company_size: oneOf(companySizes, "اختر حجم الجهة"),
  contact_name: z.string({ error: "هذا الحقل مطلوب" }).trim().min(3, "اكتب اسم المسؤول").max(120),
  job_title: z.string({ error: "هذا الحقل مطلوب" }).trim().max(120).optional(),
  email,
  phone,
  region: oneOf(regionNames, "اختر المنطقة"),
  city: z.string({ error: "هذا الحقل مطلوب" }).trim().max(80).optional(),
  seats: z.coerce.number({ message: "أدخل عدد الفرص" }).int().min(1, "فرصة واحدة على الأقل").max(10000),
  majors_needed: z.string({ error: "هذا الحقل مطلوب" }).trim().max(500).optional(),
  training_mode: oneOf(trainingModes, "اختر نمط التدريب"),
  website: optionalUrl,
  location: z.string({ error: "هذا الحقل مطلوب" }).trim().max(600).optional(),
  notes: z.string({ error: "هذا الحقل مطلوب" }).trim().max(2000).optional(),
  consent,
});

export type StudentInput = z.infer<typeof studentSchema>;
export type CompanyInput = z.infer<typeof companySchema>;

/** يحوّل FormData إلى كائن مع إسقاط الحقول الفارغة */
export function formToObject(fd: FormData) {
  const obj: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) {
    if (typeof v !== "string") continue;
    if (v.trim() === "") continue;
    obj[k] = k === "consent" ? v === "on" || v === "true" : v;
  }
  return obj;
}
