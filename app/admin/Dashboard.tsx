"use client";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { regionNames } from "@/lib/site";
import { Logo } from "@/components/Logo";
import { IconBuilding, IconStudent } from "@/components/Icons";

type Row = Record<string, unknown> & { id: string; status: string; created_at: string; region: string };
type Kind = "students" | "companies";

const statusLabels: Record<string, string> = { new: "جديد", reviewing: "قيد المراجعة", accepted: "مقبول", rejected: "مرفوض", archived: "مؤرشف" };
const statusColors: Record<string, string> = {
  new: "bg-sky-100 text-sky-700", reviewing: "bg-amber-100 text-amber-700", accepted: "bg-emerald-100 text-emerald-700",
  rejected: "bg-rose-100 text-rose-700", archived: "bg-slate-100 text-slate-600",
};
const roleLabels: Record<string, string> = { super_admin: "مدير عام", admin: "مدير", university: "جامعة", viewer: "مُطّلع" };

const columns: Record<Kind, { key: string; label: string }[]> = {
  students: [
    { key: "full_name", label: "الاسم" }, { key: "email", label: "البريد" }, { key: "phone", label: "الجوال" },
    { key: "gender", label: "الجنس" }, { key: "university", label: "الجامعة" }, { key: "major", label: "التخصص" },
    { key: "degree", label: "الدرجة" }, { key: "graduation_year", label: "سنة التخرج" }, { key: "training_type", label: "نوع التدريب" },
    { key: "region", label: "المنطقة" }, { key: "city", label: "المدينة" }, { key: "available_from", label: "متاح من" },
    { key: "duration_weeks", label: "المدة (أسابيع)" }, { key: "linkedin_url", label: "LinkedIn" }, { key: "notes", label: "ملاحظات" },
    { key: "status", label: "الحالة" }, { key: "created_at", label: "تاريخ التسجيل" },
  ],
  companies: [
    { key: "company_name", label: "الجهة" }, { key: "cr_number", label: "السجل التجاري" }, { key: "sector", label: "القطاع" },
    { key: "company_size", label: "الحجم" }, { key: "contact_name", label: "المسؤول" }, { key: "job_title", label: "المسمى" },
    { key: "email", label: "البريد" }, { key: "phone", label: "الجوال" }, { key: "region", label: "المنطقة" }, { key: "city", label: "المدينة" },
    { key: "seats", label: "عدد الفرص" }, { key: "training_mode", label: "النمط" }, { key: "majors_needed", label: "التخصصات" },
    { key: "website", label: "الموقع" }, { key: "latitude", label: "خط العرض" }, { key: "longitude", label: "خط الطول" }, { key: "notes", label: "ملاحظات" }, { key: "status", label: "الحالة" }, { key: "created_at", label: "تاريخ التسجيل" },
  ],
};
const tableCols: Record<Kind, string[]> = {
  students: ["full_name", "university", "major", "training_type", "region"],
  companies: ["company_name", "sector", "contact_name", "seats", "region"],
};

const fmtDate = (v: unknown) => (v ? new Date(String(v)).toLocaleDateString("ar-SA-u-ca-gregory", { year: "numeric", month: "short", day: "numeric" }) : "—");

function exportCsv(kind: Kind, rows: Row[]) {
  const cols = columns[kind];
  const esc = (v: unknown) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // حماية من حقن الصيغ في Excel
    return `"${s.replace(/"/g, '""')}"`;
  };
  const lines = [cols.map((c) => esc(c.label)).join(",")];
  for (const r of rows) lines.push(cols.map((c) => esc(c.key === "status" ? statusLabels[String(r.status)] : r[c.key])).join(","));
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${kind === "students" ? "طلبات-الطلاب" : "طلبات-الشركات"}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function Dashboard() {
  const sb = supabaseBrowser();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!session) { setRole(null); return; }
    sb.from("staff").select("role").eq("user_id", session.user.id).maybeSingle()
      .then(({ data }) => setRole(data?.role ?? "none"));
  }, [session, sb]);

  if (!ready) return <div className="grid min-h-screen place-items-center bg-mist text-slate-400">جارٍ التحميل...</div>;
  if (!session) return <Login />;
  if (role === null) return <div className="grid min-h-screen place-items-center bg-mist text-slate-400">جارٍ التحقق من الصلاحيات...</div>;
  if (role === "none") {
    return (
      <div className="grid min-h-screen place-items-center bg-mist px-5 text-center">
        <div className="rounded-3xl bg-white p-10 shadow ring-1 ring-slate-200">
          <h1 className="font-display text-2xl font-bold">لا تملك صلاحية الوصول</h1>
          <p className="mt-3 text-slate-500">حسابك ({session.user.email}) غير مضاف لفريق الإدارة.</p>
          <button onClick={() => sb.auth.signOut()} className="mt-6 rounded-xl bg-ink-900 px-6 py-3 text-white">تسجيل الخروج</button>
        </div>
      </div>
    );
  }
  return <Panel email={session.user.email ?? ""} role={role} />;
}

function Login() {
  const sb = supabaseBrowser();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr("");
    const fd = new FormData(e.currentTarget);
    const { error } = await sb.auth.signInWithPassword({ email: String(fd.get("email")), password: String(fd.get("password")) });
    if (error) setErr("بيانات الدخول غير صحيحة");
    setBusy(false);
  }
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-ink-900 px-5">
      <div className="grid-bg absolute inset-0" />
      <div className="orb -top-20 right-10 h-80 w-80 bg-brand-500/40" />
      <form onSubmit={submit} className="relative w-full max-w-md rounded-[2rem] bg-white p-8 shadow-2xl sm:p-10">
        <Logo />
        <h1 className="font-display mt-8 text-2xl font-bold">لوحة الإدارة</h1>
        <p className="mt-1 text-sm text-slate-500">دخول مخصص لفريق المنصة والجهات الشريكة</p>
        <label className="mt-8 block text-sm font-medium">البريد الإلكتروني</label>
        <input name="email" type="email" required dir="ltr" className="field mt-2" autoComplete="username" />
        <label className="mt-5 block text-sm font-medium">كلمة المرور</label>
        <input name="password" type="password" required dir="ltr" className="field mt-2" autoComplete="current-password" />
        {err && <p className="mt-4 text-sm text-rose-600">{err}</p>}
        <button disabled={busy} className="mt-8 w-full rounded-2xl bg-ink-900 py-3.5 font-bold text-white disabled:opacity-60">{busy ? "جارٍ الدخول..." : "دخول"}</button>
      </form>
    </div>
  );
}

function Panel({ email, role }: { email: string; role: string }) {
  const sb = supabaseBrowser();
  const canEdit = role === "admin" || role === "super_admin";
  const [kind, setKind] = useState<Kind>("students");
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState<Row | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await sb
      .from(kind === "students" ? "student_applications" : "company_applications")
      .select("*").order("created_at", { ascending: false }).limit(5000);
    setRows((data as Row[]) ?? []);
    setLoading(false);
  }, [kind, sb]);
  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) =>
      (!region || r.region === region) && (!status || r.status === status) &&
      (!s || Object.values(r).some((v) => v != null && String(v).toLowerCase().includes(s))));
  }, [rows, q, region, status]);

  const kpis = useMemo(() => {
    const week = Date.now() - 7 * 864e5;
    return [
      { label: "إجمالي الطلبات", value: rows.length },
      { label: "طلبات جديدة", value: rows.filter((r) => r.status === "new").length },
      { label: "آخر 7 أيام", value: rows.filter((r) => new Date(r.created_at).getTime() > week).length },
      { label: kind === "students" ? "مقبولون" : "إجمالي الفرص", value: kind === "students" ? rows.filter((r) => r.status === "accepted").length : rows.reduce((a, r) => a + Number(r.seats || 0), 0) },
    ];
  }, [rows, kind]);

  const byRegion = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(r.region, (m.get(r.region) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [rows]);

  async function changePassword() {
    const pw = window.prompt("أدخل كلمة المرور الجديدة (8 أحرف على الأقل)");
    if (!pw) return;
    if (pw.length < 8) return alert("كلمة المرور قصيرة");
    const { error } = await sb.auth.updateUser({ password: pw });
    alert(error ? "تعذر التغيير: " + error.message : "تم تغيير كلمة المرور بنجاح");
  }

  async function setRowStatus(id: string, s: string) {
    const table = kind === "students" ? "student_applications" : "company_applications";
    const { error } = await sb.from(table).update({ status: s }).eq("id", id);
    if (!error) {
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status: s } : r)));
      setOpen((o) => (o && o.id === id ? { ...o, status: s } : o));
    }
  }

  return (
    <div className="min-h-screen bg-mist">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 py-3">
          <Logo />
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-slate-500 sm:inline" dir="ltr">{email}</span>
            <span className="rounded-full bg-ink-900 px-3 py-1 text-xs text-brand-300">{roleLabels[role] ?? role}</span>
            <button onClick={changePassword} className="hidden text-slate-500 hover:text-ink-900 sm:inline">كلمة المرور</button>
            <button onClick={() => sb.auth.signOut()} className="text-slate-500 hover:text-rose-600">خروج</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex rounded-2xl bg-white p-1.5 ring-1 ring-slate-200">
            <button onClick={() => setKind("students")} className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold ${kind === "students" ? "bg-ink-900 text-white" : "text-slate-500"}`}><IconStudent className="h-4 w-4" /> الطلاب</button>
            {role !== "university" && (
              <button onClick={() => setKind("companies")} className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold ${kind === "companies" ? "bg-ink-900 text-white" : "text-slate-500"}`}><IconBuilding className="h-4 w-4" /> الشركات</button>
            )}
          </div>
          <div className="flex gap-3">
            <button onClick={load} className="rounded-xl bg-white px-4 py-2.5 text-sm ring-1 ring-slate-200 hover:bg-slate-50">تحديث</button>
            <button onClick={() => exportCsv(kind, filtered)} className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-600">تصدير Excel ({filtered.length})</button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
              <p className="text-sm text-slate-500">{k.label}</p>
              <p className="font-display mt-2 text-3xl font-bold">{k.value.toLocaleString("en-US")}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200 lg:col-span-2">
            <h3 className="font-bold">التوزيع حسب المنطقة</h3>
            <div className="mt-5 space-y-3">
              {byRegion.length === 0 && <p className="text-sm text-slate-400">لا توجد بيانات بعد</p>}
              {byRegion.map(([r, n]) => (
                <button key={r} onClick={() => setRegion(region === r ? "" : r)} className="group flex w-full items-center gap-4 text-sm">
                  <span className={`w-32 shrink-0 text-right ${region === r ? "font-bold text-brand-600" : "text-slate-600"}`}>{r}</span>
                  <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <span className="block h-full rounded-full bg-gradient-to-l from-brand-400 to-brand-600 transition-all" style={{ width: `${(n / byRegion[0][1]) * 100}%` }} />
                  </span>
                  <span className="w-10 text-left font-bold tabular-nums">{n}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-ink-900 p-6 text-white">
            <h3 className="font-bold">حالة الطلبات</h3>
            <div className="mt-5 space-y-3">
              {Object.entries(statusLabels).map(([k, v]) => {
                const n = rows.filter((r) => r.status === k).length;
                return (
                  <button key={k} onClick={() => setStatus(status === k ? "" : k)} className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm transition ${status === k ? "bg-brand-400 text-ink-950" : "bg-white/5 hover:bg-white/10"}`}>
                    <span>{v}</span><span className="font-bold tabular-nums">{n}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث بالاسم، البريد، التخصص..." className="field" />
          <select value={region} onChange={(e) => setRegion(e.target.value)} className="field">
            <option value="">كل المناطق</option>
            {regionNames.map((r) => <option key={r}>{r}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="field">
            <option value="">كل الحالات</option>
            {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-200">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {tableCols[kind].map((c) => <th key={c} className="px-4 py-3 text-right font-medium">{columns[kind].find((x) => x.key === c)?.label}</th>)}
                <th className="px-4 py-3 text-right font-medium">الحالة</th>
                <th className="px-4 py-3 text-right font-medium">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="p-10 text-center text-slate-400">جارٍ التحميل...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="p-10 text-center text-slate-400">لا توجد طلبات مطابقة</td></tr>
              ) : filtered.map((r) => (
                <tr key={r.id} onClick={() => setOpen(r)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50">
                  {tableCols[kind].map((c, i) => <td key={c} className={`px-4 py-3 ${i === 0 ? "font-semibold text-ink-900" : "text-slate-600"}`}>{String(r[c] ?? "—")}</td>)}
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusColors[r.status]}`}>{statusLabels[r.status]}</span></td>
                  <td className="px-4 py-3 text-slate-500">{fmtDate(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-start bg-ink-950/40 backdrop-blur-sm" onClick={() => setOpen(null)}>
          <aside onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-lg overflow-y-auto bg-white p-8 shadow-2xl">
            <div className="flex items-start justify-between">
              <h2 className="font-display text-2xl font-bold">{String(open.full_name ?? open.company_name)}</h2>
              <button onClick={() => setOpen(null)} className="text-2xl text-slate-400" aria-label="إغلاق">×</button>
            </div>
            {canEdit && (
              <div className="mt-6 flex flex-wrap gap-2">
                {Object.entries(statusLabels).map(([k, v]) => (
                  <button key={k} onClick={() => setRowStatus(open.id, k)} className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 ${open.status === k ? statusColors[k] + " ring-transparent" : "ring-slate-200 text-slate-500"}`}>{v}</button>
                ))}
              </div>
            )}
            <dl className="mt-8 divide-y divide-slate-100">
              {columns[kind].filter((c) => c.key !== "status").map((c) => (
                <div key={c.key} className="grid grid-cols-3 gap-4 py-3 text-sm">
                  <dt className="text-slate-400">{c.label}</dt>
                  <dd className="col-span-2 break-words font-medium text-ink-900">{c.key === "created_at" ? fmtDate(open[c.key]) : String(open[c.key] ?? "—")}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      )}
    </div>
  );
}
