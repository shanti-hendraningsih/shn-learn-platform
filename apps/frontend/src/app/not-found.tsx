import { FileQuestion } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";

export default function NotFoundPage() {
  return (
    <StatusPage
      code="Error 404"
      title="Halaman Tidak Ditemukan"
      description="Halaman yang Anda cari tidak tersedia, telah dipindahkan, atau alamat URL-nya salah."
      icon={<FileQuestion className="h-8 w-8" />}
      tone="indigo"
      secondaryHref="/login"
      secondaryLabel="Halaman Login"
    />
  );
}
