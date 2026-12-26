"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Language = "id" | "en";

const englishTranslations: Record<string, string> = {
  Utama: "Main",
  "Manajemen Data": "Data Management",
  "Akses & Keamanan": "Access & Security",
  Pengguna: "Users",
  "Role & Permission": "Roles & Permissions",
  "Audit Log": "Audit Log",
  "Sistem & UI": "System & UI",
  Konfigurasi: "Settings",
  "Komponen UI": "UI Components",
  "Profil Saya": "My Profile",
  "Pengaturan Akun": "Account Settings",
  Indigo: "Indigo",
  "Hijau Zamrud": "Emerald",
  "Biru Langit": "Sky Blue",
  "Merah Mawar": "Rose",
  "Field Form: Date, File, Year, Checkbox, Radio Button":
    "Form Fields: Date, File, Year, Checkbox, and Radio Button",
  "Contoh field form native dan komponen checkbox serta radio reusable.":
    "Examples of native form fields and reusable checkbox and radio components.",
  "Contoh field form native dan komponen checkbox serta radio reusable, termasuk rentang tanggal.":
    "Examples of native form fields and reusable checkbox and radio components, including a date range.",
  "Pilih tanggal": "Choose a date",
  "Rentang Tanggal": "Date Range",
  Dari: "From",
  Sampai: "To",
  "Tanggal akhir harus sama atau setelah tanggal awal.":
    "The end date must be the same as or after the start date.",
  Tahun: "Year",
  "Masukkan tahun antara 1900 dan 2100.":
    "Enter a year between 1900 and 2100.",
  "Unggah File": "Upload File",
  "Pilih file untuk contoh": "Choose a file for the example",
  "Belum ada file dipilih": "No file selected",
  "File dipilih: {name}": "Selected file: {name}",
  Checkbox: "Checkbox",
  "Terima pembaruan email": "Receive email updates",
  "Anda dapat menonaktifkan langganan kapan saja.":
    "You can unsubscribe at any time.",
  "Jenis akun": "Account type",
  Individu: "Individual",
  Perusahaan: "Business",
  "ID Pengguna": "User ID",
  "Role Sistem": "System Role",
  "Belum ada permission yang diberikan.":
    "No permissions have been assigned.",
  "Pengaturan akun diperbarui": "Account settings updated",
  "Gagal memperbarui pengaturan akun": "Failed to update account settings",
  "Informasi profil akun, role, dan permission yang diberikan.":
    "Your account profile, role, and assigned permissions.",
  "Ubah nama tampilan atau kata sandi akun Anda.":
    "Update your display name or account password.",
  "Detail Akun": "Account Details",
  "Kosongkan password baru jika tidak ingin menggantinya.":
    "Leave the new password blank if you do not want to change it.",
  "Editor Teks Kaya": "Rich Text Editor",
  "Gunakan toolbar untuk memformat teks.":
    "Use the toolbar to format your text.",
  "Tulis konten...": "Write content...",
  "Pratinjau HTML tersanitasi": "Sanitized HTML preview",
  "Tabel Reusable & Filter Kustom": "Reusable Table & Custom Filters",
  "Pilih Kolom": "Choose Columns",
  "Ubah lebar kolom {column}": "Resize {column} column",
  "Atur Kolom Tabel": "Configure Table Columns",
  "Pilih kolom yang ditampilkan dan atur urutannya.":
    "Choose which columns to show and set their order.",
  Ditampilkan: "Shown",
  Disembunyikan: "Hidden",
  "Tidak ada kolom yang ditampilkan.": "No columns are shown.",
  "Tidak ada kolom tersembunyi.": "No hidden columns.",
  Pencarian: "Search",
  "Naikkan kolom {column}": "Move {column} up",
  "Turunkan kolom {column}": "Move {column} down",
  Naikkan: "Move up",
  Turunkan: "Move down",
  "Sembunyikan kolom {column}": "Hide {column} column",
  "Tampilkan kolom {column}": "Show {column} column",
  Sembunyikan: "Hide",
  Tampilkan: "Show",
  "Atur filter di bawah. Konfigurasi filter dapat disesuaikan saat komponen digunakan.":
    "Set the filters below. Filter fields can be configured by each component consumer.",
  Nama: "Name",
  Tim: "Team",
  "Cari pengguna": "Search users",
  "Cari nama atau email...": "Search name or email...",
  "Semua Tim": "All Teams",
  Desain: "Design",
  Operasional: "Operations",
  Aktif: "Active",
  Undangan: "Invited",
  "Atur Ulang Filter": "Reset filters",
  Tebal: "Bold",
  Miring: "Italic",
  "Garis Bawah": "Underline",
  "Daftar Berpoin": "Bulleted list",
  "Daftar Bernomor": "Numbered list",
  "Pemformatan Teks": "Text formatting",
  "Editor teks kaya": "Rich text editor",
  "Variasi Tab": "Tab Variants",
  Ringkasan: "Overview",
  Aktivitas: "Activity",
  Pengaturan: "Settings",
  "Ukuran Modal": "Modal Size",
  Kecil: "Small",
  Sedang: "Medium",
  Besar: "Large",
  Lebar: "Extra Large",
  "Contoh Modal Reusable ({size})": "Reusable Modal Example ({size})",
  "Gagal memuat dashboard": "Failed to load dashboard",
  "Total Pengguna": "Total Users",
  "akun aktif": "active accounts",
  "{count} akun aktif": "{count} active accounts",
  "Role & Akses": "Roles & Access",
  "{count} izin pada role Anda": "{count} permissions assigned to your role",
  "Total Data Master": "Total Data Items",
  "{count} berstatus aktif": "{count} active",
  "Akumulasi Nilai Data": "Total Data Value",
  "Total seluruh entri data": "Total value of all data entries",
  "Selamat datang, {name}": "Welcome, {name}",
  "Ringkasan statistik sistem, distribusi data, dan aktivitas terbaru.":
    "System statistics, data distribution, and recent activity at a glance.",
  "Kelola Data": "Manage Data",
  "Konfigurasi Aplikasi": "Application Settings",
  "Buka modul": "Open module",
  "Distribusi Kategori Data": "Data by Category",
  "Perbandingan jumlah dan nilai item per kategori":
    "Item count and value by category",
  "Belum ada data master.": "No data items yet.",
  item: "items",
  "Aktivitas Terbaru": "Recent Activity",
  "Jejak audit perubahan data dan autentikasi sistem":
    "Audit trail of data changes and system authentication",
  "Lihat semua": "View all",
  "Belum ada log aktivitas.": "No activity logs yet.",
  "Oleh {name}": "By {name}",
  Sistem: "System",
  "Gagal memuat data": "Failed to load data",
  "Data diperbarui": "Data updated",
  "Data ditambahkan": "Data added",
  "Gagal menyimpan": "Failed to save",
  "Data dihapus": "Data deleted",
  "Gagal menghapus": "Failed to delete",
  "Gagal menghapus massal": "Failed to delete selected items",
  Kode: "Code",
  "Nama Item": "Item Name",
  Kategori: "Category",
  Status: "Status",
  Prioritas: "Priority",
  Nilai: "Amount",
  Dibuat: "Created",
  Aksi: "Actions",
  Edit: "Edit",
  Hapus: "Delete",
  "Contoh modul CRUD lengkap dengan pencarian, filter, pengurutan, ekspor CSV, dan hapus massal.":
    "A complete CRUD module with search, filters, sorting, CSV export, and bulk deletion.",
  "Contoh: Budi Santoso": "Example: Alex Smith",
  "Ekspor CSV": "Export CSV",
  "Hapus ({count})": "Delete ({count})",
  "Tambah Data": "Add Data",
  "Cari kode, nama, atau kategori...": "Search code, name, or category...",
  "Semua Kategori": "All Categories",
  "Semua Status": "All Statuses",
  "Edit Data Item": "Edit Data Item",
  "Tambah Data Baru": "Add New Data",
  "Lengkapi detail entri data di bawah ini.":
    "Complete the data entry details below.",
  "Kode Unik": "Unique Code",
  "Infrastructure / Software": "Infrastructure / Software",
  "Nama proyek atau aset...": "Project or asset name...",
  "Nilai (IDR)": "Amount (IDR)",
  Deskripsi: "Description",
  "Catatan tambahan...": "Additional notes...",
  Batal: "Cancel",
  "Simpan Perubahan": "Save Changes",
  "Buat Data": "Create Data",
  "Hapus Data Item": "Delete Data Item",
  'Yakin ingin menghapus "{name}" ({code})? Tindakan ini tidak dapat dibatalkan.':
    'Are you sure you want to delete "{name}" ({code})? This action cannot be undone.',
  "Hapus Data Terpilih": "Delete Selected Data",
  "Yakin ingin menghapus {count} entri yang dipilih?":
    "Are you sure you want to delete the {count} selected entries?",
  "Gagal memuat pengguna": "Failed to load users",
  "Pengguna diperbarui": "User updated",
  "Pengguna ditambahkan": "User added",
  "Gagal menyimpan pengguna": "Failed to save user",
  "Pengguna dihapus": "User deleted",
  "(Anda)": "(You)",
  "Login Terakhir": "Last Login",
  "Edit Pengguna": "Edit User",
  "Hapus Pengguna": "Delete User",
  "Manajemen Pengguna": "User Management",
  "Kelola akun pengguna, status akses, dan penugasan role.":
    "Manage user accounts, access status, and role assignments.",
  "Tambah Pengguna": "Add User",
  "Cari nama atau email pengguna...": "Search user name or email...",
  "Semua Role": "All Roles",
  "Tambah Pengguna Baru": "Add New User",
  "Nama Lengkap": "Full Name",
  "Password Baru (opsional)": "New Password (optional)",
  "Kosongkan jika tidak ingin mengubah": "Leave blank to keep unchanged",
  "Minimal 6 karakter": "At least 6 characters",
  "Status Akun": "Account Status",
  Simpan: "Save",
  'Yakin ingin menghapus akun "{name}" ({email})?':
    'Are you sure you want to delete the account "{name}" ({email})?',
  "Gagal memuat role & permission": "Failed to load roles & permissions",
  "Role & permission diperbarui": "Role & permissions updated",
  "Role baru dibuat": "New role created",
  "Gagal menyimpan role": "Failed to save role",
  "Role dihapus": "Role deleted",
  "Role & Permission (RBAC)": "Roles & Permissions (RBAC)",
  "Atur peran pengguna dan matriks hak akses granular per modul.":
    "Manage user roles and granular access permissions by module.",
  "Tambah Role": "Add Role",
  user: "users",
  "Permission Aktif ({count})": "Active Permissions ({count})",
  "+{count} lainnya": "+{count} more",
  "Atur Permission": "Manage Permissions",
  "Kelola Role: {name}": "Manage Role: {name}",
  "Buat Role Baru": "Create New Role",
  "Centang hak akses yang diizinkan untuk role ini.":
    "Select the permissions allowed for this role.",
  "Nama Role": "Role Name",
  Matriks: "Matrix",
  "Matriks Permission": "Permission Matrix",
  "Hapus Semua": "Clear All",
  "Pilih Semua": "Select All",
  "Simpan Konfigurasi Role": "Save Role Settings",
  'Yakin ingin menghapus role "{name}"?':
    'Are you sure you want to delete the role "{name}"?',
  "Gagal memuat audit log": "Failed to load audit log",
  Waktu: "Time",
  Aktor: "Actor",
  Entitas: "Entity",
  Detail: "Details",
  "Audit Log Sistem": "System Audit Log",
  "Rekam jejak seluruh aktivitas autentikasi, perubahan pengguna, role, data, dan konfigurasi.":
    "A record of authentication activity and changes to users, roles, data, and settings.",
  "Filter Entitas": "Filter by Entity",
  "Semua Entitas": "All Entities",
  "Profil diperbarui": "Profile updated",
  "Gagal memperbarui profil": "Failed to update profile",
  "Profil & Keamanan Akun": "Profile & Account Security",
  "Perbarui informasi profil Anda, kata sandi, serta tinjau hak akses yang aktif.":
    "Update your profile and password, and review your active permissions.",
  "Informasi Akun": "Account Information",
  "Permission yang Dimiliki ({count})": "Assigned Permissions ({count})",
  "Edit Profil & Password": "Edit Profile & Password",
  "Kosongkan kolom password jika hanya ingin mengubah nama tampilan.":
    "Leave the password fields blank if you only want to change your display name.",
  "Ganti Password (Opsional)": "Change Password (Optional)",
  "Password Saat Ini": "Current Password",
  "Password Baru": "New Password",
  "Gagal memuat konfigurasi": "Failed to load settings",
  "Konfigurasi disimpan": "Settings saved",
  "Perubahan konfigurasi aplikasi telah diterapkan.":
    "Application settings have been updated.",
  "Gagal menyimpan konfigurasi": "Failed to save settings",
  "Pengaturan {tab}": "{tab} Settings",
  "Ubah parameter di bawah lalu klik simpan untuk memperbarui konfigurasi.":
    "Update the fields below, then save to apply your changes.",
  Umum: "General",
  "Keamanan & Akses": "Security & Access",
  "Tampilan & Default": "Appearance & Defaults",
  "Simpan Konfigurasi": "Save Settings",
  "Komponen UI Reusable": "Reusable UI Components",
  "Katalog komponen antarmuka standar siap pakai di src/components/ui.":
    "A catalog of reusable interface components from src/components/ui.",
  "Notifikasi Toast": "Toast Notification",
  "Toast provider berfungsi dengan baik!": "The toast provider is working!",
  "Uji Toast": "Test Toast",
  "Buttons & Variants": "Buttons & Variants",
  "Indikator status, role, dan avatar inisial otomatis":
    "Status indicators, roles, and automatically generated initial avatars",
  Primary: "Primary",
  Secondary: "Secondary",
  Outline: "Outline",
  Ghost: "Ghost",
  Danger: "Danger",
  Loading: "Loading",
  Small: "Small",
  Default: "Default",
  Success: "Success",
  Warning: "Warning",
  Info: "Info",
  "Form Controls": "Form Controls",
  "Input, Select, Textarea, dan Switch dengan state validasi":
    "Input, select, textarea, and switch controls with validation states",
  "Input dengan Ikon": "Input with Icon",
  "nama@contoh.com": "name@example.com",
  "nama@perusahaan.com": "name@company.com",
  "Mendukung pesan bantuan (hint) dan error.":
    "Supports helper text and error messages.",
  "Select Pilihan": "Select Option",
  "Opsi Pertama": "First Option",
  "Opsi Kedua": "Second Option",
  "Tulis deskripsi...": "Write a description...",
  "Switch Toggle": "Toggle Switch",
  "Komponen toggle aksesibel": "Accessible toggle component",
  "Tabs, Modal, Skeleton & EmptyState":
    "Tabs, Modal, Skeleton & Empty State",
  "Komponen navigasi konten dan feedback visual":
    "Content navigation and visual feedback components",
  "Tab Satu": "Tab One",
  "Empty State": "Empty State",
  "Klik tombol di bawah untuk membuka komponen Modal dialog.":
    "Click the button below to open the modal dialog.",
  "Buka Modal Contoh": "Open Example Modal",
  "Contoh tampilan empty state saat tidak ada hasil.":
    "Example empty state shown when there are no results.",
  "Contoh Modal Reusable": "Reusable Modal Example",
  "Mendukung tombol Escape dan backdrop click.":
    "Supports the Escape key and backdrop clicks.",
  "Komponen Modal ini dapat digunakan ulang untuk form create/edit atau pratinjau detail di seluruh halaman aplikasi.":
    "This modal can be reused for create/edit forms or detail previews throughout the app.",
  Tutup: "Close",
  "Login berhasil": "Login successful",
  "Tidak dapat terhubung ke server.": "Unable to connect to the server.",
  "Masuk ke Akun": "Sign In",
  "Gunakan email dan password terdaftar untuk mengakses panel admin.":
    "Use your registered email and password to access the admin panel.",
  Password: "Password",
  Masuk: "Sign In",
  "Akun Demo (Seed):": "Demo Accounts (Seed):",
  Email: "Email",
  "Belum punya akun?": "Don't have an account?",
  "Daftar sekarang": "Register now",
  "Registrasi berhasil": "Registration successful",
  "Akun Anda telah aktif.": "Your account is now active.",
  "Buat Akun Baru": "Create a New Account",
  "Isi data di bawah untuk mendaftar dengan role default sistem.":
    "Complete the form below to register with the system's default role.",
  Daftar: "Register",
  "Sudah memiliki akun?": "Already have an account?",
  "Masuk di sini": "Sign in here",
  "Admin Template": "Admin Template",
  "Berhasil keluar dari sesi.": "You have signed out.",
  "Gagal logout.": "Failed to sign out.",
  Keluar: "Sign Out",
  "Mode pemeliharaan sedang aktif. Hanya administrator yang dapat mengubah konfigurasi.":
    "Maintenance mode is active. Only administrators can change settings.",
  "Perluas Sidebar": "Expand Sidebar",
  "Kecilkan Sidebar": "Collapse Sidebar",
  "Ganti Tema": "Toggle Theme",
  "Tidak ada data": "No data",
  "Belum ada entri yang cocok dengan filter Anda.":
    "No entries match your filters.",
  "Halaman {page} dari {totalPages}": "Page {page} of {totalPages}",
  "Baris per halaman": "Rows per page",
  "{count} total entri": "{count} total entries",
  Sebelumnya: "Previous",
  Berikutnya: "Next",
  "Ya, Hapus": "Yes, Delete",
  "Pilih bahasa": "Select language",
  "Nama Aplikasi": "Application Name",
  "Deskripsi Aplikasi": "Application Description",
  "Email Dukungan": "Support Email",
  "Izinkan Registrasi Mandiri": "Allow Self-Registration",
  "Mode Pemeliharaan": "Maintenance Mode",
  "Role Default Pendaftar": "Default Registration Role",
  "Baris per Halaman": "Rows per Page",
  "Tema Aksen Utama": "Primary Accent Color",
  dashboard: "Dashboard",
  general: "General",
  security: "Security",
  appearance: "Appearance",
  users: "Users",
  roles: "Roles",
  data: "Data",
  settings: "Settings",
  audit: "Audit",
  "Akses penuh ke seluruh modul dan konfigurasi sistem":
    "Full access to all modules and system settings",
  "Mengelola operasional data dan memantau pengguna serta audit log":
    "Manage data operations and monitor users and audit logs",
  "Akses standar untuk melihat dan memperbarui data operasional":
    "Standard access to view and update operational data",
  "Lihat Dashboard": "View Dashboard",
  "Lihat Pengguna": "View Users",
  "Melihat daftar dan detail pengguna": "View user lists and details",
  "Membuat akun pengguna baru": "Create new user accounts",
  "Ubah Pengguna": "Update Users",
  "Mengubah data, status, dan role pengguna": "Update user details, status, and roles",
  "Menghapus akun pengguna": "Delete user accounts",
  "Lihat Role & Permission": "View Roles & Permissions",
  "Melihat daftar role dan matriks permission": "View roles and permission matrix",
  "Kelola Role & Permission": "Manage Roles & Permissions",
  "Membuat, mengubah, menghapus role dan mengatur hak akses":
    "Create, update, and delete roles and manage access",
  "Lihat Manajemen Data": "View Data Management",
  "Melihat data master dan mengekspor laporan": "View data and export reports",
  "Menambahkan entri data baru": "Add new data entries",
  "Ubah Data": "Update Data",
  "Memperbarui entri data yang ada": "Update existing data entries",
  "Hapus Data": "Delete Data",
  "Menghapus entri data": "Delete data entries",
  "Lihat Konfigurasi": "View Settings",
  "Melihat konfigurasi aplikasi": "View application settings",
  "Ubah Konfigurasi": "Update Settings",
  "Mengubah pengaturan global aplikasi": "Update global application settings",
  "Lihat Audit Log": "View Audit Log",
  "Melihat catatan aktivitas sistem": "View system activity records",
  "Template Aplikasi Web Modern dengan Next.js, TypeScript, PostgreSQL & Prisma":
    "Modern Web Application Template with Next.js, TypeScript, PostgreSQL & Prisma",
  "Format email tidak valid": "Invalid email format",
  "Password minimal 6 karakter": "Password must be at least 6 characters",
  "Nama minimal 2 karakter": "Name must be at least 2 characters",
  "Role wajib dipilih": "A role is required",
  "Password baru minimal 6 karakter":
    "New password must be at least 6 characters",
  "Nama role minimal 2 karakter": "Role name must be at least 2 characters",
  "Kode minimal 2 karakter": "Code must be at least 2 characters",
  "Kategori wajib diisi": "Category is required",
  "Nilai tidak boleh negatif": "Amount cannot be negative",
  "Endpoint tidak ditemukan.": "Endpoint not found.",
  "Terjadi kesalahan internal pada server.": "An internal server error occurred.",
  "Sesi tidak valid atau telah berakhir. Silakan login kembali.":
    "Your session is invalid or has expired. Please sign in again.",
  "Email atau password salah.": "Incorrect email or password.",
  "Registrasi pengguna baru sedang dinonaktifkan oleh admin.":
    "New user registration has been disabled by an administrator.",
  "Email sudah terdaftar.": "This email is already registered.",
  "Role default belum tersedia. Jalankan seed database terlebih dahulu.":
    "The default role is unavailable. Run the database seed first.",
  "Pilih minimal satu data untuk dihapus.": "Select at least one item to delete.",
  "Data tidak ditemukan.": "Data not found.",
  "Data berhasil dihapus.": "Data deleted successfully.",
  "Masukkan password saat ini untuk mengganti password.":
    "Enter your current password to change your password.",
  "Pengguna tidak ditemukan.": "User not found.",
  "Password saat ini tidak sesuai.": "The current password is incorrect.",
  "Nama role sudah digunakan.": "This role name is already in use.",
  "Role tidak ditemukan.": "Role not found.",
  "Role dan permission berhasil diperbarui.":
    "Role and permissions updated successfully.",
  "Role sistem bawaan tidak boleh dihapus.":
    "Built-in system roles cannot be deleted.",
  "Role berhasil dihapus.": "Role deleted successfully.",
  "Email sudah digunakan pengguna lain.":
    "This email is already used by another user.",
  "Anda tidak dapat menonaktifkan akun sendiri.":
    "You cannot deactivate your own account.",
  "Anda tidak dapat menghapus akun Anda sendiri.":
    "You cannot delete your own account.",
  "Pengguna berhasil dihapus.": "User deleted successfully.",
  "Konfigurasi berhasil disimpan.": "Settings saved successfully.",
  "Nama brand yang ditampilkan pada sidebar, header, dan halaman login.":
    "Brand name shown in the sidebar, header, and sign-in page.",
  "Deskripsi singkat aplikasi untuk metadata dan halaman autentikasi.":
    "Short app description used in metadata and authentication pages.",
  "Alamat email kontak bantuan teknis bagi pengguna.":
    "Support contact email for users.",
  "Aktifkan atau nonaktifkan halaman pendaftaran akun baru.":
    "Enable or disable the new account registration page.",
  "Tampilkan banner pemeliharaan bagi pengguna non-admin.":
    "Show a maintenance banner to non-admin users.",
  "Role otomatis yang diberikan saat pengguna mendaftar mandiri.":
    "Role automatically assigned when a user registers.",
  "Jumlah baris default pada tabel manajemen data dan pengguna.":
    "Default number of rows in data and user tables.",
  "Warna aksen utama antarmuka (indigo, emerald, sky, rose).":
    "Primary interface accent color (indigo, emerald, sky, rose).",
  "ACTIVE": "Active",
  "INACTIVE": "Inactive",
  "SUSPENDED": "Suspended",
  "INVITED": "Invited",
  "DRAFT": "Draft",
  "ARCHIVED": "Archived",
  "Contoh Halaman": "Example Pages",
  "Contoh Halaman Sistem": "System Example Pages",
  "Pratinjau halaman status seperti error, tidak punya akses (403), tidak ditemukan (404), dan pemeliharaan.":
    "Preview status pages such as error, forbidden (403), not found (404), and maintenance.",
  "Buka Pratinjau": "Open Preview",
  "Tidak Punya Akses (Forbidden)": "Access Denied (Forbidden)",
  "Ditampilkan ketika pengguna mencoba membuka halaman atau fitur yang tidak sesuai dengan permission role-nya.":
    "Displayed when a user tries to access a page or feature without the required role permission.",
  "Halaman Tidak Ditemukan (Not Found)": "Page Not Found",
  "Ditampilkan otomatis oleh Next.js (not-found.tsx) ketika URL yang diakses tidak terdaftar.":
    "Displayed automatically by Next.js (not-found.tsx) when the requested URL does not exist.",
  "Error Halaman (Error Boundary)": "Page Error (Error Boundary)",
  "Simulasi tampilan Global Error Boundary (error.tsx) saat terjadi kesalahan runtime yang tidak terduga.":
    "Simulates the Global Error Boundary (error.tsx) when an unexpected runtime error occurs.",
  "Halaman informasi ketika sistem sedang menjalani pembaruan atau perbaikan terjadwal.":
    "Information page shown when the system is undergoing scheduled updates or maintenance.",
  "Segera Hadir (Dalam Pengembangan)": "Coming Soon (In Development)",
  "Placeholder halaman untuk modul atau fitur baru yang belum siap dirilis.":
    "Placeholder page for upcoming modules or features that are not yet ready for release.",
  "Error 403": "Error 403",
  "Akses Ditolak": "Access Denied",
  "Anda tidak memiliki izin (permission) untuk mengakses halaman atau fitur ini. Hubungi administrator jika Anda merasa ini adalah kesalahan.":
    "You do not have permission to access this page or feature. Contact an administrator if you believe this is a mistake.",
  "Error 404": "Error 404",
  "Halaman Tidak Ditemukan": "Page Not Found",
  "Halaman yang Anda cari tidak tersedia, telah dipindahkan, atau alamat URL-nya salah.":
    "The page you are looking for is unavailable, has been moved, or the URL is incorrect.",
  "Maintenance": "Maintenance",
  "Sedang Dalam Pemeliharaan": "Under Maintenance",
  "Sistem sedang menjalani pembaruan terjadwal untuk meningkatkan performa dan keamanan. Silakan kembali beberapa saat lagi.":
    "The system is undergoing scheduled updates to improve performance and security. Please check back shortly.",
  "Segera Hadir": "Coming Soon",
  "Fitur Sedang Dikembangkan": "Feature Under Development",
  "Halaman atau modul ini sedang dalam tahap pengembangan dan akan segera tersedia pada pembaruan berikutnya.":
    "This page or module is currently under development and will be available in an upcoming update.",
  "Ups, Ada Masalah Teknis": "Oops, Something Went Wrong",
  "Terjadi kesalahan yang tidak terduga saat memuat halaman ini.":
    "An unexpected error occurred while loading this page.",
  "Coba Lagi": "Try Again",
  "Ke Dashboard": "Go to Dashboard",
  "Halaman Login": "Login Page",
  "Daftar Contoh Halaman": "Example Pages List",
  "Simulasi Error Halaman": "Page Error Simulation",
  "Uji tampilan Global Error Boundary (error.tsx) dengan memicu error runtime secara aman.":
    "Test the Global Error Boundary (error.tsx) by safely triggering a runtime error.",
  "Kembali": "Back",
  "Trigger Error Boundary": "Trigger Error Boundary",
  "Klik tombol di bawah untuk melempar error di React dan melihat tampilan halaman error kustom aplikasi.":
    "Click the button below to throw a React error and preview the custom application error page.",
  "Picu Error Halaman (500)": "Trigger Page Error (500)",
  "Simulasi error halaman (Error Boundary) berhasil dipicu.":
    "Page error simulation (Error Boundary) triggered successfully.",
  "LOW": "Low",
  "MEDIUM": "Medium",
  "HIGH": "High",
  "CRITICAL": "Critical",
};

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (text: string, values?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("id");

  useEffect(() => {
    const saved = window.localStorage.getItem("app-language");
    if (saved === "id" || saved === "en") {
      setLanguageState(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    window.localStorage.setItem("app-language", language);
  }, [language]);

  const setLanguage = useCallback(
    (next: Language) => setLanguageState(next),
    []
  );
  const t = useCallback(
    (text: string, values?: Record<string, string | number>) => {
      const translated =
        language === "en" ? englishTranslations[text] ?? text : text;
      return translated.replace(/\{(\w+)\}/g, (match, key: string) =>
        values && key in values ? String(values[key]) : match
      );
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
