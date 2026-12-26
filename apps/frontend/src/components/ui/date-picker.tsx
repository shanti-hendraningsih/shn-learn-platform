"use client";

import React, { useId } from "react";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DatePickerProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "value" | "onChange"
  > {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
}

export function DatePicker({
  label,
  value,
  onChange,
  hint,
  error,
  id,
  className,
  ...props
}: DatePickerProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = error || hint ? `${inputId}-message` : undefined;

  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-slate-700 dark:text-slate-200"
      >
        {label}
      </label>
      <div className="relative">
        <input
          {...props}
          id={inputId}
          type="date"
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={messageId}
          onChange={(event) => onChange(event.currentTarget.value)}
          className={cn(
            "block h-10 w-full appearance-none rounded-lg border bg-white px-3 py-2 pr-10 text-sm text-slate-900 scheme-light",
            "focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30",
            "disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-950 dark:text-slate-100 dark:scheme-dark",
            "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-10 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0",
            error
              ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/30"
              : "border-slate-300 dark:border-slate-700",
            className
          )}
        />
        <CalendarDays
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
        />
      </div>
      {(error || hint) && (
        <p
          id={messageId}
          className={cn(
            "text-xs",
            error ? "text-rose-500" : "text-slate-500 dark:text-slate-400"
          )}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
