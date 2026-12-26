export interface NavItem {
  title: string;
  href: string;
  icon:
    | "LayoutDashboard"
    | "Database"
    | "Users"
    | "ShieldCheck"
    | "Activity"
    | "Settings"
    | "Component"
    | "Files"
    | "UserCog"
    | "CalendarDays";
  permission?: string;
  badge?: string;
  hidden?: boolean;
}

export interface NavGroup {
  label: string;
  href: string;
  items: NavItem[];
}

export const NAVIGATION_GROUPS: NavGroup[] = [
  {
    label: "Belajar Saya",
    href: "/student",
    items: [
      { title: "Portal Siswa", href: "/student", icon: "LayoutDashboard", permission: "student.portal" },
    ],
  },
  {
    label: "Area Tutor",
    href: "/tutor",
    items: [
      { title: "Portal Tutor", href: "/tutor", icon: "Users", permission: "tutor.portal" },
    ],
  },
  {
    label: "Akademik Bimbel",
    href: "/students",
    items: [
      { title: "Siswa", href: "/students", icon: "Users", permission: "students.read" },
      { title: "Tutor", href: "/tutors", icon: "Users", permission: "tutors.read" },
      { title: "Program Belajar", href: "/courses", icon: "Database", permission: "courses.read" },
      { title: "Kelas", href: "/classes", icon: "Component", permission: "classes.read" },
      { title: "Pendaftaran", href: "/enrollments", icon: "Files", permission: "enrollments.read" },
      { title: "Absensi Siswa", href: "/attendance", icon: "Activity", permission: "attendance.read" },
      { title: "Penjadwalan", href: "/schedules", icon: "CalendarDays", permission: "schedules.read" },
    ],
  },
  {
    label: "Utama",
    href: "/dashboard",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: "LayoutDashboard",
        permission: "dashboard.view",
      },
      {
        title: "Manajemen Data",
        href: "/data",
        icon: "Database",
        permission: "data.read",
      },
    ],
  },
  {
    label: "Akses & Keamanan",
    href: "/users",
    items: [
      {
        title: "Pengguna",
        href: "/users",
        icon: "Users",
        permission: "users.read",
      },
      {
        title: "Role & Permission",
        href: "/roles",
        icon: "ShieldCheck",
        permission: "roles.read",
      },
      {
        title: "Audit Log",
        href: "/audit-logs",
        icon: "Activity",
        permission: "audit.read",
      },
    ],
  },
  {
    label: "Sistem & UI",
    href: "/settings",
    items: [
      {
        title: "Konfigurasi",
        href: "/settings",
        icon: "Settings",
        permission: "settings.read",
      },
      {
        title: "Komponen UI",
        href: "/components",
        icon: "Component",
        permission: "dashboard.view",
        badge: "Kit",
      },
      {
        title: "Contoh Halaman",
        href: "/pages",
        icon: "Files",
        permission: "dashboard.view",
        badge: "Demo",
      },
      {
        title: "Profil Saya",
        href: "/profile",
        icon: "UserCog",
      },
      {
        title: "Pengaturan",
        href: "/profile/settings",
        icon: "Settings",
        hidden: true,
      },
    ],
  },
];
