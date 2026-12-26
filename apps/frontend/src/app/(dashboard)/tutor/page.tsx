"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, CalendarDays, GraduationCap, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { useToast } from "@/components/providers/toast-provider";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton } from "@/components/ui";
import { apiFetch } from "@/lib/api";

type TutorPortalData = {
  id: string; code: string; name: string; expertise: string | null;
  organization: { name: string } | null;
  classes: Array<{
    id: string; code: string; name: string; status: string;
    course: { name: string; subject: string; grade: string | null };
    subject: { name: string } | null;
    schedules: Array<{ id: string; dayOfWeek: number; startTime: string; endTime: string; room: string | null }>;
    enrollments: Array<{ id: string; student: { id: string; code: string; name: string; grade: string | null; school: string | null } }>;
  }>;
};

const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export default function TutorPortalPage() {
  const { toast } = useToast();
  const [data, setData] = useState<TutorPortalData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiFetch<{ data: TutorPortalData }>("/tutor-portal")
      .then((response) => setData(response.data))
      .catch((error) => toast({ type: "error", title: "Portal tutor gagal dimuat", description: error instanceof Error ? error.message : undefined }))
      .finally(() => setLoading(false));
  }, [toast]);

  const studentCount = useMemo(() => data?.classes.reduce((total, item) => total + item.enrollments.length, 0) ?? 0, [data]);
  if (loading) return <div className="space-y-5"><Skeleton className="h-20 w-full" /><div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-28" /><Skeleton className="h-28" /></div><Skeleton className="h-64 w-full" /></div>;
  if (!data) return <Card><CardContent className="p-8 text-center"><GraduationCap className="mx-auto mb-3 h-8 w-8 text-indigo-500" /><p className="font-semibold">Profil tutor belum tersedia</p><p className="mt-1 text-sm text-slate-500">Minta admin menghubungkan akun ini ke profil tutor.</p></CardContent></Card>;

  return <div className="space-y-6">
    <PageHeader title={`Halo, ${data.name.split(" ")[0]} 👋`} description={`${data.organization?.name ?? "Area tutor"}${data.expertise ? ` · ${data.expertise}` : ""}`} />
    <div className="grid gap-4 sm:grid-cols-2">
      <Card><CardContent className="flex items-center gap-4 p-5"><div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950"><BookOpen className="h-5 w-5" /></div><div><p className="text-xs text-slate-500">Kelas yang diajar</p><p className="text-2xl font-bold">{data.classes.length}</p></div></CardContent></Card>
      <Card><CardContent className="flex items-center gap-4 p-5"><div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-950"><Users className="h-5 w-5" /></div><div><p className="text-xs text-slate-500">Siswa aktif</p><p className="text-2xl font-bold">{studentCount}</p></div></CardContent></Card>
    </div>

    <div className="space-y-5">
      {data.classes.length === 0 && <Card><CardContent className="p-8 text-center text-sm text-slate-500">Belum ada kelas yang ditugaskan.</CardContent></Card>}
      {data.classes.map((learningClass) => <Card key={learningClass.id}>
        <CardHeader><div className="flex flex-wrap items-start justify-between gap-2"><div><CardTitle>{learningClass.name}</CardTitle><CardDescription>{learningClass.code} · {learningClass.subject?.name ?? learningClass.course.subject} · {learningClass.course.grade ?? learningClass.course.name}</CardDescription></div><Badge variant={learningClass.status === "ACTIVE" ? "success" : "default"}>{learningClass.status === "ACTIVE" ? "Berjalan" : learningClass.status}</Badge></div></CardHeader>
        <CardContent className="grid gap-5 lg:grid-cols-2">
          <section><h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><CalendarDays className="h-4 w-4 text-indigo-500" />Jadwal mengajar</h3><div className="space-y-2">{learningClass.schedules.length === 0 && <p className="text-sm text-slate-500">Jadwal belum diatur.</p>}{learningClass.schedules.map((schedule) => <div key={schedule.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60"><span className="font-medium">{days[schedule.dayOfWeek]}</span> · {schedule.startTime}–{schedule.endTime}{schedule.room ? <span className="text-slate-500"> · {schedule.room}</span> : null}</div>)}</div></section>
          <section><h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4 text-emerald-500" />Siswa ({learningClass.enrollments.length})</h3><div className="space-y-2">{learningClass.enrollments.length === 0 && <p className="text-sm text-slate-500">Belum ada siswa aktif.</p>}{learningClass.enrollments.map(({ id, student }) => <div key={id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2 dark:border-slate-800"><div><p className="text-sm font-medium">{student.name}</p><p className="text-xs text-slate-500">{student.code}{student.grade ? ` · ${student.grade}` : ""}{student.school ? ` · ${student.school}` : ""}</p></div><Badge variant="success">Aktif</Badge></div>)}</div></section>
        </CardContent>
      </Card>)}
    </div>
  </div>;
}
