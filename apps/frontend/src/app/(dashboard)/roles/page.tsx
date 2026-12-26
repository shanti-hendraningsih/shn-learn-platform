"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Lock, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
  Modal,
  PermissionGate,
  Skeleton,
  Textarea,
} from "@/components/ui";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { apiFetch } from "@/lib/api";
import { useLanguage } from "@/components/providers/language-provider";

interface PermissionItem {
  id: string;
  key: string;
  name: string;
  module: string;
  description: string | null;
}

interface RoleItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isSystem: boolean;
  userCount: number;
  permissionIds: string[];
  permissionKeys: string[];
}

export default function RolesPage() {
  const { can, refreshAuth } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleItem | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedPermIds, setSelectedPermIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<RoleItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [rolesJson, permsJson] = await Promise.all([
        apiFetch<{ data: RoleItem[] }>("/roles"),
        apiFetch<{ data: PermissionItem[] }>("/permissions"),
      ]);
      setRoles(rolesJson.data ?? []);
      setPermissions(permsJson.data ?? []);
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal memuat role & permission"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [t, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const groupedPermissions = useMemo(() => {
    const groups = new Map<string, PermissionItem[]>();
    for (const perm of permissions) {
      const list = groups.get(perm.module) ?? [];
      list.push(perm);
      groups.set(perm.module, list);
    }
    return Array.from(groups.entries());
  }, [permissions]);

  const openCreateModal = () => {
    setEditingRole(null);
    setName("");
    setDescription("");
    setSelectedPermIds([]);
    setModalOpen(true);
  };

  const openEditModal = (role: RoleItem) => {
    setEditingRole(role);
    setName(role.name);
    setDescription(role.description ?? "");
    setSelectedPermIds(role.permissionIds);
    setModalOpen(true);
  };

  const togglePermission = (id: string) => {
    setSelectedPermIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleModuleAll = (perms: PermissionItem[]) => {
    const ids = perms.map((p) => p.id);
    const allChecked = ids.every((id) => selectedPermIds.includes(id));
    if (allChecked) {
      setSelectedPermIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setSelectedPermIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingRole ? `/roles/${editingRole.id}` : "/roles";
      const method = editingRole ? "PATCH" : "POST";

      await apiFetch(url, {
        method,
        body: {
          name,
          description,
          permissionIds: selectedPermIds,
        },
      });

      toast({
        type: "success",
        title: editingRole
          ? t("Role & permission diperbarui")
          : t("Role baru dibuat"),
      });
      setModalOpen(false);
      await Promise.all([fetchData(), refreshAuth()]);
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal menyimpan role"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/roles/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast({ type: "success", title: t("Role dihapus") });
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal menghapus role"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Role & Permission (RBAC)")}
        description={t("Atur peran pengguna dan matriks hak akses granular per modul.")}
        actions={
          <PermissionGate permission="roles.manage">
            <Button size="sm" onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              {t("Tambah Role")}
            </Button>
          </PermissionGate>
        }
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-48 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roles.map((role) => (
            <Card key={role.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {role.name}
                        {role.isSystem && (
                          <Badge variant="info" className="gap-1">
                            <Lock className="h-3 w-3" /> {t("Sistem")}
                          </Badge>
                        )}
                      </CardTitle>
                      <p className="text-[11px] font-mono text-slate-400">
                        {role.slug}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">                  {role.userCount} {t("user")}</Badge>
                </div>
                {role.description && (
                  <CardDescription className="pt-2">
                    {t(role.description)}
                  </CardDescription>
                )}
              </CardHeader>

              <CardContent className="space-y-4">
                <div>
                  <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("Permission Aktif ({count})", { count: role.permissionKeys.length })}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {role.permissionKeys.slice(0, 6).map((key) => (
                      <Badge key={key} variant="default" className="text-[11px]">
                        {key}
                      </Badge>
                    ))}
                    {role.permissionKeys.length > 6 && (
                      <Badge variant="primary" className="text-[11px]">
                        {t("+{count} lainnya", { count: role.permissionKeys.length - 6 })}
                      </Badge>
                    )}
                  </div>
                </div>

                {can("roles.manage") && (
                  <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(role)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {t("Atur Permission")}
                    </Button>
                    {!role.isSystem && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(role)}
                        className="text-rose-500 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          t(editingRole ? "Kelola Role: {name}" : "Buat Role Baru", {
            name: editingRole?.name ?? "",
          })
        }
        description={t("Centang hak akses yang diizinkan untuk role ini.")}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t("Nama Role")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={editingRole?.isSystem}
              required
            />
            <Textarea
              label={t("Deskripsi")}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[40px]"
            />
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {t("Matriks Permission")}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {groupedPermissions.map(([moduleName, perms]) => {
                const allChecked = perms.every((p) =>
                  selectedPermIds.includes(p.id)
                );
                return (
                  <div
                    key={moduleName}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {moduleName}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleModuleAll(perms)}
                        className="text-[11px] font-medium text-slate-500 hover:text-indigo-600 cursor-pointer"
                      >
                        {t(allChecked ? "Hapus Semua" : "Pilih Semua")}
                      </button>
                    </div>
                    <div className="space-y-2">
                      {perms.map((perm) => (
                        <label
                          key={perm.id}
                          className="flex items-start gap-2.5 text-xs cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedPermIds.includes(perm.id)}
                            onChange={() => togglePermission(perm.id)}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <div>
                            <p className="font-medium text-slate-800 dark:text-slate-200">
                              {t(perm.name)}
                            </p>
                            <p className="font-mono text-[10px] text-slate-400">
                              {perm.key}
                            </p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              {t("Batal")}
            </Button>
            <Button type="submit" loading={saving}>
              {t("Simpan Konfigurasi Role")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={t("Hapus Role")}
        description={t('Yakin ingin menghapus role "{name}"?', {
          name: deleteTarget?.name ?? "",
        })}
      />
    </div>
  );
}
