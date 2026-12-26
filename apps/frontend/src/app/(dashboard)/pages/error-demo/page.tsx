"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { useLanguage } from "@/components/providers/language-provider";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";

export default function ErrorDemoPage() {
  const { t } = useLanguage();
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error(t("Simulasi error halaman (Error Boundary) berhasil dipicu."));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Simulasi Error Halaman")}
        description={t("Uji tampilan Global Error Boundary (error.tsx) dengan memicu error runtime secara aman.")}
        actions={
          <Link href="/pages">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" />
              {t("Kembali")}
            </Button>
          </Link>
        }
      />

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>{t("Trigger Error Boundary")}</CardTitle>
          <CardDescription>
            {t("Klik tombol di bawah untuk melempar error di React dan melihat tampilan halaman error kustom aplikasi.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="danger" onClick={() => setShouldThrow(true)}>
            <AlertTriangle className="h-4 w-4" />
            {t("Picu Error Halaman (500)")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
