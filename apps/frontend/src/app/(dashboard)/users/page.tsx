"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Avatar,
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  FilterBar,
  Input,
  Modal,
  PermissionGate,
  Select,
  type ColumnDef,
  type FilterDefinition,
} from "@/components/ui";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { PaginatedResult, UserStatusType } from "@/types";
import { useLanguage } from "@/components/providers/language-provider";

interface UserRow {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  status: UserStatusType;
  lastLoginAt: string | null;
  createdAt: string;
  roleId: string;
  role: { id: string; name: string; slug: string };
}

interface RoleOption {
  id: string;
  name: string;
  slug: string;
}

const statusVariant: Record<UserStatusType, "success" | "warning" | "danger"> = {
  ACTIVE: "success",
  INACTIVE: "warning",
  SUSPENDED: "danger",
};

export default function UsersPage() {
  const { user: currentUser, settings } = useAuth();
  const { language, t } = useLanguage();
  const { toast } = useToast();

  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(
    Math.min(50, settings.items_per_page || 10)
  );
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    roleId: "",
    status: "ACTIVE" as UserStatusType,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRoles = useCallback(async () => {
    try {
      const json = await apiFetch<{ data: RoleOption[] }>("/roles");
      setRoles(json.data ?? []);
    } catch {
      // ignore if user doesn't have roles.read
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      });
      if (search) params.set("search", search);
      if (roleFilter) params.set("roleId", roleFilter);
      if (statusFilter) params.set("status", statusFilter);

      const json = await apiFetch<PaginatedResult<UserRow>>(
        `/users?${params.toString()}`
      );

      setUsers(json.data);
      setTotalPages(json.meta.totalPages);
      setTotalItems(json.meta.total);
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal memuat pengguna"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, roleFilter, statusFilter, t, toast]);

  useEffect(() => {
    fetchRoles();
    fetchUsers();
  }, [fetchRoles, fetchUsers]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm({
      name: "",
      email: "",
      password: "",
      roleId: roles[0]?.id ?? "",
      status: "ACTIVE",
    });
    setModalOpen(true);
  };

  const openEditModal = (row: UserRow) => {
    setEditingUser(row);
    setForm({
      name: row.name,
      email: row.email,
      password: "",
      roleId: row.roleId,
      status: row.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingUser ? `/users/${editingUser.id}` : "/users";
      const method = editingUser ? "PATCH" : "POST";

      await apiFetch(url, {
        method,
        body: form,
      });

      toast({
        type: "success",
        title: t(editingUser ? "Pengguna diperbarui" : "Pengguna ditambahkan"),
      });
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal menyimpan pengguna"),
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
      await apiFetch(`/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast({ type: "success", title: t("Pengguna dihapus") });
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal menghapus"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  const columns: ColumnDef<UserRow>[] = [
    {
      key: "name",
      header: t("Pengguna"),
      width: 260,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} src={row.avatarUrl} size="sm" />
          <div>
            <p className="font-medium text-slate-900 dark:text-slate-100">
              {row.name}{" "}
              {row.id === currentUser.id && (
                <span className="text-[11px] text-indigo-600 dark:text-indigo-400">
                  {t("(Anda)")}
                </span>
              )}
            </p>
            <p className="text-xs text-slate-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: t("Role"),
      width: 150,
      render: (row) => <Badge variant="primary">{row.role.name}</Badge>,
    },
    {
      key: "status",
      header: t("Status"),
      width: 140,
      render: (row) => (
        <Badge variant={statusVariant[row.status]}>{t(row.status)}</Badge>
      ),
    },
    {
      key: "lastLoginAt",
      header: t("Login Terakhir"),
      width: 190,
      render: (row) => (
        <span className="text-xs text-slate-500">
          {formatDate(row.lastLoginAt, language)}
        </span>
      ),
    },
    {
      key: "actions",
      header: t("Aksi"),
      sticky: "right",
      className: "text-right",
      width: 120,
      minWidth: 112,
      render: (row) => (
        <div className="flex justify-end gap-1">
          <PermissionGate permission="users.update">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openEditModal(row)}
              title={t("Edit Pengguna")}
            >
              <Pencil className="h-4 w-4" />
            </Button>
          </PermissionGate>
          <PermissionGate permission="users.delete">
            <Button
              variant="ghost"
              size="icon"
              disabled={row.id === currentUser.id}
              onClick={() => setDeleteTarget(row)}
              title={t("Hapus Pengguna")}
              className="text-rose-500 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </PermissionGate>
        </div>
      ),
    },
  ];

  const filters: FilterDefinition[] = [
    {
      key: "search",
      type: "text",
      label: "Pencarian",
      placeholder: "Cari nama atau email pengguna...",
    },
    {
      key: "role",
      type: "select",
      label: "Role",
      placeholder: "Semua Role",
      options: roles.map((role) => ({
        value: role.id,
        label: role.name,
      })),
    },
    {
      key: "status",
      type: "select",
      label: "Status",
      placeholder: "Semua Status",
      options: ["ACTIVE", "INACTIVE", "SUSPENDED"].map((status) => ({
        value: status,
        label: status,
      })),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Manajemen Pengguna")}
        description={t("Kelola akun pengguna, status akses, dan penugasan role.")}
        actions={
          <PermissionGate permission="users.create">
            <Button size="sm" onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              {t("Tambah Pengguna")}
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        data={users}
        columns={columns}
        toolbarContent={
          <FilterBar
            filters={filters}
            values={{
              search,
              role: roleFilter,
              status: statusFilter,
            }}
            onChange={(key, value) => {
              if (key === "search") setSearch(value);
              if (key === "role") setRoleFilter(value);
              if (key === "status") setStatusFilter(value);
              setPage(1);
            }}
            onReset={() => {
              setSearch("");
              setRoleFilter("");
              setStatusFilter("");
              setPage(1);
            }}
          />
        }
        loading={loading}
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={setPage}
        pageSize={pageSize}
        pageSizeOptions={[10, 25, 50]}
        onPageSizeChange={(nextPageSize) => {
          setPageSize(nextPageSize);
          setPage(1);
        }}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t(editingUser ? "Edit Pengguna" : "Tambah Pengguna Baru")}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t("Nama Lengkap")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label={t("Email")}
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            label={t(editingUser ? "Password Baru (opsional)" : "Password")}
            type="password"
            placeholder={
              editingUser
                ? t("Kosongkan jika tidak ingin mengubah")
                : t("Minimal 6 karakter")
            }
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required={!editingUser}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label={t("Role")}
              value={form.roleId}
              onChange={(e) => setForm({ ...form, roleId: e.target.value })}
              options={roles.map((r) => ({ value: r.id, label: r.name }))}
              required
            />
            <Select
              label={t("Status Akun")}
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as UserStatusType })
              }
              options={[
                { value: "ACTIVE", label: t("ACTIVE") },
                { value: "INACTIVE", label: t("INACTIVE") },
                { value: "SUSPENDED", label: t("SUSPENDED") },
              ]}
            />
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
              {t("Simpan")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={t("Hapus Pengguna")}
        description={t('Yakin ingin menghapus akun "{name}" ({email})?', {
          name: deleteTarget?.name ?? "",
          email: deleteTarget?.email ?? "",
        })}
      />
    </div>
  );
}
