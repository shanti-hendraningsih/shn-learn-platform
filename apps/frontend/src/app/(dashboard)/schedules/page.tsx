import { BimbelCrudPage } from "@/components/bimbel/crud-page";

const fields = [
  { key: "classId", label: "Kelas", relation: "classes", required: true },
  {
    key: "dayOfWeek", label: "Hari", type: "select" as const, required: true,
    options: [
      { value: "1", label: "Senin" }, { value: "2", label: "Selasa" },
      { value: "3", label: "Rabu" }, { value: "4", label: "Kamis" },
      { value: "5", label: "Jumat" }, { value: "6", label: "Sabtu" },
      { value: "0", label: "Minggu" },
    ],
  },
  { key: "startTime", label: "Mulai", type: "time" as const, required: true },
  { key: "endTime", label: "Selesai", type: "time" as const, required: true },
  { key: "room", label: "Ruang" },
  { key: "startDate", label: "Berlaku mulai", type: "date" as const },
  { key: "endDate", label: "Berlaku sampai", type: "date" as const },
];

export default function SchedulesPage() {
  return <BimbelCrudPage module="schedules" title="Penjadwalan" description="Atur hari, jam, ruang, dan periode jadwal untuk setiap kelas." fields={fields} columns={[{ key: "class", label: "Kelas" }, { key: "dayOfWeek", label: "Hari" }, { key: "startTime", label: "Mulai" }, { key: "endTime", label: "Selesai" }, { key: "room", label: "Ruang" }]} />;
}
