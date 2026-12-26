"use client";

import React, { useId } from "react";

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

export interface RadioGroupProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: RadioOption[];
  label: string;
  disabled?: boolean;
}

export function RadioGroup({
  name,
  value,
  onChange,
  options,
  label,
  disabled,
}: RadioGroupProps) {
  const groupId = useId();

  return (
    <fieldset disabled={disabled} className="space-y-2">
      <legend className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </legend>
      {options.map((option, index) => {
        const inputId = `${groupId}-${index}`;
        return (
          <label
            key={option.value}
            htmlFor={inputId}
            className="flex items-start gap-3"
          >
            <input
              id={inputId}
              name={name}
              type="radio"
              value={option.value}
              checked={value === option.value}
              onChange={(event) => onChange(event.currentTarget.value)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed dark:focus-visible:ring-offset-slate-950"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                {option.label}
              </span>
              {option.description && (
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  {option.description}
                </span>
              )}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
