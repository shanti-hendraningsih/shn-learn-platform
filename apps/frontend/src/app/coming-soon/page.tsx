import { Clock } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";

export default function ComingSoonPage() {
  return (
    <StatusPage
      code="Segera Hadir"
      title="Fitur Sedang Dikembangkan"
      description="Halaman atau modul ini sedang dalam tahap pengembangan dan akan segera tersedia pada pembaruan berikutnya."
      icon={<Clock className="h-7 w-7" />}
      tone="sky"
    />
  );
}
