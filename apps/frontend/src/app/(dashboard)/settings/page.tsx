"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Palette, Save, Settings2, Shield } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Skeleton,
  Switch,
  Tabs,
  Textarea,
} from "@/components/ui";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { apiFetch } from "@/lib/api";
import { useLanguage } from "@/components/providers/language-provider";

const accentColors = [
  { value: "indigo", label: "Indigo", color: "#4f46e5" },
  { value: "emerald", label: "Hijau Zamrud", color: "#059669" },
  { value: "sky", label: "Biru Langit", color: "#0284c7" },
  { value: "rose", label: "Merah Mawar", color: "#e11d48" },
];

interface SettingItem {
  key: string;
  value: string;
  type: string;
  group: string;
  label: string;
  description: string | null;
}

export default function SettingsPage() {
  const { can, refreshAuth } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [settings, setSettings] = useState<SettingItem[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const json = await apiFetch<{ data: SettingItem[] }>("/settings");
      const list: SettingItem[] = json.data ?? [];
      setSettings(list);
      const map: Record<string, string> = {
        rate_limit_enabled: "true",
        rate_limit_window_seconds: "60",
        rate_limit_max_requests: "120",
      };
      for (const s of list) map[s.key] = s.value;
      setValues(map);
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal memuat konfigurasi"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [t, toast]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateVal = (key: string, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = Object.entries(values).map(([key, value]) => ({
        key,
        value,
      }));
      await apiFetch("/settings", {
        method: "PATCH",
        body: { settings: payload },
      });

      toast({
        type: "success",
        title: t("Konfigurasi disimpan"),
        description: t("Perubahan konfigurasi aplikasi telah diterapkan."),
      });
      await refreshAuth();
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal menyimpan konfigurasi"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const filteredSettings = settings.filter((s) => s.group === activeTab);
  const canEdit = can("settings.update");

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Konfigurasi Aplikasi")}
        description={t("Pengaturan global sistem yang tersimpan di PostgreSQL dan diterapkan secara dinamis.")}
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        items={[
          {
            id: "general",
            label: t("Umum"),
            icon: <Settings2 className="h-4 w-4" />,
          },
          {
            id: "security",
            label: t("Keamanan & Akses"),
            icon: <Shield className="h-4 w-4" />,
          },
          {
            id: "appearance",
            label: t("Tampilan & Default"),
            icon: <Palette className="h-4 w-4" />,
          },
        ]}
      />

      {loading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="capitalize">
              {t("Pengaturan {tab}", { tab: t(activeTab) })}
            </CardTitle>
            <CardDescription>
              {t("Ubah parameter di bawah lalu klik simpan untuk memperbarui konfigurasi.")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {filteredSettings.map((setting) => {
              const current = values[setting.key] ?? "";

              if (setting.type === "boolean") {
                return (
                  <div
                    key={setting.key}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                  >
                    <Switch
                      label={t(setting.label)}
                      description={
                        setting.description ? t(setting.description) : undefined
                      }
                      checked={current === "true"}
                      disabled={!canEdit}
                      onChange={(checked) =>
                        updateVal(setting.key, checked ? "true" : "false")
                      }
                    />
                  </div>
                );
              }

              if (setting.key === "primary_accent") {
                return (
                  <fieldset key={setting.key} className="space-y-2">
                    <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      {t(setting.label)}
                    </legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {accentColors.map((accent) => (
                        <label
                          key={accent.value}
                          className="cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={setting.key}
                            value={accent.value}
                            checked={current === accent.value}
                            disabled={!canEdit}
                            onChange={() =>
                              updateVal(setting.key, accent.value)
                            }
                            className="peer sr-only"
                          />
                          <span className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition-colors peer-checked:border-slate-400 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                            <span className="flex items-center gap-2.5">
                              <span
                                aria-hidden="true"
                                className="h-5 w-5 rounded-full ring-1 ring-black/10"
                                style={{ backgroundColor: accent.color }}
                              />
                              {t(accent.label)}
                            </span>
                            {current === accent.value && (
                              <Check
                                aria-hidden="true"
                                className="h-4 w-4 text-slate-500"
                              />
                            )}
                          </span>
                        </label>
                      ))}
                    </div>
                    {setting.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t(setting.description)}
                      </p>
                    )}
                  </fieldset>
                );
              }

              if (setting.key === "site_description") {
                return (
                  <Textarea
                    key={setting.key}
                    label={t(setting.label)}
                    value={current}
                    disabled={!canEdit}
                    onChange={(e) => updateVal(setting.key, e.target.value)}
                  />
                );
              }

              return (
                <Input
                  key={setting.key}
                  label={t(setting.label)}
                  type={setting.type === "number" ? "number" : "text"}
                  hint={setting.description ? t(setting.description) : undefined}
                  value={current}
                  disabled={!canEdit}
                  onChange={(e) => updateVal(setting.key, e.target.value)}
                />
              );
            })}
          </CardContent>
          {canEdit && (
            <CardFooter>
              <Button onClick={handleSave} loading={saving}>
                <Save className="h-4 w-4" />
                {t("Simpan Konfigurasi")}
              </Button>
            </CardFooter>
          )}
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("Keamanan & Rate Limiting")}</CardTitle>
          <CardDescription>
            {t("Batasi jumlah permintaan API per IP untuk mencegah penyalahgunaan. Hanya admin yang dapat mengubah pengaturan ini.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {t("Aktifkan Rate Limiting API")}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t("Mengembalikan status 429 jika IP melebihi batas permintaan.")}
              </p>
            </div>
            <Switch
              checked={(values.rate_limit_enabled ?? "true") === "true"}
              disabled={!canEdit}
              onChange={(checked) =>
                updateVal("rate_limit_enabled", String(checked))
              }
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t("Jendela Waktu (detik)")}
              type="number"
              min={10}
              max={3600}
              hint={t("Rentang waktu penghitungan (10 - 3600 detik).")}
              value={values.rate_limit_window_seconds ?? "60"}
              disabled={!canEdit}
              onChange={(e) =>
                updateVal("rate_limit_window_seconds", e.target.value)
              }
            />
            <Input
              label={t("Maksimal Permintaan per IP")}
              type="number"
              min={10}
              max={10000}
              hint={t("Jumlah request maksimal per IP dalam 1 jendela waktu.")}
              value={values.rate_limit_max_requests ?? "120"}
              disabled={!canEdit}
              onChange={(e) =>
                updateVal("rate_limit_max_requests", e.target.value)
              }
            />
          </div>
        </CardContent>
        {canEdit && (
          <CardFooter>
            <Button onClick={handleSave} loading={saving}>
              <Save className="h-4 w-4" />
              {t("Simpan Rate Limiting")}
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
