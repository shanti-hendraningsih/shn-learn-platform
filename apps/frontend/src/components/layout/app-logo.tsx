"use client";

import React from "react";
import { APP_CONFIG } from "@/config/app";
import { cn } from "@/lib/utils";

interface AppLogoProps {
  /** Nama aplikasi dinamis (mis. dari settings) untuk fallback inisial dan alt text */
  name?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses: Record<NonNullable<AppLogoProps["size"]>, string> = {
  sm: "h-8 w-8 rounded-lg text-xs",
  md: "h-9 w-9 rounded-xl text-sm",
  lg: "h-12 w-12 rounded-2xl text-lg shadow-lg shadow-indigo-500/25",
};

/**
 * Menampilkan logo aplikasi dari APP_CONFIG.logo, atau fallback inisial nama aplikasi.
 */
export function AppLogo({ name, size = "md", className }: AppLogoProps) {
  const displayName = name || APP_CONFIG.name;
  const fallbackInitials =
    APP_CONFIG.shortName || displayName.slice(0, 2).toUpperCase();

  if (APP_CONFIG.logo.src) {
    return (
      <img
        src={APP_CONFIG.logo.src}
        alt={APP_CONFIG.logo.alt || displayName}
        className={cn(
          "shrink-0 object-contain shadow-sm",
          sizeClasses[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center bg-indigo-600 font-bold text-white shadow-sm",
        sizeClasses[size],
        className
      )}
    >
      {fallbackInitials}
    </div>
  );
}
