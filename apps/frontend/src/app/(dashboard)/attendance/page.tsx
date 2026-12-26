"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ClipboardCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { useToast } from "@/components/providers/toast-provider";
import { Button, Card, CardContent, DataTable, DatePicker, Input, Select, type ColumnDef } from "@/components/ui";
import { apiFetch } from "@/lib/api";

type AttendanceStatus = "PRESENT" | "LATE" | "EXCUSED" | "SICK" | "ABSENT";
type ClassOption = { id: string; code: string; name: string; course: { name: string } };
type AttendanceRow = { id: string; code: string; name: string; grade: string | null; status: AttendanceStatus | null; notes: string };
type AttendanceResponse = { class: { id: string; name: string; course: { name: string } }; date: string; data: AttendanceRow[] };

const statusOptions = [
  { value: "PRESENT", label: "Hadir" },
  { value: "LATE", label: "Terlambat" },
  { value: "EXCUSED", label: "Izin" },
  { value: "SICK", label: "Sakit" },
  { value: "ABSENT", label: "Alpa" },
];

function todayLocal() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function AttendancePage() {
  const { toast } = useToast();
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(todayLocal);
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void apiFetch<{ data: ClassOption[] }>("/bimbel/attendance/classes")
      .then((result) => {
        setClasses(result.data);
        if (result.data.length) setClassId(result.data[0].id);
      })
      .catch((error) => toast({ type: "error", title: "Gagal memuat kelas", description: error instanceof Error ? error.message : undefined }))
      .finally(() => setLoadingClasses(false));
  }, [toast]);

  const fetchRoster = useCallback(async () => {
    if (!classId || !date) { setRows([]); return; }
    setLoading(true);
    try {
      const params = new URLSearchParams({ classId, date });
      const result = await apiFetch<AttendanceResponse>(`/bimbel/attendance?${params}`);
      setRows(result.data);
    } catch (error) {
      toast({ type: "error", title: "Gagal memuat daftar siswa", description: error instanceof Error ? error.message : undefined });
      setRows([]);
    } finally { setLoading(false); }
  }, [classId, date, toast]);

  useEffect(() => { void fetchRoster(); }, [fetchRoster]);

  const markedCount = rows.filter((row) => row.status !== null).length;
  const columns: ColumnDef<AttendanceRow>[] = [
    { key: "student", header: "Siswa", width: 240, render: (row) => <div><p className="font-medium text-slate-900 dark:text-slate-100">{row.name}</p><p className="text-xs text-slate-500">{row.code}{row.grade ? ` · ${row.grade}` : ""}</p></div> },
    { key: "status", header: "Kehadiran", width: 190, render: (row) => <Select aria-label={`Absensi ${row.name}`} value={row.status ?? ""} onChange={(event) => setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: (event.target.value || null) as AttendanceStatus | null } : item))} options={statusOptions} placeholder="Pilih status" /> },
    { key: "notes", header: "Catatan", width: 260, render: (row) => <Input aria-label={`Catatan absensi ${row.name}`} placeholder="Opsional" value={row.notes} onChange={(event) => setRows((current) => current.map((item) => item.id === row.id ? { ...item, notes: event.target.value } : item))} /> },
  ];

  const summary = useMemo(() => statusOptions.map((status) => ({ ...status, count: rows.filter((row) => row.status === status.value).length })), [rows]);

  const save = async () => {
    const records = rows.filter((row) => row.status !== null).map(({ id: studentId, status, notes }) => ({ studentId, status, notes }));
    if (!records.length) {
      toast({ type: "info", title: "Pilih status kehadiran siswa terlebih dahulu." });
      return;
    }
    setSaving(true);
    try {
      const result = await apiFetch<{ count: number }>("/bimbel/attendance", { method: "PUT", body: { classId, date, records } });
      toast({ type: "success", title: `${result.count} absensi berhasil disimpan.` });
      await fetchRoster();
    } catch (error) {
      toast({ type: "error", title: "Gagal menyimpan absensi", description: error instanceof Error ? error.message : undefined });
    } finally { setSaving(false); }
  };

  const selectedClass = classes.find((item) => item.id === classId);
  return <>
    <PageHeader title="Absensi Siswa" description="Catat kehadiran siswa berdasarkan kelas dan tanggal sesi." actions={<Button onClick={save} loading={saving} disabled={!classId || !rows.length}><Check className="mr-2 h-4 w-4" />Simpan Absensi</Button>} />
    <Card className="mb-5"><CardContent className="grid gap-4 pt-5 sm:grid-cols-2">
      <Select label="Kelas" value={classId} onChange={(event) => setClassId(event.target.value)} options={classes.map((item) => ({ value: item.id, label: `${item.code} · ${item.name} — ${item.course.name}` }))} placeholder={loadingClasses ? "Memuat kelas..." : "Pilih kelas"} disabled={loadingClasses || classes.length === 0} />
      <DatePicker label="Tanggal sesi" value={date} onChange={setDate} />
    </CardContent></Card>
    {selectedClass && <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-slate-600 dark:text-slate-300"><span className="font-semibold text-slate-900 dark:text-slate-100">{selectedClass.name}</span> · {selectedClass.course.name} · {markedCount} dari {rows.length} siswa ditandai</p>
      <div className="flex flex-wrap gap-2">{summary.map((item) => <span key={item.value} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">{item.label}: {item.count}</span>)}</div>
    </div>}
    <DataTable data={rows} columns={columns} loading={loading || loadingClasses} emptyTitle={classId ? "Belum ada siswa terdaftar aktif" : "Pilih kelas terlebih dahulu"} emptyDescription="Daftar siswa muncul setelah kelas memiliki pendaftaran aktif." />
    {rows.length > 0 && <div className="mt-4 flex justify-end"><Button onClick={save} loading={saving}><ClipboardCheck className="mr-2 h-4 w-4" />Simpan Absensi</Button></div>}
  </>;
}
