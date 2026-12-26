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
    | "UserCog";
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
        badge: "Kit",
      },
      {
        title: "Contoh Halaman",
        href: "/pages",
        icon: "Files",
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
