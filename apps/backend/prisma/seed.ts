import { PrismaClient, ItemPriority, ItemStatus, UserStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PERMISSIONS = [
  ...(["students", "tutors", "courses", "classes", "enrollments", "attendance"] as const).flatMap((module) => [
    { key: `${module}.read`, name: `Lihat ${module}`, module, description: `Melihat data ${module}` },
    { key: `${module}.create`, name: `Tambah ${module}`, module, description: `Menambahkan data ${module}` },
    { key: `${module}.update`, name: `Ubah ${module}`, module, description: `Memperbarui data ${module}` },
    { key: `${module}.delete`, name: `Hapus ${module}`, module, description: `Menghapus data ${module}` },
  ]),
  {
    key: "dashboard.view",
    name: "Lihat Dashboard",
    module: "dashboard",
    description: "Akses halaman ringkasan dashboard dan statistik",
  },
  {
    key: "users.read",
    name: "Lihat Pengguna",
    module: "users",
    description: "Melihat daftar dan detail pengguna",
  },
  {
    key: "users.create",
    name: "Tambah Pengguna",
    module: "users",
    description: "Membuat akun pengguna baru",
  },
  {
    key: "users.update",
    name: "Ubah Pengguna",
    module: "users",
    description: "Mengubah data, status, dan role pengguna",
  },
  {
    key: "users.delete",
    name: "Hapus Pengguna",
    module: "users",
    description: "Menghapus akun pengguna",
  },
  {
    key: "roles.read",
    name: "Lihat Role & Permission",
    module: "roles",
    description: "Melihat daftar role dan matriks permission",
  },
  {
    key: "roles.manage",
    name: "Kelola Role & Permission",
    module: "roles",
    description: "Membuat, mengubah, menghapus role dan mengatur hak akses",
  },
  {
    key: "data.read",
    name: "Lihat Manajemen Data",
    module: "data",
    description: "Melihat data master dan mengekspor laporan",
  },
  {
    key: "data.create",
    name: "Tambah Data",
    module: "data",
    description: "Menambahkan entri data baru",
  },
  {
    key: "data.update",
    name: "Ubah Data",
    module: "data",
    description: "Memperbarui entri data yang ada",
  },
  {
    key: "data.delete",
    name: "Hapus Data",
    module: "data",
    description: "Menghapus entri data",
  },
  {
    key: "settings.read",
    name: "Lihat Konfigurasi",
    module: "settings",
    description: "Melihat konfigurasi aplikasi",
  },
  {
    key: "settings.update",
    name: "Ubah Konfigurasi",
    module: "settings",
    description: "Mengubah pengaturan global aplikasi",
  },
  {
    key: "audit.read",
    name: "Lihat Audit Log",
    module: "audit",
    description: "Melihat catatan aktivitas sistem",
  },
];

async function main() {
  console.log("Seeding database...");

  // 1. Upsert permissions
  const permissionRecords = await Promise.all(
    PERMISSIONS.map((perm) =>
      prisma.permission.upsert({
        where: { key: perm.key },
        update: {
          name: perm.name,
          module: perm.module,
          description: perm.description,
        },
        create: perm,
      })
    )
  );

  const permByKey = new Map(permissionRecords.map((p) => [p.key, p.id]));

  // 2. Upsert Roles
  const superAdminRole = await prisma.role.upsert({
    where: { slug: "super-admin" },
    update: { name: "Super Admin", isSystem: true },
    create: {
      name: "Super Admin",
      slug: "super-admin",
      description: "Akses penuh ke seluruh modul dan konfigurasi sistem",
      isSystem: true,
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { slug: "manager" },
    update: { name: "Manager", isSystem: false },
    create: {
      name: "Manager",
      slug: "manager",
      description: "Mengelola operasional data dan memantau pengguna serta audit log",
      isSystem: false,
    },
  });

  const staffRole = await prisma.role.upsert({
    where: { slug: "staff" },
    update: { name: "Staff", isSystem: false },
    create: {
      name: "Staff",
      slug: "staff",
      description: "Akses standar untuk melihat dan memperbarui data operasional",
      isSystem: false,
    },
  });

  // 3. Assign permissions to roles
  const assignPermissions = async (roleId: string, keys: string[]) => {
    await prisma.rolePermission.deleteMany({ where: { roleId } });
    const data = keys
      .map((key) => permByKey.get(key))
      .filter((id): id is string => Boolean(id))
      .map((permissionId) => ({ roleId, permissionId }));
    if (data.length > 0) {
      await prisma.rolePermission.createMany({ data });
    }
  };

  await assignPermissions(
    superAdminRole.id,
    PERMISSIONS.map((p) => p.key)
  );
  await assignPermissions(managerRole.id, [
    "dashboard.view",
    "users.read",
    "roles.read",
    "data.read",
    "data.create",
    "data.update",
    "data.delete",
    "settings.read",
    "audit.read",
    ...PERMISSIONS.filter((p) => ["students", "tutors", "courses", "classes", "enrollments", "attendance"].includes(p.module)).map((p) => p.key),
  ]);
  await assignPermissions(staffRole.id, [
    "dashboard.view",
    "data.read",
    "data.create",
    "data.update",
    ...["students", "tutors", "courses", "classes", "enrollments"].flatMap((module) => [`${module}.read`, `${module}.create`, `${module}.update`]),
    "attendance.read",
    "attendance.update",
  ]);

  // 4. Seed Demo Users
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const managerPassword = await bcrypt.hash("Manager123!", 10);
  const staffPassword = await bcrypt.hash("Staff123!", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Budi Santoso",
      email: "admin@example.com",
      passwordHash: adminPassword,
      status: UserStatus.ACTIVE,
      roleId: superAdminRole.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "manager@example.com" },
    update: {},
    create: {
      name: "Siti Rahma",
      email: "manager@example.com",
      passwordHash: managerPassword,
      status: UserStatus.ACTIVE,
      roleId: managerRole.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "staff@example.com" },
    update: {},
    create: {
      name: "Andi Wijaya",
      email: "staff@example.com",
      passwordHash: staffPassword,
      status: UserStatus.ACTIVE,
      roleId: staffRole.id,
    },
  });

  // 5. Seed Sample Data Items
  const sampleItems = [
    {
      code: "ITEM-001",
      name: "Migrasi Cluster PostgreSQL 16",
      category: "Infrastructure",
      status: ItemStatus.ACTIVE,
      priority: ItemPriority.HIGH,
      amount: 12500000,
      description: "Upgrade cluster database produksi ke PostgreSQL 16 dengan replikasi streaming.",
    },
    {
      code: "ITEM-002",
      name: "Lisensi Enterprise Monitoring",
      category: "Software",
      status: ItemStatus.ACTIVE,
      priority: ItemPriority.MEDIUM,
      amount: 8400000,
      description: "Paket observabilitas dan alerting untuk layanan backend.",
    },
    {
      code: "ITEM-003",
      name: "Audit Keamanan RBAC Q4",
      category: "Security",
      status: ItemStatus.ACTIVE,
      priority: ItemPriority.CRITICAL,
      amount: 15000000,
      description: "Peninjauan hak akses dan penetrasi aplikasi internal.",
    },
    {
      code: "ITEM-004",
      name: "Desain Sistem UI Kit v2",
      category: "Design",
      status: ItemStatus.DRAFT,
      priority: ItemPriority.MEDIUM,
      amount: 6000000,
      description: "Standardisasi komponen form, tabel, dan modal reusable.",
    },
    {
      code: "ITEM-005",
      name: "Otomasi Pipeline CI/CD",
      category: "Operations",
      status: ItemStatus.ACTIVE,
      priority: ItemPriority.HIGH,
      amount: 9200000,
      description: "Pengaturan deployment otomatis dengan preview environment.",
    },
    {
      code: "ITEM-006",
      name: "Arsip Dokumentasi Legacy",
      category: "Operations",
      status: ItemStatus.ARCHIVED,
      priority: ItemPriority.LOW,
      amount: 1500000,
      description: "Konsolidasi dokumentasi sistem lama sebelum migrasi.",
    },
  ];

  for (const item of sampleItems) {
    await prisma.dataItem.upsert({
      where: { code: item.code },
      update: {},
      create: {
        ...item,
        createdById: adminUser.id,
      },
    });
  }

  // 6. Seed App Settings
  const defaultSettings = [
    {
      key: "site_name",
      value: "NexusAdmin",
      type: "string",
      group: "general",
      label: "Nama Aplikasi",
      description: "Nama brand yang ditampilkan pada sidebar, header, dan halaman login.",
      isPublic: true,
    },
    {
      key: "site_description",
      value: "Template Aplikasi Web Modern dengan Next.js, TypeScript, PostgreSQL & Prisma",
      type: "string",
      group: "general",
      label: "Deskripsi Aplikasi",
      description: "Deskripsi singkat aplikasi untuk metadata dan halaman autentikasi.",
      isPublic: true,
    },
    {
      key: "support_email",
      value: "support@example.com",
      type: "string",
      group: "general",
      label: "Email Dukungan",
      description: "Alamat email kontak bantuan teknis bagi pengguna.",
      isPublic: true,
    },
    {
      key: "allow_registration",
      value: "true",
      type: "boolean",
      group: "security",
      label: "Izinkan Registrasi Mandiri",
      description: "Aktifkan atau nonaktifkan halaman pendaftaran akun baru.",
      isPublic: true,
    },
    {
      key: "maintenance_mode",
      value: "false",
      type: "boolean",
      group: "security",
      label: "Mode Pemeliharaan",
      description: "Tampilkan banner pemeliharaan bagi pengguna non-admin.",
      isPublic: true,
    },
    {
      key: "default_role_slug",
      value: "staff",
      type: "string",
      group: "security",
      label: "Role Default Pendaftar",
      description: "Role otomatis yang diberikan saat pengguna mendaftar mandiri.",
      isPublic: false,
    },
    {
      key: "items_per_page",
      value: "10",
      type: "number",
      group: "appearance",
      label: "Baris per Halaman",
      description: "Jumlah baris default pada tabel manajemen data dan pengguna.",
      isPublic: true,
    },
    {
      key: "primary_accent",
      value: "indigo",
      type: "string",
      group: "appearance",
      label: "Tema Aksen Utama",
      description: "Warna aksen utama antarmuka (indigo, emerald, sky, rose).",
      isPublic: true,
    },
  ];

  for (const setting of defaultSettings) {
    await prisma.appSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  // 7. Seed initial Audit Log if empty
  const existingLogs = await prisma.auditLog.count();
  if (existingLogs === 0) {
    await prisma.auditLog.createMany({
      data: [
        {
          userId: adminUser.id,
          action: "SYSTEM_SEED",
          entity: "System",
          details: { message: "Inisialisasi data awal role, permission, user, dan konfigurasi" },
        },
        {
          userId: adminUser.id,
          action: "UPDATE_SETTINGS",
          entity: "AppSetting",
          details: { keys: ["site_name", "allow_registration"] },
        },
      ],
    });
  }

  console.log("Database seed completed!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
