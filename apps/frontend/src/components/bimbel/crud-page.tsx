"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button, ConfirmDialog, DataTable, Input, Modal, Select, type ColumnDef } from "@/components/ui";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { apiFetch } from "@/lib/api";

type Field = { key: string; label: string; type?: "text" | "number" | "date" | "time" | "select"; required?: boolean; defaultValue?: string; options?: { value: string; label: string }[]; relation?: string };
type Row = Record<string, unknown> & { id: string; createdAt: string };
type Props = { module: "students" | "tutors" | "courses" | "classes" | "enrollments" | "schedules"; title: string; description: string; fields: Field[]; columns: { key: string; label: string }[] };

export function BimbelCrudPage({ module, title, description, fields, columns }: Props) {
  const { can } = useAuth();
  const { toast } = useToast();
  const base = `/bimbel/${module}`;
  const [rows, setRows] = useState<Row[]>([]);
  const [lookup, setLookup] = useState<Record<string, { value: string; label: string }[]>>({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [target, setTarget] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const empty = useMemo(() => Object.fromEntries(fields.map((f) => [f.key, f.defaultValue ?? (f.type === "select" ? (f.options?.[0]?.value ?? "") : "")])), [fields]);
  const [form, setForm] = useState<Record<string, unknown>>(empty);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: "1", pageSize: "100" });
      if (search.trim()) params.set("search", search.trim());
      const result = await apiFetch<{ data: Row[] }>(`${base}?${params}`);
      setRows(result.data);
    } catch (error) {
      toast({ type: "error", title: `Gagal memuat ${title.toLowerCase()}`, description: error instanceof Error ? error.message : undefined });
    } finally { setLoading(false); }
  }, [base, search, title, toast]);

  useEffect(() => { void fetchRows(); }, [fetchRows]);
  useEffect(() => {
    const relations = [...new Set(fields.map((field) => field.relation).filter((value): value is string => Boolean(value)))];
    void Promise.all(relations.map(async (relation) => {
      try {
        const result = await apiFetch<{ data: Row[] }>(`/bimbel/${relation}?page=1&pageSize=100`);
        setLookup((current) => ({ ...current, [relation]: result.data.map((row) => ({ value: row.id, label: `${String(row.code)} · ${String(row.name)}` })) }));
      } catch { setLookup((current) => ({ ...current, [relation]: [] })); }
    }));
  }, [fields]);

  const openCreate = () => { setEditing(null); setForm(empty); setModal(true); };
  const openEdit = (row: Row) => {
    setEditing(row);
    setForm(Object.fromEntries(fields.map((field) => {
      const value = row[field.key];
      return [field.key, value instanceof Date ? value.toISOString().slice(0, 10) : typeof value === "string" && field.type === "date" ? value.slice(0, 10) : value ?? ""];
    })));
    setModal(true);
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault(); setSaving(true);
    const payload = Object.fromEntries(fields.map((field) => {
      const value = form[field.key];
      return [field.key, field.type === "number" ? Number(value) : value === "" ? null : value];
    }));
    try {
      await apiFetch(editing ? `${base}/${editing.id}` : base, { method: editing ? "PATCH" : "POST", body: payload });
      toast({ type: "success", title: `${title} ${editing ? "diperbarui" : "ditambahkan"}` });
      setModal(false); await fetchRows();
    } catch (error) { toast({ type: "error", title: "Gagal menyimpan", description: error instanceof Error ? error.message : undefined }); }
    finally { setSaving(false); }
  };
  const remove = async () => {
    if (!target) return; setDeleting(true);
    try {
      await apiFetch(`${base}/${target.id}`, { method: "DELETE" });
      toast({ type: "success", title: `${title} dihapus` }); setTarget(null); await fetchRows();
    } catch (error) { toast({ type: "error", title: "Gagal menghapus", description: error instanceof Error ? error.message : undefined }); }
    finally { setDeleting(false); }
  };

  const tableColumns: ColumnDef<Row>[] = [
    ...columns.map(({ key, label }) => ({ key, header: label, render: (row: Row) => {
      const value = row[key];
      if (value && typeof value === "object" && "name" in value) return String((value as { name: unknown }).name);
      if (key === "dayOfWeek" && typeof value === "number") return ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"][value] ?? "—";
      if (typeof value === "boolean") return value ? "Aktif" : "Tidak aktif";
      if (key.toLowerCase().includes("price") || key === "fee" || key === "discount") return value == null ? "—" : `Rp ${Number(value).toLocaleString("id-ID")}`;
      return value == null || value === "" ? "—" : String(value);
    } })),
    ...(can(`${module}.update`) || can(`${module}.delete`) ? [{ key: "actions", header: "Aksi", sticky: "right" as const, width: 112, render: (row: Row) => <div className="flex justify-end gap-1">{can(`${module}.update`) && <Button size="sm" variant="ghost" onClick={() => openEdit(row)} aria-label="Ubah"><Pencil className="h-4 w-4" /></Button>}{can(`${module}.delete`) && <Button size="sm" variant="ghost" onClick={() => setTarget(row)} aria-label="Hapus"><Trash2 className="h-4 w-4 text-rose-500" /></Button>}</div> }] : []),
  ];

  return <>
    <PageHeader title={title} description={description} actions={can(`${module}.create`) ? <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" />Tambah {title}</Button> : undefined} />
    <div className="mb-4 max-w-sm"><Input label="Cari" placeholder={`Cari ${title.toLowerCase()}...`} value={search} onChange={(event) => setSearch(event.target.value)} /></div>
    <DataTable data={rows} columns={tableColumns} loading={loading} emptyTitle={`Belum ada ${title.toLowerCase()}`} />
    <Modal open={modal} onClose={() => setModal(false)} title={`${editing ? "Ubah" : "Tambah"} ${title}`}>
      <form onSubmit={save} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const options = field.relation ? lookup[field.relation] ?? [] : field.options ?? [];
          if (field.type === "select" || field.relation) return <Select key={field.key} label={field.label} value={String(form[field.key] ?? "")} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} options={options} placeholder={field.required ? undefined : "Pilih (opsional)"} required={field.required} />;
          return <Input key={field.key} label={field.label} type={field.type ?? "text"} min={field.type === "number" ? 0 : undefined} value={String(form[field.key] ?? "")} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} required={field.required} />;
        })}
      </div><div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setModal(false)}>Batal</Button><Button type="submit" loading={saving}>Simpan</Button></div></form>
    </Modal>
    <ConfirmDialog open={Boolean(target)} onClose={() => setTarget(null)} onConfirm={remove} loading={deleting} title={`Hapus ${title}`} description={`Hapus ${String(target?.name ?? target?.code ?? "data")} dari sistem?`} />
  </>;
}
