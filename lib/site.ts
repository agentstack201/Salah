// كل ما يخص هوية المنصة في مكان واحد — غيّر الاسم أو الدومين من هنا فقط
export const site = {
  nameAr: "تدريبنا",
  nameEn: "Tadreebna",
  domain: "tadreebna.com",
  email: "info@tadreebna.com",
  tagline: "جسرٌ يربط طموح الطلاب بفرص الشركات",
  description:
    "منصة سعودية تربط الشركات بالطلاب والخريجين لتوفير فرص التدريب التعاوني والصيفي والميداني في جميع مناطق المملكة العربية السعودية.",
  socials: {
    x: "https://x.com/tadreebna",
    linkedin: "https://www.linkedin.com/company/tadreebna",
    instagram: "https://www.instagram.com/tadreebna",
    tiktok: "https://www.tiktok.com/@tadreebna",
    whatsapp: "https://wa.me/966500000000",
  },
};

export const stats = [
  { value: 5000, prefix: "+", label: "متدرب ومتدربة", hint: "استفادوا من فرص المنصة" },
  { value: 18, prefix: "", label: "شركة شريكة", hint: "في قطاعات متنوعة" },
  { value: 13, prefix: "", label: "منطقة إدارية", hint: "تغطية شاملة للمملكة" },
  { value: 92, prefix: "", suffix: "%", label: "نسبة رضا", hint: "من الشركات والمتدربين" },
];

// المناطق الإدارية الـ 13 (إحداثيات مقر الإمارة: خط الطول، خط العرض)
export const regions = [
  { name: "الرياض", city: "الرياض", lon: 46.72, lat: 24.69 },
  { name: "مكة المكرمة", city: "جدة", lon: 39.17, lat: 21.54 },
  { name: "المدينة المنورة", city: "المدينة المنورة", lon: 39.61, lat: 24.47 },
  { name: "المنطقة الشرقية", city: "الدمام", lon: 50.1, lat: 26.43 },
  { name: "القصيم", city: "بريدة", lon: 43.97, lat: 26.33 },
  { name: "عسير", city: "أبها", lon: 42.5, lat: 18.22 },
  { name: "تبوك", city: "تبوك", lon: 36.57, lat: 28.38 },
  { name: "حائل", city: "حائل", lon: 41.69, lat: 27.52 },
  { name: "الحدود الشمالية", city: "عرعر", lon: 41.04, lat: 30.98 },
  { name: "جازان", city: "جازان", lon: 42.55, lat: 16.89 },
  { name: "نجران", city: "نجران", lon: 44.13, lat: 17.49 },
  { name: "الباحة", city: "الباحة", lon: 41.47, lat: 20.01 },
  { name: "الجوف", city: "سكاكا", lon: 40.21, lat: 29.97 },
];

export const regionNames = regions.map((r) => r.name);
