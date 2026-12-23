"use client";

import { useState } from "react";
import {
  Check,
  Download,
  Printer,
  RotateCcw,
  ShoppingBasket,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";
import type { CateringReport } from "@/lib/calculator";
import { cn, escapeCsvCell, formatCurrency, formatDate } from "@/lib/format";
import { formatQuantity, formatRate } from "@/lib/units";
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
  const { toast } = useFeedback();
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
    lines.push(
      [
        "Category",
        "Ingredient",
        "Total Needed",
        "Exact Base Quantity",
        "Unit",
        "Market Rate",
        "Used In",
        "Estimated Cost",
      ]
        .map(escapeCsvCell)
        .join(","),
    );

    for (const item of report.items) {
      const qty = formatQuantity(item.finalBaseQty, item.unitType);
      const baseUnit =
        item.unitType === "weight"
          ? "g"
          : item.unitType === "volume"
            ? "ml"
            : "pcs";
      const usedIn = item.usedIn
        .map((u) => {
          const fq = formatQuantity(u.finalBaseQty, item.unitType);
          return `${u.foodName} (${fq.primary})`;
        })
        .join("; ");

      lines.push(
        [
          item.category,
          item.name,
          qty.primary,
          item.billableBaseQty.toFixed(2),
          baseUnit,
          formatRate(
            item.purchasePrice,
            item.purchaseQuantity,
            item.unitType,
            formatCurrency,
          ),
          usedIn,
          item.estimatedCost.toFixed(2),
        ]
          .map(escapeCsvCell)
          .join(","),
      );
    }

    lines.push("");
    lines.push(
      ["Summary", "Total Guests", report.guestCount].map(escapeCsvCell).join(","),
    );
    lines.push(
      ["Summary", "Buffer %", `${report.bufferPercent}%`]
        .map(escapeCsvCell)
        .join(","),
    );
    lines.push(
      ["Summary", "Grand Total", report.grandTotal.toFixed(2)]
        .map(escapeCsvCell)
        .join(","),
    );
    lines.push(
      ["Summary", "Cost per Guest", report.costPerGuest.toFixed(2)]
        .map(escapeCsvCell)
        .join(","),
    );

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (title || `catering-report-${report.guestCount}-guests`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    a.href = url;
    a.download = `${slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV report downloaded.");
  }

  return (
    <div className="space-y-5 print:space-y-3 print-sheet">
      {/* Print-only brand header */}
      <div className="print-only border-b-2 border-teal-700 pb-2.5 mb-3">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-lg font-bold tracking-tight text-zinc-900">
              Cater<span className="text-teal-700">Calc</span>
            </div>
            <div className="text-[10px] text-zinc-500">
              Catering Ingredient &amp; Budget Report
            </div>
          </div>
          <div className="text-right text-[10px] text-zinc-500">
            Printed on{" "}
            {new Intl.DateTimeFormat("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }).format(new Date())}
          </div>
        </div>
      </div>

      {/* Header & actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl print:text-base font-bold text-zinc-900">
            {title || "Catering Ingredient & Budget Report"}
          </h2>
          <p className="text-xs print:text-[10px] text-zinc-500 mt-0.5">
            {eventDate ? `${formatDate(eventDate)} · ` : ""}
            {report.guestCount.toLocaleString("en-IN")} guests ·{" "}
            {report.selectedFoodCount} foods ·{" "}
            {report.uniqueIngredientCount} ingredients
            {report.bufferPercent > 0
              ? ` · +${report.bufferPercent}% buffer`
              : ""}
          </p>
          {notes && (
            <p className="text-xs text-zinc-600 mt-1 italic">{notes}</p>
          )}
        </div>
        <div className="no-print grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          {extraActions && (
            <div className="col-span-2 sm:col-span-1 flex [&>*]:w-full sm:[&>*]:w-auto">
              {extraActions}
            </div>
          )}
          <Button variant="secondary" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print / PDF
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 print-kpi-grid print-avoid-break">
        <Card className="p-3.5 sm:p-4 print:p-2.5 print-card">
          <div className="flex items-center justify-between text-xs print:text-[10px] text-zinc-500">
            <span>Total Guests</span>
            <Users className="h-4 w-4 print:h-3.5 print:w-3.5 text-teal-700" />
          </div>
          <div className="text-xl sm:text-2xl print:text-base font-bold text-zinc-900 mt-1 tabular-nums">
            {report.guestCount.toLocaleString("en-IN")}
          </div>
          {report.bufferPercent > 0 && (
            <div className="text-[11px] print:text-[9px] text-amber-700 mt-0.5">
              +{report.bufferPercent}% buffer added
            </div>
          )}
        </Card>

        <Card className="p-3.5 sm:p-4 print:p-2.5 print-card">
          <div className="flex items-center justify-between text-xs print:text-[10px] text-zinc-500">
            <span>Selected Foods</span>
            <Utensils className="h-4 w-4 print:h-3.5 print:w-3.5 text-teal-700" />
          </div>
          <div className="text-xl sm:text-2xl print:text-base font-bold text-zinc-900 mt-1 tabular-nums">
            {report.selectedFoodCount}
          </div>
          <div className="text-[11px] print:text-[9px] text-zinc-500 mt-0.5">
            {report.uniqueIngredientCount} ingredients
          </div>
        </Card>

        <Card className="p-3.5 sm:p-4 print:p-2.5 border-teal-200 bg-teal-50/60 print:border-teal-600 print:!bg-teal-50">
          <div className="flex items-center justify-between text-xs print:text-[10px] text-teal-800">
            <span>Total Budget</span>
            <Wallet className="h-4 w-4 print:h-3.5 print:w-3.5 text-teal-700" />
          </div>
          <div className="text-xl sm:text-2xl print:text-base font-bold text-teal-900 mt-1 tabular-nums">
            {formatCurrency(report.grandTotal)}
          </div>
          <div className="text-[11px] print:text-[9px] text-teal-800/80 mt-0.5">
            Estimated spend
          </div>
        </Card>

        <Card className="p-3.5 sm:p-4 print:p-2.5 print-card">
          <div className="flex items-center justify-between text-xs print:text-[10px] text-zinc-500">
            <span>Cost / Guest</span>
            <ShoppingBasket className="h-4 w-4 print:h-3.5 print:w-3.5 text-teal-700" />
          </div>
          <div className="text-xl sm:text-2xl print:text-base font-bold text-zinc-900 mt-1 tabular-nums">
            {formatCurrency(report.costPerGuest)}
          </div>
          <div className="text-[11px] print:text-[9px] text-zinc-500 mt-0.5">
            Average per plate
          </div>
        </Card>
      </div>

      {/* Selected Foods Summary */}
      <Card className="p-4 sm:p-5 print:p-3 space-y-3 print:space-y-2 print-card print-avoid-break">
        <h3 className="text-sm print:text-xs font-semibold text-zinc-900">
          Menu Cost Breakdown
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 print-menu-grid">
          {report.foods.map((food) => (
            <div
              key={food.foodId}
              className="rounded-xl print:rounded-md border border-[#efede7] print:border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 print:px-2.5 print:py-1.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-sm print:text-[11px] font-medium text-zinc-900 truncate">
                  {food.foodName}
                </div>
                <div className="text-xs print:text-[9.5px] text-zinc-500 tabular-nums">
                  {food.guests} guests · {formatCurrency(food.costPerGuest)}/guest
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
              Combined Ingredient Shopping List
            </h3>
            <p className="text-xs print:text-[9.5px] text-zinc-500 mt-0.5">
              <span className="md:hidden print:hidden">
                Tap an item to mark it bought while shopping.
              </span>
              <span className="hidden md:inline print:inline">
                Quantities from all selected foods are merged automatically into one total per ingredient.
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
                Reset
              </button>
            )}
            <Badge variant="teal" className="tabular-nums">
              <span className="md:hidden print:hidden">
                {checkedIds.size}/{report.items.length} done
              </span>
              <span className="hidden md:inline print:inline">
                {report.items.length} items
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
                  {group.category}
                </span>
                <span className="text-xs font-bold text-zinc-700 tabular-nums">
                  {formatCurrency(group.subtotalCost)}
                </span>
              </div>
              <div className="divide-y divide-[#efede7]">
                {group.items.map((item) => {
                  const qty = formatQuantity(item.finalBaseQty, item.unitType);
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
                        {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={cn(
                              "font-semibold text-sm text-zinc-900",
                              checked && "line-through text-zinc-400",
                            )}
                          >
                            {item.name}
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
                            {formatRate(
                              item.purchasePrice,
                              item.purchaseQuantity,
                              item.unitType,
                              formatCurrency,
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
                            const partQty = formatQuantity(
                              u.finalBaseQty,
                              item.unitType,
                            );
                            return (
                              <span
                                key={`${item.ingredientId}-${u.foodId}`}
                                className="inline-flex items-center rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600 tabular-nums"
                              >
                                {u.foodName}: {partQty.primary}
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
              Grand Total Budget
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
                <th className="px-4 py-3">Ingredient</th>
                <th className="px-4 py-3">Used In</th>
                <th className="px-4 py-3 text-right">Total Needed</th>
                <th className="px-4 py-3 text-right">Market Rate</th>
                <th className="px-4 py-3 text-right">Est. Cost</th>
              </tr>
            </thead>
            {report.categories.map((group) => (
              <tbody
                key={group.category}
                className="divide-y divide-[#efede7]"
              >
                <tr className="bg-zinc-100/75 print:bg-zinc-100">
                  <td
                    colSpan={4}
                    className="px-4 py-2 text-xs print:text-[9.5px] font-bold uppercase tracking-wider text-zinc-700"
                  >
                    {group.category}
                  </td>
                  <td className="px-4 py-2 text-right text-xs print:text-[10px] font-bold text-zinc-700 tabular-nums">
                    {formatCurrency(group.subtotalCost)}
                  </td>
                </tr>
                {group.items.map((item) => {
                  const qty = formatQuantity(item.finalBaseQty, item.unitType);
                  return (
                    <tr key={item.ingredientId} className="hover:bg-zinc-50/60">
                      <td className="px-4 py-3 font-medium text-zinc-900">
                        {item.name}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {item.usedIn.map((u) => {
                            const partQty = formatQuantity(
                              u.finalBaseQty,
                              item.unitType,
                            );
                            return (
                              <span
                                key={`${item.ingredientId}-${u.foodId}`}
                                className="inline-flex items-center rounded-md bg-zinc-100 px-2 py-0.5 print:px-1.5 print:py-0 text-[11px] print:text-[9px] text-zinc-700 tabular-nums"
                              >
                                {u.foodName}: {partQty.primary}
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
                        {formatRate(
                          item.purchasePrice,
                          item.purchaseQuantity,
                          item.unitType,
                          formatCurrency,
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
              Grand Total Estimated Budget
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
