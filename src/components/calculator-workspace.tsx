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
import { translateCategory, translateItemName } from "@/lib/i18n";
import type { FoodDTO } from "@/lib/types";
import { useLanguage } from "./language-provider";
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
  const { locale, t } = useLanguage();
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
    return foods.filter((f) => {
      const taName = translateItemName(f.name, "ta", f.nameTa).toLowerCase();
      const taCat = translateCategory(f.category, "ta").toLowerCase();
      return (
        !q ||
        f.name.toLowerCase().includes(q) ||
        taName.includes(q) ||
        f.category.toLowerCase().includes(q) ||
        taCat.includes(q)
      );
    });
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
        guestCountOverride: override.trim() !== "" ? Number(override) : null,
      })),
    };
  }

  function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (selectedMap.size === 0) {
      setError(t.calculator.selectAtLeastOne);
      return;
    }

    startTransition(async () => {
      const res = await generateReportAction(buildPayload());
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setReport(res.data);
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
      toast.success(
        locale === "ta"
          ? `"${eventTitle}" சேமிக்கப்பட்டது.`
          : `Saved "${eventTitle}".`,
      );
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
          {t.calculator.noFoodsTitle}
        </h2>
        <p className="text-sm text-zinc-500 max-w-md mx-auto">
          {t.calculator.noFoodsDesc}
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/ingredients"
            className="rounded-xl border border-[#d6d2c7] bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
          >
            {t.ingredients.addBtn}
          </Link>
          <Link
            href="/foods/new"
            className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-sm font-medium"
          >
            {t.foods.createBtn}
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
              {t.calculator.step1Title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-5">
              <Label htmlFor="guest-count">
                {t.calculator.guestCountLabel}
              </Label>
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
              <Label htmlFor="buffer-pct">{t.calculator.bufferLabel}</Label>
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
                      className={`px-3 py-2 min-h-[42px] sm:min-h-[40px] rounded-xl text-xs font-medium border transition-colors active:scale-95 cursor-pointer ${
                        active
                          ? "bg-teal-700 text-white border-teal-700"
                          : "bg-white text-zinc-700 border-[#d6d2c7] hover:bg-zinc-50"
                      }`}
                    >
                      {pct === 0 ? t.calculator.noBuffer : `+${pct}%`}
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
            <div className="flex items-center gap-2 flex-wrap">
              <span className="h-6 w-6 rounded-full bg-teal-700 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h2 className="text-base font-semibold text-zinc-900">
                {t.calculator.step2Title}
              </h2>
              <Badge variant="teal" className="tabular-nums">
                {selectedMap.size} {t.calculator.selectedBadge}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-full sm:w-56">
                <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.calculator.filterPlaceholder}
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
                  {t.common.clear}
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredFoods.map((food) => {
              const isSelected = selectedMap.has(food.id);
              const overrideVal = selectedMap.get(food.id) ?? "";
              const displayName = translateItemName(food.name, locale, food.nameTa);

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
                      {isSelected && (
                        <Check className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-zinc-900 truncate">
                        {displayName}
                      </div>
                      <div className="text-xs text-zinc-500 mt-0.5 flex items-center gap-2 tabular-nums">
                        <span>{translateCategory(food.category, locale)}</span>
                        <span>·</span>
                        <span>
                          {formatCurrency(food.costPerServing)}/
                          {t.common.guest}
                        </span>
                      </div>
                    </div>
                  </button>

                  {isSelected && (
                    <div className="mt-3 pt-2.5 border-t border-teal-200/70 flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-[11px] text-teal-900 font-medium">
                        {t.calculator.customGuests}
                      </span>
                      <Input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        step="1"
                        value={overrideVal}
                        onChange={(e) => setOverride(food.id, e.target.value)}
                        placeholder={guestCount || "100"}
                        className="w-28 sm:w-24 py-1.5 sm:py-1 text-base sm:text-xs h-[38px] sm:h-[34px] tabular-nums"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-3 hidden md:flex items-center justify-between gap-3 border-t border-[#efede7]">
            <p className="text-xs text-zinc-500">
              {t.calculator.leaveBlankHint}{" "}
              <strong>{guestCount || 0}</strong> {t.common.guests}.
            </p>
            <Button
              type="submit"
              size="lg"
              loading={isPending}
              disabled={selectedMap.size === 0}
            >
              {!isPending && <Calculator className="h-4 w-4" />}
              {isPending
                ? t.calculator.calculating
                : t.calculator.generateReport}
            </Button>
          </div>
        </Card>

        {/* Sticky mobile calculate bar */}
        <div className="md:hidden sticky bottom-[4.5rem] z-20 rounded-2xl border border-teal-200 bg-white/95 backdrop-blur p-3 shadow-lg flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-zinc-900 tabular-nums">
              {selectedMap.size}{" "}
              {selectedMap.size === 1 ? t.common.food : t.common.foods}{" "}
              {t.calculator.selectedBadge}
            </div>
            <div className="text-[11px] text-zinc-500 tabular-nums">
              {guestCount || 0} {t.common.guests}
              {Number(bufferPercent) > 0
                ? ` · +${bufferPercent}% ${t.calculator.bufferShort}`
                : ""}
            </div>
          </div>
          <Button
            type="submit"
            loading={isPending}
            disabled={selectedMap.size === 0}
            className="shrink-0"
          >
            {!isPending && <Calculator className="h-4 w-4" />}
            {isPending
              ? t.calculator.calculating
              : t.calculator.calculateShort}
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
                {t.report.saveEvent}
              </Button>
            }
          />
        </section>
      )}

      {/* Save Event Modal Sheet */}
      <ModalSheet
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title={t.calculator.saveEventTitle}
        subtitle={t.calculator.saveEventSubtitle}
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
              <Label htmlFor="ev-title">{t.calculator.eventNameLabel}</Label>
              <Input
                id="ev-title"
                required
                autoFocus
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder={t.calculator.eventNamePlaceholder}
              />
            </div>
            <div>
              <Label htmlFor="ev-date">{t.calculator.eventDateLabel}</Label>
              <Input
                id="ev-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="ev-notes">{t.calculator.eventNotesLabel}</Label>
              <Textarea
                id="ev-notes"
                rows={2}
                value={eventNotes}
                onChange={(e) => setEventNotes(e.target.value)}
                placeholder={t.calculator.eventNotesPlaceholder}
              />
            </div>
            <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2.5 pt-4 border-t border-[#efede7]">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setSaveOpen(false)}
              >
                {t.common.cancel}
              </Button>
              <Button type="submit" loading={isSaving}>
                {isSaving ? t.common.saving : t.calculator.saveReportBtn}
              </Button>
            </div>
          </form>
        </div>
      </ModalSheet>
    </div>
  );
}
