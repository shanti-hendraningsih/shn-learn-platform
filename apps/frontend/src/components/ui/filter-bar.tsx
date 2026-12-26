"use client";

import { RotateCcw } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, type SelectOption } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type FilterDefinition =
  | {
      key: string;
      label: string;
      type: "text";
      placeholder?: string;
    }
  | {
      key: string;
      label: string;
      type: "select";
      placeholder?: string;
      options: SelectOption[];
    };

interface FilterBarProps {
  filters: FilterDefinition[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onReset?: () => void;
  className?: string;
}

export function FilterBar({
  filters,
  values,
  onChange,
  onReset,
  className,
}: FilterBarProps) {
  const { t } = useLanguage();
  const hasActiveFilters = filters.some((filter) => values[filter.key]);

  const resetFilters = () => {
    if (onReset) {
      onReset();
      return;
    }
    filters.forEach((filter) => onChange(filter.key, ""));
  };

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap gap-2">
        {filters.map((filter) =>
          filter.type === "text" ? (
            <div key={filter.key} className="min-w-[160px] flex-1">
              <Input
                id={`filter-${filter.key}`}
                aria-label={t(filter.label)}
                placeholder={
                  filter.placeholder ? t(filter.placeholder) : t(filter.label)
                }
                value={values[filter.key] ?? ""}
                onChange={(event) => onChange(filter.key, event.target.value)}
                className="h-9 text-xs"
              />
            </div>
          ) : (
            <div key={filter.key} className="min-w-[160px] flex-1">
              <Select
                id={`filter-${filter.key}`}
                aria-label={t(filter.label)}
                placeholder={
                  filter.placeholder ? t(filter.placeholder) : t(filter.label)
                }
                options={filter.options.map((option) => ({
                  ...option,
                  label: t(option.label),
                }))}
                value={values[filter.key] ?? ""}
                onChange={(event) => onChange(filter.key, event.target.value)}
                className="h-9 py-1.5 text-xs"
              />
            </div>
          )
        )}
      </div>
      {hasActiveFilters && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={resetFilters}
          aria-label={t("Atur Ulang Filter")}
          title={t("Atur Ulang Filter")}
          className="self-start sm:self-auto"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
