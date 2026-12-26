"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, CalendarDays, CheckCircle2, Clock3, GraduationCap } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { useToast } from "@/components/providers/toast-provider";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton } from "@/components/ui";
import { apiFetch } from "@/lib/api";

type Schedule = { id: string; dayOfWeek: number; startTime: string; endTime: string; room: string | null };
type PortalData = {
  id: string; code: string; name: string; school: string | null; grade: string | null;
  organization: { name: string; phone: string | null; email: string | null } | null;
  enrollments: Array<{
    id: string; code: string;
    class: { id: string; code: string; name: string; status: string; course: { name: string; subject: string; grade: string | null }; subject: { name: string } | null; tutor: { name: string } | null; schedules: Schedule[] };
  }>;
  attendances: Array<{ id: string; date: string; status: string; notes: string | null; class: { name: string } }>;
};

const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const shortDate = (value: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(value));
const attendanceLabels: Record<string, { label: string; variant: "success" | "warning" | "danger" | "info" | "default" }> = {
  PRESENT: { label: "Hadir", variant: "success" }, LATE: { label: "Terlambat", variant: "warning" },
  EXCUSED: { label: "Izin", variant: "info" }, SICK: { label: "Sakit", variant: "info" }, ABSENT: { label: "Alpa", variant: "danger" },
};

export default function StudentPortalPage() {
  const { toast } = useToast();
  const [data, setData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void apiFetch<{ data: PortalData }>("/student-portal")
      .then((response) => setData(response.data))
      .catch((error) => toast({ type: "error", title: "Portal siswa gagal dimuat", description: error instanceof Error ? error.message : undefined }))
      .finally(() => setLoading(false));
  }, [toast]);

  const stats = useMemo(() => {
    const attendances = data?.attendances ?? [];
    return { classes: data?.enrollments.length ?? 0, present: attendances.filter((item) => item.status === "PRESENT" || item.status === "LATE").length };
  }, [data]);

  if (loading) return <div className="space-y-5"><Skeleton className="h-20 w-full" /><div className="grid gap-4 sm:grid-cols-2">{[0, 1].map((item) => <Skeleton key={item} className="h-28" />)}</div><Skeleton className="h-64 w-full" /></div>;
  if (!data) return <Card><CardContent className="p-8 text-center"><GraduationCap className="mx-auto mb-3 h-8 w-8 text-indigo-500" /><p className="font-semibold">Profil siswa belum tersedia</p><p className="mt-1 text-sm text-slate-500">Minta admin bimbel menghubungkan akun ini ke data siswa.</p></CardContent></Card>;

  const classes = data.enrollments;
  const schedules = classes.flatMap((enrollment) => enrollment.class.schedules.map((schedule) => ({ ...schedule, className: enrollment.class.name, subjectName: enrollment.class.subject?.name ?? enrollment.class.course.subject }))).sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime));

  return <div className="space-y-6">
    <PageHeader title={`Halo, ${data.name.split(" ")[0]} 👋`} description={`${data.organization?.name ?? "Portal belajar"}${data.grade ? ` · ${data.grade}` : ""}${data.school ? ` · ${data.school}` : ""}`} />

    <div className="grid gap-4 sm:grid-cols-2">
      <Card><CardContent className="flex items-center gap-4 p-5"><div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950"><BookOpen className="h-5 w-5" /></div><div><p className="text-xs text-slate-500">Kelas aktif</p><p className="text-2xl font-bold">{stats.classes}</p></div></CardContent></Card>
      <Card><CardContent className="flex items-center gap-4 p-5"><div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-950"><CheckCircle2 className="h-5 w-5" /></div><div><p className="text-xs text-slate-500">Hadir / terlambat (12 sesi terakhir)</p><p className="text-2xl font-bold">{stats.present}</p></div></CardContent></Card>
    </div>

    <div className="grid gap-5 xl:grid-cols-2">
      <Card><CardHeader><CardTitle>Kelas saya</CardTitle><CardDescription>Program dan tutor yang sedang kamu ikuti.</CardDescription></CardHeader><CardContent className="space-y-3">
        {classes.length === 0 && <p className="text-sm text-slate-500">Kamu belum terdaftar di kelas aktif.</p>}
        {classes.map((enrollment) => <div key={enrollment.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-semibold">{enrollment.class.name}</p><p className="text-sm text-slate-500">{enrollment.class.subject?.name ?? enrollment.class.course.subject} · {enrollment.class.course.grade ?? "Program belajar"}</p></div><Badge variant="success">Aktif</Badge></div><p className="mt-3 text-xs text-slate-500">Tutor: <span className="font-medium text-slate-700 dark:text-slate-300">{enrollment.class.tutor?.name ?? "Belum ditentukan"}</span></p></div>)}
      </CardContent></Card>

      <Card><CardHeader><CardTitle>Jadwal belajar</CardTitle><CardDescription>Jadwal rutin untuk kelas aktifmu.</CardDescription></CardHeader><CardContent className="space-y-3">
        {schedules.length === 0 && <p className="text-sm text-slate-500">Jadwal belum tersedia.</p>}
        {schedules.map((schedule) => <div key={schedule.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"><div className="rounded-lg bg-white p-2 text-indigo-600 shadow-xs dark:bg-slate-900"><CalendarDays className="h-4 w-4" /></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{days[schedule.dayOfWeek]} · {schedule.startTime}–{schedule.endTime}</p><p className="truncate text-xs text-slate-500">{schedule.className} · {schedule.subjectName}{schedule.room ? ` · ${schedule.room}` : ""}</p></div></div>)}
      </CardContent></Card>

      <Card><CardHeader><CardTitle>Riwayat absensi</CardTitle><CardDescription>Catatan kehadiran terbaru.</CardDescription></CardHeader><CardContent className="space-y-3">
        {data.attendances.length === 0 && <p className="text-sm text-slate-500">Belum ada absensi tercatat.</p>}
        {data.attendances.map((attendance) => { const status = attendanceLabels[attendance.status] ?? { label: attendance.status, variant: "default" as const }; return <div key={attendance.id} className="flex items-center gap-3 border-b border-slate-100 pb-3 last:border-0 dark:border-slate-800"><Clock3 className="h-4 w-4 shrink-0 text-slate-400" /><div className="min-w-0 flex-1"><p className="text-sm font-medium">{attendance.class.name}</p><p className="text-xs text-slate-500">{shortDate(attendance.date)}{attendance.notes ? ` · ${attendance.notes}` : ""}</p></div><Badge variant={status.variant}>{status.label}</Badge></div>; })}
      </CardContent></Card>

    </div>
  </div>;
}
