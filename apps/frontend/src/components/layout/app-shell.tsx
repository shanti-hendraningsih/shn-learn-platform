"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Component,
  Database,
  Files,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Settings2,
  ShieldCheck,
  Sun,
  UserCog,
  UserRound,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { NAVIGATION_GROUPS, type NavItem } from "@/config/navigation";
import { APP_CONFIG } from "@/config/app";
import { useAuth } from "@/components/providers/auth-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { useToast } from "@/components/providers/toast-provider";
import { Avatar, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";
import { applyThemeAccent } from "@/lib/theme-accent";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { AppLogo } from "@/components/layout/app-logo";

const iconMap: Record<NavItem["icon"], React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Database,
  Users,
  ShieldCheck,
  Activity,
  CalendarDays,
  Settings,
  Component,
  Files,
  UserCog,
};

function formatBreadcrumbSegment(segment: string) {
  const isIdentifier =
    /^\d+$/.test(segment) ||
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      segment
    );
  if (isIdentifier) return "Detail";
  return segment
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, settings, can, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    applyThemeAccent(settings.primary_accent);
  }, [settings.primary_accent]);

  const visibleGroups = NAVIGATION_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => !item.hidden && (!item.permission || can(item.permission))
    ),
  })).filter((group) => group.items.length > 0);

  const activeRoute = NAVIGATION_GROUPS.flatMap((group) =>
    group.items
      .filter((item) => !item.permission || can(item.permission))
      .map((item) => ({
        ...item,
        groupLabel: group.label,
        groupHref: group.href,
      }))
  )
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (item) => pathname === item.href || pathname.startsWith(item.href + "/")
    );
  const breadcrumbItems = activeRoute
    ? [
        { label: activeRoute.groupLabel, href: activeRoute.groupHref },
        { label: activeRoute.title, href: activeRoute.href },
        ...pathname
          .slice(activeRoute.href.length)
          .split("/")
          .filter(Boolean)
          .map((segment, index, segments) => ({
            label: formatBreadcrumbSegment(segment),
            href: `${activeRoute.href}/${segments.slice(0, index + 1).join("/")}`,
          })),
      ]
    : [{ label: "Dashboard", href: "/dashboard" }];

  useEffect(() => {
    if (!profileMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        !profileMenuRef.current?.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast({ type: "info", title: t("Berhasil keluar dari sesi.") });
    } catch {
      toast({ type: "error", title: t("Gagal logout.") });
    } finally {
      setLoggingOut(false);
    }
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4">
          <Link href={user.role.slug === "student" ? "/student" : user.role.slug === "tutor" ? "/tutor" : "/dashboard"} className="flex items-center gap-2.5 overflow-hidden">
            <AppLogo name={settings.site_name} size="md" />
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                  {settings.site_name || APP_CONFIG.name}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {t(APP_CONFIG.tagline)}
                </p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-6 p-3">
          {visibleGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed && (
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {t(group.label)}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = iconMap[item.icon];
                const isActive =
                  pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? t(item.title) : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                      isActive
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={cn(
                          "h-4.5 w-4.5 shrink-0",
                          isActive
                            ? "text-indigo-600 dark:text-indigo-400"
                            : "text-slate-400 dark:text-slate-500"
                        )}
                      />
                      {!collapsed && <span className="truncate">{t(item.title)}</span>}
                    </div>
                    {!collapsed && item.badge && (
                      <Badge variant="primary" className="text-[10px] px-1.5 py-0">
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-200",
          collapsed ? "w-20" : "w-64"
        )}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 w-68 max-w-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Maintenance Banner */}
        {settings.maintenance_mode && (
          <div className="flex items-center justify-center gap-2 bg-amber-500/15 border-b border-amber-500/30 px-4 py-2 text-xs font-medium text-amber-800 dark:text-amber-300">
            <Wrench className="h-3.5 w-3.5" />
            {t("Mode pemeliharaan sedang aktif. Hanya administrator yang dapat mengubah konfigurasi.")}
          </div>
        )}

        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link
              href="/dashboard"
              className="lg:hidden flex items-center"
              aria-label={settings.site_name || APP_CONFIG.name}
            >
              <AppLogo name={settings.site_name} size="sm" />
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:inline-flex rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
              title={t(collapsed ? "Perluas Sidebar" : "Kecilkan Sidebar")}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4.5 w-4.5" />
              ) : (
                <PanelLeftClose className="h-4.5 w-4.5" />
              )}
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              {breadcrumbItems.map((item, index) => {
                const isLast = index === breadcrumbItems.length - 1;
                return (
                  <React.Fragment key={`${item.href}-${index}`}>
                    {index > 0 && (
                      <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    {isLast ? (
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {t(item.label)}
                      </span>
                    ) : (
                      <Link
                        href={item.href}
                        className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                      >
                        {t(item.label)}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              title={t("Ganti Tema")}
              aria-label={t("Ganti Tema")}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-4.5 w-4.5 text-amber-400" />
              ) : (
                <Moon className="h-4.5 w-4.5" />
              )}
            </button>
            <LanguageSwitcher />
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                id="profile-menu-trigger"
                aria-label={`${t("Profil Saya")}: ${user.name}`}
                aria-expanded={profileMenuOpen}
                aria-controls="profile-menu"
                onClick={() => setProfileMenuOpen((open) => !open)}
                className="inline-flex min-w-0 items-center gap-2 rounded-xl px-1.5 py-1 text-left text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Avatar name={user.name} src={user.avatarUrl} size="sm" />
                <span className="flex min-w-0 max-w-[35vw] flex-col sm:max-w-[220px]">
                  <span className="break-words text-xs font-semibold leading-4">
                    {user.name}
                  </span>
                  <span className="truncate text-[10px] leading-3 text-slate-500 dark:text-slate-400">
                    {user.role.name}
                  </span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </button>
              {profileMenuOpen && (
                <div
                  id="profile-menu"
                  aria-labelledby="profile-menu-trigger"
                  className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900"
                >
                  <Link
                    href="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <UserRound className="h-4 w-4 text-slate-400" />
                    {t("Profil Saya")}
                  </Link>
                  <Link
                    href="/profile/settings"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Settings2 className="h-4 w-4 text-slate-400" />
                    {t("Pengaturan Akun")}
                  </Link>
                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      handleLogout();
                    }}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                    {t("Keluar")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
