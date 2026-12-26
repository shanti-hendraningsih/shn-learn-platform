# Konsep relasi sistem bimbel

## ERD

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ USERS : has
    ORGANIZATIONS ||--o{ STUDENTS : owns
    ORGANIZATIONS ||--o{ TUTORS : employs
    ORGANIZATIONS ||--o{ COURSES : offers
    ORGANIZATIONS ||--o{ SUBJECTS : defines
    ORGANIZATIONS ||--o{ CLASSES : manages
    USERS o|--o| STUDENTS : student_account
    USERS o|--o| TUTORS : tutor_account
    COURSES ||--o{ CLASSES : provides
    SUBJECTS o|--o{ CLASSES : categorizes
    TUTORS o|--o{ CLASSES : teaches
    STUDENTS ||--o{ ENROLLMENTS : registers
    CLASSES ||--o{ ENROLLMENTS : contains
    CLASSES ||--o{ SCHEDULES : has
    STUDENTS ||--o{ INVOICES : receives
    ENROLLMENTS o|--o| INVOICES : billed_by
    INVOICES ||--o{ PAYMENTS : paid_by
    ENROLLMENTS ||--o{ ATTENDANCE_RECORDS : tracks
    USERS o|--o{ ATTENDANCE_RECORDS : records
```

## Fungsi entitas

| Entitas | Fungsi |
| --- | --- |
| Organizations | Lembaga bimbel dan kontaknya. Menjadi pemilik data akademik. |
| Users | Akun login staf, tutor, dan siswa. Role menentukan halaman dan permission. |
| Students | Profil siswa; `userId` menghubungkan profil ke akun portal siswa. |
| Tutors | Profil pengajar dan keahlian. |
| Subjects | Kategori pelajaran seperti Matematika atau Bahasa Inggris. |
| Courses | Paket/program belajar, jenjang, biaya, dan durasi. |
| Classes | Rombongan belajar dari satu program, dengan tutor dan mata pelajaran. |
| Enrollments | Hubungan siswa dan kelas; satu siswa dapat mengambil banyak kelas. |
| Schedules | Hari, jam, ruang, serta rentang aktif jadwal sebuah kelas. |
| Attendance | Status kehadiran per siswa per tanggal sesi; terkait ke pendaftaran aktif. |
| Invoices | Tagihan siswa, opsional ditautkan ke pendaftaran kelas. |
| Payments | Pembayaran satu tagihan; satu tagihan dapat dibayar beberapa kali. |

## Contoh data seed

Seed membuat satu organisasi **Bimbel Cerdas Nusantara**, satu siswa demo, satu tutor, satu program Matematika kelas 11, satu kelas aktif, dua jadwal mingguan, satu pendaftaran, satu tagihan, satu pembayaran sebagian, dan riwayat absensi.

Contoh ini menggunakan satu organisasi. Relasi organisasi sudah ada di model data; penyaringan operasional multi-organisasi pada CRUD admin menjadi tahap berikutnya.

| Jenis | Contoh |
| --- | --- |
| Siswa | Nadia Putri · `STD-2026-001` · SMA Negeri 8 Jakarta · kelas 11 |
| Program | Matematika Intensif Kelas 11 · 12 minggu · Rp450.000 |
| Kelas | `KLS-MAT-11A` · Tutor Dimas Pratama |
| Jadwal | Senin dan Rabu · 16.00–17.30 · Ruang A |
| Pendaftaran | `ENR-2026-001` · diskon Rp50.000 |
| Tagihan | `INV-2026-001` · Rp400.000 · sudah dibayar Rp250.000 |
| Absensi | Hadir pada 23 Desember 2026 |

Akun siswa lokal: `siswa.demo@bimbelcerdas.test` / `Siswa123!`.
Contoh akun tutor: `dimas.tutor@bimbelcerdas.test` / `Tutor123!`.

## Portal siswa dan tutor

Setelah login dengan role Siswa, akun diarahkan ke `/student`. Portal hanya mengambil Student yang terhubung dengan `User.id` milik sesi itu. Halamannya menampilkan:

- kartu ringkasan kelas aktif dan kehadiran;
- kelas, mata pelajaran, dan tutor;
- jadwal rutin per kelas;
- 12 catatan absensi terbaru;

Modul invoice dan pembayaran tetap tersimpan di model database, tetapi disembunyikan dari tampilan portal siswa untuk tahap ini.

Menu **Penjadwalan** pada panel admin menyediakan CRUD jadwal rutin per kelas: hari, jam mulai/selesai, ruang, dan rentang berlakunya jadwal.

Setelah login dengan role Tutor, akun diarahkan ke `/tutor`. Portal tutor hanya mengambil profil tutor yang terhubung dengan user tersebut. Halaman menampilkan kartu kelas ajar, jadwal setiap kelas, serta roster siswa aktif. Endpoint-nya `GET /api/tutor-portal`.

Endpoint portal: `GET /api/student-portal`. Role siswa hanya memiliki permission `student.portal`, sehingga tidak mendapat akses ke data siswa lain atau dashboard staf.
