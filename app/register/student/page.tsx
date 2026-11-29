import type { Metadata } from "next";
import { RegisterForm } from "@/components/RegisterForm";
import { RegisterShell } from "@/components/RegisterShell";

export const metadata: Metadata = { title: "تسجيل الطلاب" };

export default function Page() {
  return (
    <RegisterShell tone="student" eyebrow="بوابة الطلاب والخريجين" title="ابدأ رحلتك التدريبية"
      intro="عبّئ النموذج التالي وسنعمل على ربطك بفرص التدريب الأنسب لتخصصك ومنطقتك."
      perks={["التسجيل مجاني بالكامل", "فرص في 13 منطقة", "تدريب تعاوني وصيفي وميداني"]}>
      <RegisterForm kind="student" />
    </RegisterShell>
  );
}
