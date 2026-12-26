"use client";

import { useState } from "react";
import { Bell, Check, Mail, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  DataTable,
  DatePicker,
  DateRangePicker,
  EmptyState,
  FilterBar,
  Input,
  Modal,
  RadioGroup,
  RichTextBox,
  Select,
  Skeleton,
  Switch,
  Tabs,
  Textarea,
  type ColumnDef,
  type FilterDefinition,
} from "@/components/ui";
import { useToast } from "@/components/providers/toast-provider";
import { useLanguage } from "@/components/providers/language-provider";

interface DemoUser {
  id: string;
  name: string;
  email: string;
  team: string;
  status: "ACTIVE" | "INVITED";
}

type DemoSortKey = "name" | "email" | "team" | "status";
type ModalSize = "sm" | "md" | "lg" | "xl";

const modalSizes: { value: ModalSize; label: string }[] = [
  { value: "sm", label: "Kecil" },
  { value: "md", label: "Sedang" },
  { value: "lg", label: "Besar" },
  { value: "xl", label: "Lebar" },
];

const demoUsers: DemoUser[] = [
  {
    id: "demo-1",
    name: "Budi Santoso",
    email: "budi@example.com",
    team: "Operasional",
    status: "ACTIVE",
  },
  {
    id: "demo-2",
    name: "Siti Rahma",
    email: "siti@example.com",
    team: "Desain",
    status: "ACTIVE",
  },
  {
    id: "demo-3",
    name: "Andi Wijaya",
    email: "andi@example.com",
    team: "Engineering",
    status: "INVITED",
  },
  {
    id: "demo-4",
    name: "Nadia Putri",
    email: "nadia@example.com",
    team: "Operasional",
    status: "ACTIVE",
  },
];

const demoFilters: FilterDefinition[] = [
  {
    key: "search",
    type: "text",
    label: "Cari pengguna",
    placeholder: "Cari nama atau email...",
  },
  {
    key: "team",
    type: "select",
    label: "Tim",
    placeholder: "Semua Tim",
    options: [
      { value: "Desain", label: "Desain" },
      { value: "Engineering", label: "Engineering" },
      { value: "Operasional", label: "Operasional" },
    ],
  },
  {
    key: "status",
    type: "select",
    label: "Status",
    placeholder: "Semua Status",
    options: [
      { value: "ACTIVE", label: "Aktif" },
      { value: "INVITED", label: "Undangan" },
    ],
  },
];

export default function ComponentsShowcasePage() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSize, setModalSize] = useState<ModalSize>("md");
  const [switchVal, setSwitchVal] = useState(true);
  const [demoDate, setDemoDate] = useState("2026-01-15");
  const [demoRangeStart, setDemoRangeStart] = useState("2026-01-15");
  const [demoRangeEnd, setDemoRangeEnd] = useState("2026-01-30");
  const [demoYear, setDemoYear] = useState("2026");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [emailUpdates, setEmailUpdates] = useState(false);
  const [accountType, setAccountType] = useState("individual");
  const [tab, setTab] = useState("inputs");
  const [variantTab, setVariantTab] = useState("overview");
  const [richTextHtml, setRichTextHtml] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sortBy, setSortBy] = useState<DemoSortKey>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const invalidDateRange =
    Boolean(demoRangeStart && demoRangeEnd) && demoRangeEnd < demoRangeStart;

  const search = (filters.search ?? "").toLowerCase();
  const filteredUsers = demoUsers.filter((user) => {
    const matchesSearch =
      !search ||
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search);
    const matchesTeam = !filters.team || user.team === filters.team;
    const matchesStatus = !filters.status || user.status === filters.status;
    return matchesSearch && matchesTeam && matchesStatus;
  });
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const order = a[sortBy].localeCompare(b[sortBy]);
    return sortDir === "asc" ? order : -order;
  });

  const handleSort = (key: string) => {
    const sortKey = (["name", "email", "team", "status"] as const).find(
      (field) => field === key
    );
    if (!sortKey) return;
    if (sortBy === sortKey) {
      setSortDir((direction) => (direction === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(sortKey);
      setSortDir("asc");
    }
  };

  const demoColumns: ColumnDef<DemoUser>[] = [
    {
      key: "name",
      header: t("Nama"),
      sortable: true,
      width: 180,
      render: (user) => (
        <span className="font-medium text-slate-900 dark:text-slate-100">
          {user.name}
        </span>
      ),
    },
    {
      key: "email",
      header: t("Email"),
      sortable: true,
      width: 220,
      render: (user) => user.email,
    },
    {
      key: "team",
      header: t("Tim"),
      sortable: true,
      width: 160,
      render: (user) => <Badge variant="outline">{t(user.team)}</Badge>,
    },
    {
      key: "status",
      header: t("Status"),
      sortable: true,
      width: 140,
      render: (user) => (
        <Badge variant={user.status === "ACTIVE" ? "success" : "warning"}>
          {t(user.status === "ACTIVE" ? "Aktif" : "Undangan")}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Komponen UI Reusable")}
        description={t("Katalog komponen antarmuka standar siap pakai di src/components/ui.")}
        actions={
          <Button
            size="sm"
            onClick={() =>
              toast({
                type: "success",
                title: t("Notifikasi Toast"),
                description: t("Toast provider berfungsi dengan baik!"),
              })
            }
          >
            <Bell className="h-4 w-4" />
            {t("Uji Toast")}
          </Button>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("Buttons & Variants")}</CardTitle>
            <CardDescription>{t("Primary, secondary, outline, ghost, danger & loading")}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2.5">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button loading>Loading</Button>
            <Button size="sm">
            <Check className="h-3.5 w-3.5" /> {t("Small")}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("Badges & Avatars")}</CardTitle>
            <CardDescription>{t("Indikator status, role, dan avatar inisial otomatis")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="default">Default</Badge>
              <Badge variant="primary">Primary</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="danger">Danger</Badge>
              <Badge variant="info">Info</Badge>
              <Badge variant="outline">Outline</Badge>
            </div>
            <div className="flex items-center gap-3">
              <Avatar name="Budi Santoso" size="sm" />
              <Avatar name="Siti Rahma" size="md" />
              <Avatar name="Andi Wijaya" size="lg" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("Form Controls")}</CardTitle>
            <CardDescription>{t("Input, Select, Textarea, dan Switch dengan state validasi")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label={t("Input dengan Ikon")}
              placeholder={t("nama@contoh.com")}
              leftIcon={<Mail className="h-4 w-4" />}
              hint={t("Mendukung pesan bantuan (hint) dan error.")}
            />
            <Select
              label={t("Select Pilihan")}
              options={[
                { value: "1", label: t("Opsi Pertama") },
                { value: "2", label: t("Opsi Kedua") },
              ]}
            />
            <Textarea label="Textarea" placeholder={t("Tulis deskripsi...")} />
            <Switch
              label={t("Switch Toggle")}
              description={t("Komponen toggle aksesibel")}
              checked={switchVal}
              onChange={setSwitchVal}
            />
            <RichTextBox
              label={t("Editor Teks Kaya")}
              placeholder={t("Tulis konten...")}
              hint={t("Gunakan toolbar untuk memformat teks.")}
              onChange={setRichTextHtml}
            />
            {richTextHtml && (
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
                <p className="mb-1 text-xs font-medium text-slate-500">
                  {t("Pratinjau HTML tersanitasi")}
                </p>
                <code className="break-all text-[11px] text-slate-700 dark:text-slate-300">
                  {richTextHtml}
                </code>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("Tabs, Modal, Skeleton & EmptyState")}</CardTitle>
            <CardDescription>{t("Komponen navigasi konten dan feedback visual")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs
              activeTab={tab}
              onChange={setTab}
              items={[
                { id: "inputs", label: t("Tab Satu") },
                { id: "skeleton", label: t("Skeleton") },
                { id: "empty", label: t("Empty State") },
              ]}
            />

            <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t("Variasi Tab")}
              </p>
              <Tabs
                variant="pills"
                activeTab={variantTab}
                onChange={setVariantTab}
                items={[
                  { id: "overview", label: t("Ringkasan") },
                  { id: "activity", label: t("Aktivitas") },
                  { id: "settings", label: t("Pengaturan") },
                ]}
              />
              <Tabs
                variant="underline"
                activeTab={variantTab}
                onChange={setVariantTab}
                items={[
                  { id: "overview", label: t("Ringkasan") },
                  { id: "activity", label: t("Aktivitas") },
                  { id: "settings", label: t("Pengaturan") },
                ]}
              />
            </div>

            {tab === "inputs" && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div>
                  <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t("Ukuran Modal")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {modalSizes.map((size) => (
                      <Button
                        key={size.value}
                        type="button"
                        variant={modalSize === size.value ? "primary" : "outline"}
                        size="sm"
                        onClick={() => setModalSize(size.value)}
                      >
                        {t(size.label)}
                      </Button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  {t("Klik tombol di bawah untuk membuka komponen Modal dialog.")}
                </p>
                <Button size="sm" onClick={() => setModalOpen(true)}>
                  <Sparkles className="h-4 w-4" />
                  {t("Buka Modal Contoh")}
                </Button>
              </div>
            )}

            {tab === "skeleton" && (
              <div className="space-y-2.5">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            )}

            {tab === "empty" && (
              <EmptyState
                title={t("Data Kosong")}
                description={t("Contoh tampilan empty state saat tidak ada hasil.")}
              />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {t("Field Form: Date, File, Year, Checkbox, Radio Button")}
          </CardTitle>
          <CardDescription>
            {t("Contoh field form native dan komponen checkbox serta radio reusable, termasuk rentang tanggal.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <DatePicker
              label={t("Pilih tanggal")}
              value={demoDate}
              onChange={setDemoDate}
            />
            <DateRangePicker
              label={t("Rentang Tanggal")}
              startLabel={t("Dari")}
              endLabel={t("Sampai")}
              startDate={demoRangeStart}
              endDate={demoRangeEnd}
              onStartDateChange={setDemoRangeStart}
              onEndDateChange={setDemoRangeEnd}
              error={
                invalidDateRange
                  ? t("Tanggal akhir harus sama atau setelah tanggal awal.")
                  : undefined
              }
            />
            <Input
              type="number"
              label={t("Tahun")}
              min={1900}
              max={2100}
              step={1}
              value={demoYear}
              hint={t("Masukkan tahun antara 1900 dan 2100.")}
              onChange={(event) => setDemoYear(event.currentTarget.value)}
            />
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Input
                type="file"
                label={t("Unggah File")}
                accept=".pdf,image/*"
                hint={t("Pilih file untuk contoh")}
                onChange={(event) =>
                  setSelectedFile(event.currentTarget.files?.[0] ?? null)
                }
                className="file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-indigo-700 dark:file:bg-indigo-950 dark:file:text-indigo-300"
              />
              <p aria-live="polite" className="text-xs text-slate-500 dark:text-slate-400">
                {selectedFile
                  ? t("File dipilih: {name}", { name: selectedFile.name })
                  : t("Belum ada file dipilih")}
              </p>
            </div>

            <Checkbox
              checked={emailUpdates}
              onChange={setEmailUpdates}
              label={t("Terima pembaruan email")}
              description={t("Anda dapat menonaktifkan langganan kapan saja.")}
            />

            <RadioGroup
              name="demo-account-type"
              label={t("Jenis akun")}
              value={accountType}
              onChange={setAccountType}
              options={[
                { value: "individual", label: t("Individu") },
                { value: "business", label: t("Perusahaan") },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {t("Tabel Reusable & Filter Kustom")}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t("Atur filter di bawah. Konfigurasi filter dapat disesuaikan saat komponen digunakan.")}
          </p>
        </div>
        <DataTable
          data={sortedUsers}
          columns={demoColumns}
          toolbarContent={
            <FilterBar
              filters={demoFilters}
              values={filters}
              onChange={(key, value) =>
                setFilters((current) => ({ ...current, [key]: value }))
              }
              onReset={() => setFilters({})}
            />
          }
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={handleSort}
          selectable
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size={modalSize}
        title={t("Contoh Modal Reusable ({size})", {
          size: t(modalSizes.find((size) => size.value === modalSize)?.label ?? "Sedang"),
        })}
        description={t("Mendukung tombol Escape dan backdrop click.")}
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {t("Komponen Modal ini dapat digunakan ulang untuk form create/edit atau pratinjau detail di seluruh halaman aplikasi.")}
        </p>
        <div className="mt-4 flex justify-end">
          <Button onClick={() => setModalOpen(false)}>{t("Tutup")}</Button>
        </div>
      </Modal>
    </div>
  );
}
