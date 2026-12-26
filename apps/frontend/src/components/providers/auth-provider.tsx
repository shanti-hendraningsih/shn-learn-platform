"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { clearAccessToken, getAccessToken } from "@/lib/auth-storage";
import { DEFAULT_PUBLIC_SETTINGS } from "@/lib/default-settings";
import type { AuthUser, PublicAppSettings } from "@/types";

interface AuthContextValue {
  user: AuthUser;
  settings: PublicAppSettings;
  can: (permission: string) => boolean;
  canAny: (permissions: string[]) => boolean;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [settings, setSettings] = useState<PublicAppSettings>(
    DEFAULT_PUBLIC_SETTINGS
  );
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`);
      return;
    }

    try {
      const [meRes, settingsRes] = await Promise.all([
        apiFetch<{ user: AuthUser }>("/auth/me"),
        apiFetch<{ data: PublicAppSettings }>("/settings/public", {
          skipAuth: true,
        }).catch(() => ({ data: DEFAULT_PUBLIC_SETTINGS })),
      ]);

      setUser(meRes.user);
      setSettings(settingsRes.data ?? DEFAULT_PUBLIC_SETTINGS);
    } catch {
      clearAccessToken();
      setUser(null);
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`);
    } finally {
      setLoading(false);
    }
  }, [pathname, router]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const can = useCallback(
    (permission: string) => {
      if (!user) return false;
      if (user.role.slug === "super-admin") return true;
      return user.permissions.includes(permission);
    },
    [user]
  );

  const canAny = useCallback(
    (permissions: string[]) => {
      if (!user) return false;
      if (user.role.slug === "super-admin") return true;
      return permissions.some((p) => user.permissions.includes(p));
    },
    [user]
  );

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      // ignore network error on logout
    } finally {
      clearAccessToken();
      setUser(null);
      router.replace("/login");
    }
  }, [router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Memuat sesi pengguna...
          </p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{ user, settings, can, canAny, refreshAuth: loadSession, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
