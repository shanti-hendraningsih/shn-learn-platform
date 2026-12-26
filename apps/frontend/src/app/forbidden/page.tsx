import { ShieldAlert } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";

export default function ForbiddenPage() {
  return (
    <StatusPage
      code="Error 403"
      title="Akses Ditolak"
      description="Anda tidak memiliki izin (permission) untuk mengakses halaman atau fitur ini. Hubungi administrator jika Anda merasa ini adalah kesalahan."
      icon={<ShieldAlert className="h-7 w-7" />}
      tone="rose"
    />
  );
}
