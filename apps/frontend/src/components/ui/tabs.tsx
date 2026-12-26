"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  items: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  variant?: "default" | "pills" | "underline";
  className?: string;
}

const containerVariants: Record<NonNullable<TabsProps["variant"]>, string> = {
  default: "inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1",
  pills: "inline-flex flex-wrap items-center gap-1",
  underline: "flex w-full flex-wrap gap-4 border-b border-slate-200 dark:border-slate-800",
};

const buttonVariants: Record<
  NonNullable<TabsProps["variant"]>,
  { base: string; active: string; inactive: string }
> = {
  default: {
    base: "rounded-lg px-3.5 py-2",
    active: "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs",
    inactive: "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200",
  },
  pills: {
    base: "rounded-full px-3.5 py-2",
    active: "bg-indigo-600 text-white shadow-xs",
    inactive: "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
  },
  underline: {
    base: "rounded-none border-b-2 px-1 py-2.5",
    active: "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400",
    inactive: "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200",
  },
};

export function Tabs({
  items,
  activeTab,
  onChange,
  variant = "default",
  className,
}: TabsProps) {
  const styles = buttonVariants[variant];

  return (
    <div
      className={cn(containerVariants[variant], className)}
    >
      {items.map((item) => {
        const active = item.id === activeTab;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex items-center gap-2 text-sm font-medium transition-all cursor-pointer",
              styles.base,
              active ? styles.active : styles.inactive
            )}
          >
            {item.icon}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
