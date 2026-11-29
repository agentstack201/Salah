import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** مراكز التدريب المعتمدة فقط (حالة «مقبول») والتي أدخلت الجهة موقعها الفعلي */
export async function GET() {
  const { data, error } = await supabaseAdmin()
    .from("company_applications")
    .select("id, company_name, sector, region, city, seats, training_mode, latitude, longitude")
    .eq("status", "accepted")
    .not("latitude", "is", null)
    .not("longitude", "is", null)
    .limit(1000);
  if (error) return NextResponse.json({ centers: [] }, { status: 200 });
  return NextResponse.json(
    { centers: data },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
