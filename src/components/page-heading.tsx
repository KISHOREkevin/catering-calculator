"use client";

import { useLanguage } from "./language-provider";

export function PageHeading({
  section,
  titleKey,
  subtitleKey,
  large = false,
  className = "",
}: {
  section: "dashboard" | "ingredients" | "foods" | "calculator" | "events";
  titleKey: string;
  subtitleKey: string;
  large?: boolean;
  className?: string;
}) {
  const { t } = useLanguage();
  const group = t[section] as Record<string, string>;
  return (
    <div className={className}>
      <h1
        className={
          large
            ? "text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900"
            : "text-2xl font-bold tracking-tight text-zinc-900"
        }
      >
        {group[titleKey]}
      </h1>
      <p className="text-sm text-zinc-600 mt-1">{group[subtitleKey]}</p>
    </div>
  );
}
