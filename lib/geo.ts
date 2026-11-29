/** يستخرج الإحداثيات من رابط خرائط Google أو من نص "خط العرض, خط الطول" — ويتحقق أنها داخل المملكة */
export function parseLocation(input: string): { latitude: number; longitude: number } | null {
  const s = decodeURIComponent(input.trim());
  const patterns = [
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/, // ...!3d24.71!4d46.67
    /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/, // /@24.71,46.67,15z
    /[?&](?:q|ll|query|center|destination)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /^\s*(-?\d{1,2}(?:\.\d+)?)\s*[,،]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/, // 24.7136, 46.6753
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (m) {
      const latitude = Number(m[1]), longitude = Number(m[2]);
      if (latitude >= 16 && latitude <= 33 && longitude >= 34 && longitude <= 56) return { latitude, longitude };
      return null;
    }
  }
  return null;
}
