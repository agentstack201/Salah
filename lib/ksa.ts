// بيانات المناطق الإدارية الـ 13 ومدنها الرئيسية (خط الطول، خط العرض)
// ترتيب المناطق مطابق لملف الحدود public/geo/sau.json (Natural Earth)
export type City = { name: string; lon: number; lat: number; capital?: boolean };
export type RegionInfo = { name: string; capital: string; cities: City[] };

export const KSA_REGIONS: RegionInfo[] = [
  { name: "الرياض", capital: "الرياض", cities: [
    { name: "الرياض", lon: 46.7219, lat: 24.6877, capital: true }, { name: "الخرج", lon: 47.3347, lat: 24.1556 }, { name: "الدوادمي", lon: 44.3925, lat: 24.5077 }, { name: "وادي الدواسر", lon: 45.0, lat: 20.4667 } ] },
  { name: "مكة المكرمة", capital: "مكة المكرمة", cities: [
    { name: "مكة المكرمة", lon: 39.8262, lat: 21.4225, capital: true }, { name: "جدة", lon: 39.1925, lat: 21.4858 }, { name: "الطائف", lon: 40.4158, lat: 21.2703 }, { name: "رابغ", lon: 39.0349, lat: 22.7986 } ] },
  { name: "المدينة المنورة", capital: "المدينة المنورة", cities: [
    { name: "المدينة المنورة", lon: 39.6142, lat: 24.4686, capital: true }, { name: "ينبع", lon: 38.0618, lat: 24.0895 }, { name: "العلا", lon: 37.9213, lat: 26.6085 } ] },
  { name: "المنطقة الشرقية", capital: "الدمام", cities: [
    { name: "الدمام", lon: 50.1033, lat: 26.4207, capital: true }, { name: "الخبر", lon: 50.2083, lat: 26.2794 }, { name: "الظهران", lon: 50.115, lat: 26.2886 }, { name: "الأحساء", lon: 49.586, lat: 25.3833 }, { name: "الجبيل", lon: 49.6583, lat: 27.0046 }, { name: "حفر الباطن", lon: 45.9706, lat: 28.4342 } ] },
  { name: "القصيم", capital: "بريدة", cities: [
    { name: "بريدة", lon: 43.975, lat: 26.326, capital: true }, { name: "عنيزة", lon: 43.993, lat: 26.084 }, { name: "الرس", lon: 43.4987, lat: 25.8694 } ] },
  { name: "عسير", capital: "أبها", cities: [
    { name: "أبها", lon: 42.5053, lat: 18.2164, capital: true }, { name: "خميس مشيط", lon: 42.729, lat: 18.306 }, { name: "بيشة", lon: 42.6052, lat: 19.9876 } ] },
  { name: "تبوك", capital: "تبوك", cities: [
    { name: "تبوك", lon: 36.5662, lat: 28.3835, capital: true }, { name: "ضباء", lon: 35.6926, lat: 27.3513 }, { name: "الوجه", lon: 36.4519, lat: 26.2367 } ] },
  { name: "حائل", capital: "حائل", cities: [
    { name: "حائل", lon: 41.6907, lat: 27.5114, capital: true }, { name: "بقعاء", lon: 42.1665, lat: 27.8895 } ] },
  { name: "الحدود الشمالية", capital: "عرعر", cities: [
    { name: "عرعر", lon: 41.0381, lat: 30.9753, capital: true }, { name: "رفحاء", lon: 43.4936, lat: 29.6262 }, { name: "طريف", lon: 38.6637, lat: 31.6725 } ] },
  { name: "جازان", capital: "جازان", cities: [
    { name: "جازان", lon: 42.5511, lat: 16.8892, capital: true }, { name: "صبيا", lon: 42.6253, lat: 17.1495 }, { name: "أبو عريش", lon: 42.8325, lat: 16.9689 } ] },
  { name: "نجران", capital: "نجران", cities: [
    { name: "نجران", lon: 44.1277, lat: 17.5656, capital: true }, { name: "شرورة", lon: 47.1167, lat: 17.4833 } ] },
  { name: "الباحة", capital: "الباحة", cities: [
    { name: "الباحة", lon: 41.4677, lat: 20.0129, capital: true }, { name: "بلجرشي", lon: 41.5583, lat: 19.8591 } ] },
  { name: "الجوف", capital: "سكاكا", cities: [
    { name: "سكاكا", lon: 40.2064, lat: 29.9697, capital: true }, { name: "القريات", lon: 37.3426, lat: 31.3318 }, { name: "دومة الجندل", lon: 39.8667, lat: 29.8167 } ] },
];

export type TrainingCenter = {
  id: string; company_name: string; sector: string; region: string; city: string | null;
  seats: number; training_mode: string; latitude: number; longitude: number;
};
