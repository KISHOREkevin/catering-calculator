"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  BookmarkPlus,
  Calculator,
  Check,
  ChefHat,
  Search,
  Users,
} from "lucide-react";
import { generateReportAction, saveEventAction } from "@/actions/calculator";
import type { CateringReport } from "@/lib/calculator";
import { formatCurrency } from "@/lib/format";
import type { FoodDTO } from "@/lib/types";
import { ReportView } from "./report-view";
import { Badge, Button, Card, Input, Label, Textarea } from "./ui/primitives";
import { ModalSheet, useFeedback } from "./ui/app-feedback";

const BUFFER_PRESETS = [0, 5, 10, 15];

export function CalculatorWorkspace({
  foods,
  initialSelectedFoodId,
}: {
  foods: FoodDTO[];
  initialSelectedFoodId?: string;
}) {
  const router = useRouter();
  const { toast } = useFeedback();
  const [guestCount, setGuestCount] = useState("100");
  const [bufferPercent, setBufferPercent] = useState("0");
  const [search, setSearch] = useState("");
  const [selectedMap, setSelectedMap] = useState<Map<string, string>>(() => {
    const map = new Map<string, string>();
    if (
      initialSelectedFoodId &&
      foods.some((f) => f.id === initialSelectedFoodId)
    ) {
      map.set(initialSelectedFoodId, "");
    }
    return map;
  });

  const [report, setReport] = useState<CateringReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventNotes, setEventNotes] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isSaving, startSaveTransition] = useTransition();

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    return foods.filter(
      (f) =>
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q),
    );
  }, [foods, search]);

  function toggleFood(foodId: string) {
    setSelectedMap((prev) => {
      const next = new Map(prev);
      if (next.has(foodId)) {
        next.delete(foodId);
      } else {
        next.set(foodId, "");
      }
      return next;
    });
  }

  function setOverride(foodId: string, value: string) {
    setSelectedMap((prev) => {
      const next = new Map(prev);
      next.set(foodId, value);
      return next;
    });
  }

  function buildPayload() {
    return {
      guestCount: Number(guestCount),
      bufferPercent: Number(bufferPercent) || 0,
      foods: Array.from(selectedMap.entries()).map(([foodId, override]) => ({
        foodId,
        guestCountOverride:
          override.trim() !== "" ? Number(override) : null,
      })),
    };
  }

  function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (selectedMap.size === 0) {
      setError("Please select at least one food item to calculate.");
      return;
    }

    startTransition(async () => {
      const res = await generateReportAction(buildPayload());
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setReport(res.data);
      // Scroll smoothly to report on mobile/desktop
      setTimeout(() => {
        document
          .getElementById("report-section")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    });
  }

  function handleSaveEvent(e: React.FormEvent) {
    e.preventDefault();
    setSaveError(null);
    startSaveTransition(async () => {
      const res = await saveEventAction({
        ...buildPayload(),
        title: eventTitle,
        eventDate: eventDate || null,
        notes: eventNotes,
      });
      if (!res.ok) {
        setSaveError(res.error);
        return;
      }
      setSaveOpen(false);
      toast.success(`Saved "${eventTitle}".`);
      router.push(`/events/${res.data.id}`);
    });
  }

  if (foods.length === 0) {
    return (
      <Card className="py-16 px-6 text-center space-y-3">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center">
          <ChefHat className="h-6 w-6" />
        </div>
        <h2 className="text-base font-semibold text-zinc-900">
          No foods available yet
        </h2>
        <p className="text-sm text-zinc-500 max-w-md mx-auto">
          Add ingredients with prices first, then create at least one food recipe to use the catering calculator.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/ingredients"
            className="rounded-lg border border-[#d6d2c7] bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
          >
            Add Ingredients
          </Link>
          <Link
            href="/foods/new"
            className="rounded-lg bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-sm font-medium"
          >
            Create Food
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleGenerate} className="no-print space-y-5">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Step 1: Guest count & buffer */}
        <Card className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-teal-700 text-white text-xs font-bold flex items-center justify-center">
              1
            </span>
            <h2 className="text-base font-semibold text-zinc-900">
              Event Size &amp; Buffer
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-5">
              <Label htmlFor="guest-count">Number of Guests *</Label>
              <div className="relative">
                <Users className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="guest-count"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  required
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  className="pl-9 text-base font-semibold tabular-nums"
                  placeholder="100"
                />
              </div>
            </div>

            <div className="sm:col-span-7">
              <Label htmlFor="buffer-pct">
                Extra Buffer / Wastage Margin (%)
              </Label>
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  id="buffer-pct"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="200"
                  step="0.5"
                  value={bufferPercent}
                  onChange={(e) => setBufferPercent(e.target.value)}
                  className="w-24 tabular-nums"
                />
                {BUFFER_PRESETS.map((pct) => {
                  const active = Number(bufferPercent) === pct;
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setBufferPercent(String(pct))}
                      className={`px-3 py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs font-medium border transition-colors active:scale-95 cursor-pointer ${
                        active
                          ? "bg-teal-700 text-white border-teal-700"
                          : "bg-white text-zinc-700 border-[#d6d2c7] hover:bg-zinc-50"
                      }`}
                    >
                      {pct === 0 ? "No buffer" : `+${pct}%`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>

        {/* Step 2: Select Foods */}
        <Card className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="h-6 w-6 rounded-full bg-teal-700 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h2 className="text-base font-semibold text-zinc-900">
                Select Menu Foods
              </h2>
              <Badge variant="teal" className="tabular-nums">
                {selectedMap.size} selected
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-full sm:w-56">
                <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter foods..."
                  className="pl-9"
                />
              </div>
              {selectedMap.size > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedMap(new Map())}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredFoods.map((food) => {
              const isSelected = selectedMap.has(food.id);
              const overrideVal = selectedMap.get(food.id) ?? "";

              return (
                <div
                  key={food.id}
                  className={`rounded-xl border p-3.5 transition-all ${
                    isSelected
                      ? "border-teal-600 bg-teal-50/50 ring-1 ring-teal-600/30"
                      : "border-[#e5e2d9] bg-white hover:border-zinc-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFood(food.id)}
                    className="w-full text-left flex items-start gap-3 cursor-pointer"
                  >
                    <div
                      className={`mt-0.5 h-6 w-6 sm:h-5 sm:w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? "bg-teal-700 border-teal-700 text-white"
                          : "border-zinc-300 bg-white"
                      }`}
                    >
                      {isSelected && <Check className="h-4 w-4 sm:h-3.5 sm:w-3.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-zinc-900 truncate">
                        {food.name}
                      </div>
                      <div className="text-xs text-zinc-500 mt-0.5 flex items-center gap-2 tabular-nums">
                        <span>{food.category}</span>
                        <span>·</span>
                        <span>{formatCurrency(food.costPerServing)}/guest</span>
                      </div>
                    </div>
                  </button>

                  {isSelected && (
                    <div className="mt-3 pt-2.5 border-t border-teal-200/70 flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-[11px] text-teal-900 font-medium">
                        Custom guests:
                      </span>
                      <Input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        step="1"
                        value={overrideVal}
                        onChange={(e) => setOverride(food.id, e.target.value)}
                        placeholder={guestCount || "100"}
                        className="w-28 sm:w-24 py-1.5 sm:py-1 text-base sm:text-xs tabular-nums min-h-[38px] sm:min-h-0"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 hidden md:flex items-center justify-between gap-3 border-t border-[#efede7]">
            <p className="text-xs text-zinc-500">
              Leave &ldquo;Custom guests&rdquo; blank to serve all{" "}
              <strong>{guestCount || 0}</strong> guests.
            </p>
            <Button type="submit" size="lg" disabled={isPending || selectedMap.size === 0}>
              <Calculator className="h-4 w-4" />
              {isPending ? "Calculating..." : "Generate Report"}
            </Button>
          </div>
        </Card>

        {/* Sticky mobile calculate bar */}
        <div className="md:hidden sticky bottom-[4.5rem] z-20 rounded-2xl border border-teal-200 bg-white/95 backdrop-blur p-3 shadow-lg flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-zinc-900 tabular-nums">
              {selectedMap.size} {selectedMap.size === 1 ? "food" : "foods"} selected
            </div>
            <div className="text-[11px] text-zinc-500 tabular-nums">
              {guestCount || 0} guests
              {Number(bufferPercent) > 0 ? ` · +${bufferPercent}% buffer` : ""}
            </div>
          </div>
          <Button
            type="submit"
            disabled={isPending || selectedMap.size === 0}
            className="shrink-0"
          >
            <Calculator className="h-4 w-4" />
            {isPending ? "Calculating..." : "Calculate"}
          </Button>
        </div>
      </form>

      {/* Report Output */}
      {report && (
        <section id="report-section" className="pt-2">
          <ReportView
            key={`${report.guestCount}-${report.bufferPercent}-${report.grandTotal.toFixed(2)}`}
            report={report}
            extraActions={
              <Button
                size="sm"
                onClick={() => {
                  setSaveError(null);
                  setSaveOpen(true);
                }}
              >
                <BookmarkPlus className="h-4 w-4" />
                Save Event
              </Button>
            }
          />
        </section>
      )}

      {/* Save Event Modal Sheet */}
      <ModalSheet
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title="Save Catering Event"
        subtitle="Save this menu so you can reopen, print, or export it anytime."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
            {saveError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {saveError}
              </div>
            )}

            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div>
                <Label htmlFor="ev-title">Event Name *</Label>
                <Input
                  id="ev-title"
                  required
                  autoFocus
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  placeholder="e.g. Arun Wedding Reception"
                />
              </div>
              <div>
                <Label htmlFor="ev-date">Event Date (optional)</Label>
                <Input
                  id="ev-date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="ev-notes">Notes (optional)</Label>
                <Textarea
                  id="ev-notes"
                  rows={2}
                  value={eventNotes}
                  onChange={(e) => setEventNotes(e.target.value)}
                  placeholder="Venue, delivery time, special instructions..."
                />
              </div>
              <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setSaveOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Report"}
                </Button>
              </div>
            </form>
        </div>
      </ModalSheet>
    </div>
  );
}
