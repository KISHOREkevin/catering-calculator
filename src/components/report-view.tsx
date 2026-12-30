"use client";

import { useState } from "react";
import {
  Check,
  Download,
  Languages,
  Printer,
  RotateCcw,
  ShoppingBasket,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";
import type { CateringReport } from "@/lib/calculator";
import { cn, escapeCsvCell, formatCurrency, formatDate } from "@/lib/format";
import {
  formatQuantityLocalized,
  formatRateLocalized,
  MESSAGES,
  translateCategory,
  translateItemName,
  type Locale,
} from "@/lib/i18n";
import { useLanguage } from "./language-provider";
import { Badge, Button, Card } from "./ui/primitives";
import { useFeedback } from "./ui/app-feedback";

export function ReportView({
  report,
  title,
  eventDate,
  notes,
  extraActions,
}: {
  report: CateringReport;
  title?: string;
  eventDate?: string | null;
  notes?: string;
  extraActions?: React.ReactNode;
}) {
  const { locale: appLocale } = useLanguage();
  const { toast } = useFeedback();

  // Independent report language override so user can generate/print a Tamil PDF
  // even while using the app in English (or vice versa!).
  const [reportLocaleOverride, setReportLocaleOverride] =
    useState<Locale | null>(null);
  const reportLocale: Locale = reportLocaleOverride ?? appLocale;
  const rt = MESSAGES[reportLocale];

  // Handy market checklist state for checking off bought items on mobile
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());

  function toggleChecked(id: string) {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleExportCsv() {
    const lines: string[] = [];
    // UTF-8 BOM ensures Excel/Sheets renders Tamil script cleanly
    const bom = "\uFEFF";
    lines.push(rt.report.csvHeaders.map(escapeCsvCell).join(","));

    for (const item of report.items) {
      const qty = formatQuantityLocalized(
        item.finalBaseQty,
        item.unitType,
        reportLocale,
      );
      const baseUnit =
        item.unitType === "weight"
          ? reportLocale === "ta"
            ? "கிராம்"
            : "g"
          : item.unitType === "volume"
            ? reportLocale === "ta"
              ? "மி.லி"
              : "ml"
            : reportLocale === "ta"
              ? "எண்"
              : "pcs";
      lines.push(
        [
          translateCategory(item.category, reportLocale),
          translateItemName(item.name, reportLocale, item.nameTa),
          qty.primary,
          item.billableBaseQty.toFixed(2),
          baseUnit,
          formatRateLocalized(
            item.purchasePrice,
            item.purchaseQuantity,
            item.unitType,
            formatCurrency,
            reportLocale,
          ),
          item.estimatedCost.toFixed(2),
        ]
          .map(escapeCsvCell)
          .join(","),
      );
    }

    lines.push("");
    lines.push(
      [rt.report.totalItemsLabel, report.uniqueIngredientCount]
        .map(escapeCsvCell)
        .join(","),
    );
    lines.push(
      [rt.report.grandTotalFull, report.grandTotal.toFixed(2)]
        .map(escapeCsvCell)
        .join(","),
    );

    const blob = new Blob([bom + lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (title ? `${title}-shopping-list` : "shopping-list")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const suffix = reportLocale === "ta" ? "-ta" : "";
    a.href = url;
    a.download = `${slug || "shopping-list"}${suffix}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(rt.report.csvDownloaded);
  }

  return (
    <div
      lang={reportLocale}
      className="space-y-5 print:space-y-3 print-sheet"
    >
      {/* Print-only brand header */}
      <div className="print-only border-b-2 border-teal-700 pb-2.5 mb-3">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-lg font-bold tracking-tight text-zinc-900">
              Cater<span className="text-teal-700">Calc</span>
            </div>
            <div className="text-[10px] text-zinc-500">
              {rt.report.brandSubtitle}
            </div>
          </div>
          <div className="text-right text-[10px] text-zinc-500">
            {rt.report.printedOn}{" "}
            {new Intl.DateTimeFormat(
              reportLocale === "ta" ? "ta-IN" : "en-IN",
              {
                day: "numeric",
                month: "short",
                year: "numeric",
              },
            ).format(new Date())}
          </div>
        </div>
      </div>

      {/* Header & actions */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <h2 className="text-xl print:text-base font-bold text-zinc-900">
              <span className="print:hidden">
                {title || rt.report.defaultTitle}
              </span>
              <span className="hidden print:inline">
                {title || rt.report.printDefaultTitle}
              </span>
            </h2>
            <p className="text-xs print:text-[10px] text-zinc-500 mt-0.5 print:hidden">
              {eventDate ? `${formatDate(eventDate)} · ` : ""}
              {report.guestCount.toLocaleString("en-IN")} {rt.common.guests} ·{" "}
              {report.selectedFoodCount} {rt.common.foods} ·{" "}
              {report.uniqueIngredientCount} {rt.report.ingredientsWord}
              {report.bufferPercent > 0
                ? ` · +${report.bufferPercent}% ${rt.calculator.bufferShort}`
                : ""}
            </p>
            <p className="hidden print:block text-[10px] text-zinc-500 mt-0.5">
              {eventDate ? `${formatDate(eventDate)} · ` : ""}
              {report.uniqueIngredientCount} {rt.report.ingredientsWord}
            </p>
            {notes && (
              <p className="text-xs text-zinc-600 mt-1 italic">{notes}</p>
            )}
          </div>

          {/* Independent Report Language Switcher (English / தமிழ் PDF & CSV) */}
          <div className="no-print flex items-center gap-2 self-start shrink-0">
            <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
              <Languages className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{rt.report.reportLangLabel}:</span>
            </span>
            <div
              role="group"
              aria-label="Report language"
              className="inline-flex items-center rounded-lg border border-[#d6d2c7] bg-zinc-100/90 p-0.5 text-xs font-semibold"
            >
              <button
                type="button"
                onClick={() => setReportLocaleOverride("en")}
                className={cn(
                  "px-2.5 py-1 rounded-md transition-all cursor-pointer",
                  reportLocale === "en"
                    ? "bg-white text-teal-800 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900",
                )}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setReportLocaleOverride("ta")}
                className={cn(
                  "px-2.5 py-1 rounded-md transition-all cursor-pointer",
                  reportLocale === "ta"
                    ? "bg-white text-teal-800 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900",
                )}
              >
                தமிழ்
              </button>
            </div>
          </div>
        </div>

        <div className="no-print grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          {extraActions && (
            <div className="col-span-2 sm:col-span-1 flex [&>*]:w-full sm:[&>*]:w-auto">
              {extraActions}
            </div>
          )}
          <Button variant="secondary" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            {rt.report.exportCsv}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {rt.report.printPdf}
          </Button>
        </div>
      </div>

      {/* KPI Cards (Print shows ONLY Total Items & Total Budget to keep menu/ratios private) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 print-kpi-grid print-avoid-break">
        <Card className="p-3.5 sm:p-4 print:hidden">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>{rt.report.totalGuests}</span>
            <Users className="h-4 w-4 text-teal-700" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-zinc-900 mt-1 tabular-nums">
            {report.guestCount.toLocaleString("en-IN")}
          </div>
          {report.bufferPercent > 0 && (
            <div className="text-[11px] text-amber-700 mt-0.5">
              +{report.bufferPercent}% {rt.report.bufferAdded}
            </div>
          )}
        </Card>

        <Card className="p-3.5 sm:p-4 print:hidden">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>{rt.report.selectedFoods}</span>
            <Utensils className="h-4 w-4 text-teal-700" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-zinc-900 mt-1 tabular-nums">
            {report.selectedFoodCount}
          </div>
          <div className="text-[11px] text-zinc-500 mt-0.5">
            {report.uniqueIngredientCount} {rt.report.ingredientsWord}
          </div>
        </Card>

        <Card className="hidden print:block print:p-2.5 print-card">
          <div className="flex items-center justify-between text-[10px] text-zinc-500">
            <span>{rt.report.totalItemsLabel}</span>
            <ShoppingBasket className="h-3.5 w-3.5 text-teal-700" />
          </div>
          <div className="text-base font-bold text-zinc-900 mt-1 tabular-nums">
            {report.uniqueIngredientCount}
          </div>
          <div className="text-[9px] text-zinc-500 mt-0.5">
            {rt.report.ingredientsWord}
          </div>
        </Card>

        <Card className="p-3.5 sm:p-4 print:p-2.5 border-teal-200 bg-teal-50/60 print:border-teal-600 print:!bg-teal-50">
          <div className="flex items-center justify-between text-xs print:text-[10px] text-teal-800">
            <span>{rt.report.totalBudget}</span>
            <Wallet className="h-4 w-4 print:h-3.5 print:w-3.5 text-teal-700" />
          </div>
          <div className="text-xl sm:text-2xl print:text-base font-bold text-teal-900 mt-1 tabular-nums">
            {formatCurrency(report.grandTotal)}
          </div>
          <div className="text-[11px] print:text-[9px] text-teal-800/80 mt-0.5">
            {rt.report.estimatedSpend}
          </div>
        </Card>

        <Card className="p-3.5 sm:p-4 print:hidden">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>{rt.report.costPerGuest}</span>
            <ShoppingBasket className="h-4 w-4 text-teal-700" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-zinc-900 mt-1 tabular-nums">
            {formatCurrency(report.costPerGuest)}
          </div>
          <div className="text-[11px] text-zinc-500 mt-0.5">
            {rt.report.avgPerPlate}
          </div>
        </Card>
      </div>

      {/* Selected Foods Summary (Hidden in PDF/Print so recipes/dishes stay private) */}
      <Card className="no-print p-4 sm:p-5 space-y-3">
        <h3 className="text-sm print:text-xs font-semibold text-zinc-900">
          {rt.report.menuBreakdown}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 print-menu-grid">
          {report.foods.map((food) => (
            <div
              key={food.foodId}
              className="rounded-xl print:rounded-md border border-[#efede7] print:border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 print:px-2.5 print:py-1.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-sm print:text-[11px] font-medium text-zinc-900 truncate">
                  {translateItemName(food.foodName, reportLocale, food.foodNameTa)}
                </div>
                <div className="text-xs print:text-[9.5px] text-zinc-500 tabular-nums">
                  {food.guests} {rt.common.guests} ·{" "}
                  {formatCurrency(food.costPerGuest)}/{rt.common.guest}
                </div>
              </div>
              <div className="text-sm print:text-[11px] font-semibold text-teal-800 tabular-nums shrink-0">
                {formatCurrency(food.estimatedCost)}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Ingredient Shopping List grouped by category */}
      <Card className="overflow-hidden print-card">
        <div className="px-4 sm:px-5 print:px-3 py-4 print:py-2.5 border-b border-[#e5e2d9] print:border-zinc-300 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm print:text-xs font-semibold text-zinc-900">
              {rt.report.shoppingListTitle}
            </h3>
            <p className="text-xs print:text-[9.5px] text-zinc-500 mt-0.5">
              <span className="md:hidden print:hidden">
                {rt.report.mobileHint}
              </span>
              <span className="hidden md:inline print:hidden">
                {rt.report.desktopHint}
              </span>
              <span className="hidden print:inline">
                {rt.report.printHint}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {checkedIds.size > 0 && (
              <button
                type="button"
                onClick={() => setCheckedIds(new Set())}
                className="no-print md:hidden inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900 px-2 py-1 rounded-lg bg-zinc-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                {rt.common.reset}
              </button>
            )}
            <Badge variant="teal" className="tabular-nums">
              <span className="md:hidden print:hidden">
                {checkedIds.size}/{report.items.length} {rt.report.done}
              </span>
              <span className="hidden md:inline print:inline">
                {report.items.length} {rt.common.items}
              </span>
            </Badge>
          </div>
        </div>

        {/* Mobile Market Checklist (hidden on desktop and print) */}
        <div className="md:hidden no-print">
          {report.categories.map((group) => (
            <div key={group.category}>
              <div className="bg-zinc-100/80 px-4 py-2 flex items-center justify-between border-y border-[#e5e2d9] first:border-t-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                  {translateCategory(group.category, reportLocale)}
                </span>
                <span className="text-xs font-bold text-zinc-700 tabular-nums">
                  {formatCurrency(group.subtotalCost)}
                </span>
              </div>
              <div className="divide-y divide-[#efede7]">
                {group.items.map((item) => {
                  const qty = formatQuantityLocalized(
                    item.finalBaseQty,
                    item.unitType,
                    reportLocale,
                  );
                  const checked = checkedIds.has(item.ingredientId);
                  return (
                    <button
                      key={item.ingredientId}
                      type="button"
                      onClick={() => toggleChecked(item.ingredientId)}
                      className={cn(
                        "w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors active:bg-zinc-100 cursor-pointer",
                        checked && "bg-teal-50/40",
                      )}
                    >
                      <div
                        className={cn(
                          "mt-0.5 h-6 w-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                          checked
                            ? "bg-teal-700 border-teal-700 text-white"
                            : "border-zinc-300 bg-white",
                        )}
                      >
                        {checked && (
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={cn(
                              "font-semibold text-sm text-zinc-900",
                              checked && "line-through text-zinc-400",
                            )}
                          >
                            {translateItemName(item.name, reportLocale, item.nameTa)}
                          </span>
                          <span
                            className={cn(
                              "font-bold text-sm text-zinc-900 tabular-nums shrink-0",
                              checked && "text-zinc-400 line-through",
                            )}
                          >
                            {qty.primary}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 mt-1">
                          <span className="text-[11px] text-zinc-500 tabular-nums">
                            {qty.secondary ? `${qty.secondary} · ` : ""}
                            {formatRateLocalized(
                              item.purchasePrice,
                              item.purchaseQuantity,
                              item.unitType,
                              formatCurrency,
                              reportLocale,
                            )}
                          </span>
                          <span
                            className={cn(
                              "text-xs font-bold text-teal-800 tabular-nums shrink-0",
                              checked && "text-zinc-400",
                            )}
                          >
                            {formatCurrency(item.estimatedCost)}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {item.usedIn.map((u) => {
                            const partQty = formatQuantityLocalized(
                              u.finalBaseQty,
                              item.unitType,
                              reportLocale,
                            );
                            return (
                              <span
                                key={`${item.ingredientId}-${u.foodId}`}
                                className="inline-flex items-center rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600 tabular-nums"
                              >
                                {translateItemName(u.foodName, reportLocale, u.foodNameTa)}:{" "}
                                {partQty.primary}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="border-t-2 border-teal-700/30 bg-teal-50/70 px-4 py-4 flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-teal-950">
              {rt.report.grandTotalBudget}
            </span>
            <span className="text-lg font-bold text-teal-900 tabular-nums">
              {formatCurrency(report.grandTotal)}
            </span>
          </div>
        </div>

        {/* Desktop & Print Table */}
        <div className="hidden md:block print-table-wrap overflow-x-auto">
          <table className="w-full text-sm text-left print-table">
            <thead>
              <tr className="border-b border-[#e5e2d9] bg-zinc-50 text-xs print:text-[9.5px] font-semibold text-zinc-600 uppercase tracking-wide">
                <th className="px-4 py-3">{rt.report.colIngredient}</th>
                <th className="px-4 py-3 print:hidden">{rt.report.colUsedIn}</th>
                <th className="px-4 py-3 text-right">
                  {rt.report.colTotalNeeded}
                </th>
                <th className="px-4 py-3 text-right">
                  {rt.report.colMarketRate}
                </th>
                <th className="px-4 py-3 text-right">{rt.report.colEstCost}</th>
              </tr>
            </thead>
            {report.categories.map((group) => (
              <tbody key={group.category} className="divide-y divide-[#efede7]">
                <tr className="bg-zinc-100/75 print:bg-zinc-100">
                  <td
                    colSpan={4}
                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-700 print:hidden"
                  >
                    {translateCategory(group.category, reportLocale)}
                  </td>
                  <td
                    colSpan={3}
                    className="hidden print:table-cell px-4 py-2 text-[9.5px] font-bold uppercase tracking-wider text-zinc-700"
                  >
                    {translateCategory(group.category, reportLocale)}
                  </td>
                  <td className="px-4 py-2 text-right text-xs print:text-[10px] font-bold text-zinc-700 tabular-nums">
                    {formatCurrency(group.subtotalCost)}
                  </td>
                </tr>
                {group.items.map((item) => {
                  const qty = formatQuantityLocalized(
                    item.finalBaseQty,
                    item.unitType,
                    reportLocale,
                  );
                  return (
                    <tr key={item.ingredientId} className="hover:bg-zinc-50/60">
                      <td className="px-4 py-3 font-medium text-zinc-900">
                        {translateItemName(item.name, reportLocale, item.nameTa)}
                      </td>
                      <td className="px-4 py-3 print:hidden">
                        <div className="flex flex-wrap gap-1">
                          {item.usedIn.map((u) => {
                            const partQty = formatQuantityLocalized(
                              u.finalBaseQty,
                              item.unitType,
                              reportLocale,
                            );
                            return (
                              <span
                                key={`${item.ingredientId}-${u.foodId}`}
                                className="inline-flex items-center rounded-md bg-zinc-100 px-2 py-0.5 print:px-1.5 print:py-0 text-[11px] print:text-[9px] text-zinc-700 tabular-nums"
                              >
                                {translateItemName(u.foodName, reportLocale, u.foodNameTa)}:{" "}
                                {partQty.primary}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="font-semibold text-zinc-900 tabular-nums">
                          {qty.primary}
                        </div>
                        {qty.secondary && (
                          <div className="text-[11px] text-zinc-500 tabular-nums">
                            {qty.secondary}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-zinc-500 whitespace-nowrap tabular-nums">
                        {formatRateLocalized(
                          item.purchasePrice,
                          item.purchaseQuantity,
                          item.unitType,
                          formatCurrency,
                          reportLocale,
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-zinc-900 whitespace-nowrap tabular-nums">
                        {formatCurrency(item.estimatedCost)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
          {/* Dedicated footer bar outside <table> so NO browser PDF engine can repeat Grand Total across pages */}
          <div className="print-grand-total border-t-2 border-teal-700/30 bg-teal-50/70 px-4 py-4 print:px-3 print:py-2.5 flex items-center justify-end gap-6">
            <span className="text-sm print:text-xs font-bold text-teal-950">
              {rt.report.grandTotalFull}
            </span>
            <span className="text-lg print:text-sm font-bold text-teal-900 tabular-nums whitespace-nowrap">
              {formatCurrency(report.grandTotal)}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
