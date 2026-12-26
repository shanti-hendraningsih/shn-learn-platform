"use client";

import React from "react";
import { DatePicker } from "@/components/ui/date-picker";

export interface DateRangePickerProps {
  label: string;
  startLabel: string;
  endLabel: string;
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export function DateRangePicker({
  label,
  startLabel,
  endLabel,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  error,
  disabled,
}: DateRangePickerProps) {
  return (
    <fieldset className="space-y-2" disabled={disabled}>
      <legend className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        <DatePicker
          label={startLabel}
          value={startDate}
          onChange={onStartDateChange}
          disabled={disabled}
        />
        <DatePicker
          label={endLabel}
          value={endDate}
          min={startDate || undefined}
          onChange={onEndDateChange}
          error={error}
          disabled={disabled}
        />
      </div>
    </fieldset>
  );
}
