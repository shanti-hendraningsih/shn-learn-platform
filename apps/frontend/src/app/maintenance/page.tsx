import { Wrench } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";

export default function MaintenancePage() {
  return (
    <StatusPage
      code="Maintenance"
      title="Sedang Dalam Pemeliharaan"
      description="Sistem sedang menjalani pembaruan terjadwal untuk meningkatkan performa dan keamanan. Silakan kembali beberapa saat lagi."
      icon={<Wrench className="h-7 w-7" />}
      tone="amber"
    />
  );
}
