# Admin & SaaS Starter Template (Monorepo: Next.js FE + Express BE)

Template aplikasi web modern dengan pemisahan **Frontend** dan **Backend** dalam satu repository (npm workspaces):

- **`apps/frontend`** — Next.js (App Router), TypeScript, Tailwind CSS v4 (port `3000`)
- **`apps/backend`** — Express.js REST API, TypeScript, Prisma ORM, PostgreSQL (port `4000`)
- **`packages/shared`** — TypeScript types & Zod validation schemas bersama (`@app/shared`)

## Fitur Utama

1. **Sistem Autentikasi & Manajemen Pengguna**
   - Login, Register, Logout, dan Manajemen Profil (`/login`, `/register`, `/profile`)
   - Autentikasi stateless **Bearer JWT Token** (`Authorization: Bearer <token>`) menggunakan `jose` + hashing password (`bcryptjs`)
   - Proteksi endpoint di backend (`requireAuth`, `requirePermission`) dan proteksi halaman di frontend (`AuthProvider`)
   - Halaman CRUD Pengguna (`/users`) dengan filter role, status (`ACTIVE`, `INACTIVE`, `SUSPENDED`), dan pencarian

2. **Role & Permission (RBAC)**
   - Skema relasional `Role`, `Permission`, `RolePermission` di Prisma
   - Matriks Role & Permission interaktif (`/roles`) dengan pengelompokan per modul
   - Komponen `<PermissionGate permission="..." />` dan hook `useAuth().can(...)`

3. **Dashboard**
   - Ringkasan KPI (Total Pengguna, Role, Data Master, Akumulasi Nilai) melalui endpoint `GET /api/dashboard`
   - Distribusi kategori data dan log aktivitas terbaru (`/dashboard`)

4. **Layout & Navigasi**
   - `AppShell` responsif (Sidebar collapsible, Mobile Drawer, Topbar, Breadcrumb, Dark/Light theme toggle)
   - Pemilih bahasa Indonesia/English di Topbar dan halaman autentikasi; preferensi disimpan di browser
   - Navigasi dinamis berdasarkan permission pengguna (`apps/frontend/src/config/navigation.ts`)

5. **Manajemen Data**
   - Modul CRUD lengkap (`/data`) dengan pencarian, filter kategori/status, sorting kolom, pagination, hapus massal, dan ekspor CSV
   - Pencatatan `AuditLog` otomatis (`/audit-logs`)

6. **Konfigurasi Aplikasi**
   - Pengaturan global tersimpan di tabel `AppSetting` PostgreSQL (`/settings`) meliputi nama situs, deskripsi, toggle registrasi mandiri, mode pemeliharaan, jumlah baris per halaman, dan warna aksen global (indigo, emerald, sky, rose)

7. **Komponen UI Reusable**
   - Tersedia di `apps/frontend/src/components/ui/`: `Button`, `Input`, `Select`, `Textarea`, `Checkbox`, `RadioGroup`, `DatePicker`, `DateRangePicker`, `RichTextBox`, `FilterBar`, `Switch`, `Badge`, `Card`, `Modal` (ukuran `sm`–`xl`), `ConfirmDialog`, `DataTable`, `Avatar`, `Tabs` (default, pills, underline), `EmptyState`, `Skeleton`, `PermissionGate`, dan `ToastProvider`
   - Halaman katalog pratinjau komponen di `/components` mencakup date picker, filter rentang tanggal, input tahun, upload file, checkbox, dan radio button
   - Semua `DataTable` menyediakan modal untuk menampilkan/menyembunyikan dan mengurutkan kolom, serta resize dengan mouse atau tombol panah keyboard; filter daftar dibuat ringkas dan sejajar dengan pemilih kolom

## Menjalankan Proyek

1. **Install dependencies (dari root monorepo)**:
   ```bash
   npm install
   ```

2. **Siapkan PostgreSQL & Environment**:
   - Pastikan database `app_template` tersedia di PostgreSQL localhost (atau jalankan `docker compose up -d`).
   - Cek `apps/backend/.env` dan `apps/frontend/.env.local`.

3. **Generate Prisma Client, Push Schema & Seed Data**:
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

4. **Jalankan Backend & Frontend bersamaan**:
   ```bash
   npm run dev
   ```
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend API: [http://localhost:4000/api/health](http://localhost:4000/api/health)

## Akun Demo (Hasil Seed)

| Role | Email | Password |
|---|---|---|
| Super Admin | `admin@example.com` | `Admin123!` |
| Manager | `manager@example.com` | `Manager123!` |
| Staff | `staff@example.com` | `Staff123!` |
