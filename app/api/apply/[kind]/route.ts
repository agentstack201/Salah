import { NextResponse } from "next/server";
import { companySchema, studentSchema } from "@/lib/forms";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { notifyNewApplication } from "@/lib/notify";
import { parseLocation } from "@/lib/geo";

export const runtime = "nodejs";

// حد بسيط لعدد الطلبات لكل IP (لكل نسخة خادم)
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 8;
}

export async function POST(req: Request, ctx: { params: Promise<{ kind: string }> }) {
  const { kind } = await ctx.params;
  if (kind !== "student" && kind !== "company") {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) {
    return NextResponse.json({ error: "عدد كبير من المحاولات، حاول لاحقاً" }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }
  // مصيدة البوتات
  if (body.company_website_hp) return NextResponse.json({ ok: true });
  delete body.company_website_hp;

  const schema = kind === "student" ? studentSchema : companySchema;
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return NextResponse.json({ error: "تحقق من الحقول المطلوبة", fields }, { status: 422 });
  }

  const row: Record<string, unknown> = { ...parsed.data };
  if (kind === "company") {
    const loc = row.location as string | undefined;
    delete row.location;
    if (loc) {
      const geo = parseLocation(loc);
      if (!geo) {
        return NextResponse.json({ error: "تحقق من الحقول المطلوبة", fields: { location: "تعذّر قراءة الموقع — الصق رابط خرائط Google كاملاً أو إحداثيات داخل المملكة مثل 24.7136, 46.6753" } }, { status: 422 });
      }
      Object.assign(row, geo);
    }
  }

  const table = kind === "student" ? "student_applications" : "company_applications";
  const { error } = await supabaseAdmin().from(table).insert(row);
  if (error) {
    console.error(error);
    return NextResponse.json({ error: "تعذر حفظ الطلب، حاول مرة أخرى" }, { status: 500 });
  }
  await notifyNewApplication(kind, parsed.data as Record<string, unknown>);
  return NextResponse.json({ ok: true });
}
