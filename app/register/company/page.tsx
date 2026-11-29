import type { Metadata } from "next";
import { RegisterForm } from "@/components/RegisterForm";
import { RegisterShell } from "@/components/RegisterShell";

export const metadata: Metadata = { title: "تسجيل الشركات" };

export default function Page() {
  return (
    <RegisterShell tone="company" eyebrow="بوابة الشركات والجهات" title="انضم إلى شركاء النجاح"
      intro="اطرح فرصك التدريبية وتواصل مع آلاف الطلاب المؤهلين من مختلف الجامعات والتخصصات."
      perks={["وصول لكفاءات وطنية", "دعم متطلبات التوطين", "متابعة من فريق الشراكات"]}>
      <RegisterForm kind="company" />
    </RegisterShell>
  );
}
