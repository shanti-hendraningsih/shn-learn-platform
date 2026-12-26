import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(80),
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter").max(100),
});

export const createUserSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(80),
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter").max(100),
  roleId: z.string().min(1, "Role wajib dipilih"),
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).default("ACTIVE"),
});

export const updateUserSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(80).optional(),
  email: z.string().email("Format email tidak valid").optional(),
  password: z
    .string()
    .min(6, "Password minimal 6 karakter")
    .max(100)
    .optional()
    .or(z.literal("")),
  roleId: z.string().min(1, "Role wajib dipilih").optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(80),
  currentPassword: z.string().optional().or(z.literal("")),
  newPassword: z
    .string()
    .min(6, "Password baru minimal 6 karakter")
    .optional()
    .or(z.literal("")),
});

export const roleSchema = z.object({
  name: z.string().min(2, "Nama role minimal 2 karakter").max(50),
  description: z.string().max(255).optional().nullable(),
  permissionIds: z.array(z.string()).default([]),
});

export const dataItemSchema = z.object({
  code: z.string().min(2, "Kode minimal 2 karakter").max(30),
  name: z.string().min(2, "Nama minimal 2 karakter").max(120),
  category: z.string().min(2, "Kategori wajib diisi").max(60),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("ACTIVE"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  amount: z.coerce.number().min(0, "Nilai tidak boleh negatif").default(0),
  description: z.string().max(1000).optional().nullable(),
});

export const updateSettingsSchema = z.object({
  settings: z.array(
    z.object({
      key: z.string().min(1),
      value: z.string(),
    })
  ),
});
