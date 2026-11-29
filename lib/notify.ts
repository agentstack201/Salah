import "server-only";

const labels: Record<string, string> = {
  full_name: "الاسم", company_name: "الجهة", contact_name: "المسؤول", email: "البريد",
  phone: "الجوال", university: "الجامعة", major: "التخصص", degree: "الدرجة",
  region: "المنطقة", city: "المدينة", training_type: "نوع التدريب", seats: "عدد الفرص",
  sector: "القطاع", company_size: "الحجم", training_mode: "النمط", majors_needed: "التخصصات المطلوبة",
  notes: "ملاحظات",
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** يرسل إشعاراً للبريد الرسمي عبر Resend إن كان المفتاح مضبوطاً — لا يُفشل الطلب إن تعذر الإرسال */
export async function notifyNewApplication(kind: "student" | "company", data: Record<string, unknown>) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL_TO;
  if (!key || !to) return;
  const title = kind === "student" ? "طلب تدريب جديد من طالب" : "طلب شراكة جديد من جهة";
  const rows = Object.entries(labels)
    .filter(([k]) => data[k] !== undefined && data[k] !== "")
    .map(([k, l]) => `<tr><td style="padding:6px 12px;color:#64748b">${l}</td><td style="padding:6px 12px;font-weight:600">${esc(String(data[k]))}</td></tr>`)
    .join("");
  const html = `<div dir="rtl" style="font-family:Tahoma,Arial;background:#f8fafc;padding:24px">
    <div style="max-width:560px;margin:auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0">
      <div style="background:linear-gradient(135deg,#0b1f3a,#0f766e);color:#fff;padding:20px 24px;font-size:18px;font-weight:700">${title}</div>
      <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table>
      <div style="padding:16px 24px;color:#94a3b8;font-size:12px">تفاصيل الطلب كاملة متاحة في لوحة الإدارة.</div>
    </div></div>`;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.NOTIFY_EMAIL_FROM || "Tadreebna <onboarding@resend.dev>",
        to: to.split(",").map((s) => s.trim()),
        reply_to: typeof data.email === "string" ? data.email : undefined,
        subject: `${title} — ${String(data.full_name ?? data.company_name ?? "")}`,
        html,
      }),
    });
  } catch (e) {
    console.error("notify failed", e);
  }
}
