"use client";

import { useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  Languages,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Wheat,
} from "lucide-react";
import {
  createIngredientAction,
  deleteIngredientAction,
  updateIngredientAction,
} from "@/actions/ingredients";
import { translateToTamilAction } from "@/actions/translate";
import type { UnitType } from "@/db/schema";
import { INGREDIENT_CATEGORIES } from "@/lib/constants";
import { formatCurrency, getCurrencySymbol } from "@/lib/format";
import {
  formatRateLocalized,
  getUnitTypeLabel,
  translateCategory,
  translateItemName,
} from "@/lib/i18n";
import type { IngredientDTO } from "@/lib/types";
import {
  ALLOWED_UNITS,
  suggestInputUnit,
  toBaseUnit,
  type DisplayUnit,
} from "@/lib/units";
import { useLanguage } from "./language-provider";
import { Badge, Button, Card, Input, Label, Select, Textarea } from "./ui/primitives";
import { ModalSheet, useFeedback } from "./ui/app-feedback";

interface FormState {
  name: string;
  nameTa: string;
  category: string;
  unitType: UnitType;
  purchasePrice: string;
  purchaseQuantity: string;
  purchaseUnit: DisplayUnit;
  notes: string;
}

const DEFAULT_FORM: FormState = {
  name: "",
  nameTa: "",
  category: "Grains & Pulses",
  unitType: "weight",
  purchasePrice: "",
  purchaseQuantity: "1",
  purchaseUnit: "kg",
  notes: "",
};

export function IngredientsManager({
  initialIngredients,
}: {
  initialIngredients: IngredientDTO[];
}) {
  const { locale, t } = useLanguage();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<IngredientDTO | null>(null);
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const { confirm, toast } = useFeedback();
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isTranslating, startTranslate] = useTransition();

  const currencySymbol = getCurrencySymbol();
  const unitKeys: UnitType[] = ["weight", "volume", "count"];

  const categories = useMemo(() => {
    const set = new Set(initialIngredients.map((i) => i.category));
    return Array.from(set).sort();
  }, [initialIngredients]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialIngredients.filter((ing) => {
      const matchCat = categoryFilter === "ALL" || ing.category === categoryFilter;
      const taName = translateItemName(ing.name, "ta", ing.nameTa).toLowerCase();
      const taCat = translateCategory(ing.category, "ta").toLowerCase();
      const matchSearch =
        !q ||
        ing.name.toLowerCase().includes(q) ||
        ing.category.toLowerCase().includes(q) ||
        taName.includes(q) ||
        taCat.includes(q);
      return matchCat && matchSearch;
    });
  }, [initialIngredients, search, categoryFilter]);

  function openCreate() {
    setEditing(null);
    setForm(DEFAULT_FORM);
    setFormError(null);
    setDialogOpen(true);
  }

  function openEdit(ing: IngredientDTO) {
    const suggested = suggestInputUnit(ing.purchaseQuantity, ing.unitType);
    setEditing(ing);
    setForm({
      name: ing.name,
      nameTa: ing.nameTa,
      category: ing.category,
      unitType: ing.unitType,
      purchasePrice: String(ing.purchasePrice),
      purchaseQuantity: String(suggested.value),
      purchaseUnit: suggested.unit,
      notes: ing.notes,
    });
    setFormError(null);
    setDialogOpen(true);
  }

  function handleUnitTypeChange(nextType: UnitType) {
    const defaultUnit: DisplayUnit =
      nextType === "weight" ? "kg" : nextType === "volume" ? "L" : "pcs";
    setForm((prev) => ({
      ...prev,
      unitType: nextType,
      purchaseUnit: defaultUnit,
    }));
  }

  const liveUnitCostPreview = useMemo(() => {
    const price = Number(form.purchasePrice);
    const qty = Number(form.purchaseQuantity);
    if (!price || !qty || price < 0 || qty <= 0) return null;
    const base = toBaseUnit(qty, form.purchaseUnit);
    if (form.unitType === "weight") {
      return locale === "ta"
        ? `${formatCurrency((price / base) * 100)} / 100 கிராம் · ${formatCurrency(price / base)} / கிராம்`
        : `${formatCurrency((price / base) * 100)} / 100 g · ${formatCurrency(price / base)} / g`;
    }
    if (form.unitType === "volume") {
      return locale === "ta"
        ? `${formatCurrency((price / base) * 100)} / 100 மி.லி · ${formatCurrency(price / base)} / மி.லி`
        : `${formatCurrency((price / base) * 100)} / 100 ml · ${formatCurrency(price / base)} / ml`;
    }
    return locale === "ta"
      ? `${formatCurrency(price / base)} / எண்`
      : `${formatCurrency(price / base)} / piece`;
  }, [form.purchasePrice, form.purchaseQuantity, form.purchaseUnit, form.unitType, locale]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    startTransition(async () => {
      const payload = {
        name: form.name,
        nameTa: form.nameTa,
        category: form.category,
        unitType: form.unitType,
        purchasePrice: Number(form.purchasePrice),
        purchaseQuantity: Number(form.purchaseQuantity),
        purchaseUnit: form.purchaseUnit,
        notes: form.notes,
      };
      const res = editing
        ? await updateIngredientAction(editing.id, payload)
        : await createIngredientAction(payload);

      if (!res.ok) {
        setFormError(res.error);
        return;
      }

      setDialogOpen(false);
      toast.success(
        editing
          ? locale === "ta"
            ? `"${form.name}" புதுப்பிக்கப்பட்டது.`
            : `Updated "${form.name}". Reports reflect the new price.`
          : locale === "ta"
            ? `"${form.name}" சேர்க்கப்பட்டது.`
            : `Added "${form.name}".`,
      );
    });
  }

  function handleAutoTranslate() {
    if (!form.name.trim()) {
      toast.info(t.ingredients.translateEnterFirst);
      return;
    }
    startTranslate(async () => {
      const res = await translateToTamilAction(form.name);
      if (!res.ok) {
        toast.error(t.ingredients.translateFailed);
        return;
      }
      setForm((prev) => ({ ...prev, nameTa: res.data.translated }));
    });
  }

  async function handleDelete(ing: IngredientDTO) {
    const displayName = translateItemName(ing.name, locale, ing.nameTa);
    await confirm({
      title: `${t.ingredients.deleteTitle} "${displayName}"?`,
      description:
        ing.usedInFoodCount > 0
          ? t.ingredients.deleteInUse
          : t.ingredients.deletePermanent,
      confirmLabel: t.common.delete,
      loadingLabel: locale === "ta" ? "நீக்கப்படுகிறது..." : "Deleting...",
      cancelLabel: t.common.cancel,
      tone: "danger",
      onConfirm: async () => {
        const res = await deleteIngredientAction(ing.id);
        if (!res.ok) {
          toast.error(res.error);
          return false;
        }
        toast.success(
          locale === "ta"
            ? `"${displayName}" நீக்கப்பட்டது.`
            : `Deleted "${displayName}".`,
        );
        return true;
      },
    });
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <Card className="p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.ingredients.searchPlaceholder}
              className="pl-9"
            />
          </div>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="sm:w-56"
          >
            <option value="ALL">
              {t.common.allCategories} ({initialIngredients.length})
            </option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {translateCategory(cat, locale)}
              </option>
            ))}
          </Select>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          {t.ingredients.addBtn}
        </Button>
      </Card>

      {/* Ingredients List */}
      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-3">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center">
              <Wheat className="h-6 w-6" />
            </div>
            <div className="font-medium text-zinc-800">
              {initialIngredients.length === 0
                ? t.ingredients.emptyTitle
                : t.ingredients.noMatchTitle}
            </div>
            <p className="text-sm text-zinc-500 max-w-sm mx-auto">
              {initialIngredients.length === 0
                ? t.ingredients.emptyDesc
                : t.ingredients.noMatchDesc}
            </p>
            {initialIngredients.length === 0 && (
              <Button onClick={openCreate} className="mt-2">
                <Plus className="h-4 w-4" />
                {t.ingredients.addFirstBtn}
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-[#efede7]">
              {filtered.map((ing) => {
                const perBase = ing.purchasePrice / ing.purchaseQuantity;
                const unitCostLabel =
                  ing.unitType === "weight"
                    ? locale === "ta"
                      ? `${formatCurrency(perBase * 100)} / 100 கிராம்`
                      : `${formatCurrency(perBase * 100)} / 100 g`
                    : ing.unitType === "volume"
                      ? locale === "ta"
                        ? `${formatCurrency(perBase * 100)} / 100 மி.லி`
                        : `${formatCurrency(perBase * 100)} / 100 ml`
                      : locale === "ta"
                        ? `${formatCurrency(perBase)} / எண்`
                        : `${formatCurrency(perBase)} / pc`;

                const displayName = translateItemName(ing.name, locale, ing.nameTa);
                return (
                  <div key={ing.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-zinc-900">
                          {displayName}
                        </div>
                        {locale === "ta" && displayName !== ing.name && (
                          <div className="text-[11px] text-zinc-400">
                            {ing.name}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <Badge>{translateCategory(ing.category, locale)}</Badge>
                          {ing.usedInFoodCount > 0 && (
                            <Badge variant="teal">
                              {ing.usedInFoodCount}{" "}
                              {ing.usedInFoodCount === 1
                                ? t.common.food
                                : t.common.foods}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-bold text-zinc-900 tabular-nums text-sm">
                          {formatRateLocalized(
                            ing.purchasePrice,
                            ing.purchaseQuantity,
                            ing.unitType,
                            formatCurrency,
                            locale,
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-500 tabular-nums mt-0.5">
                          {unitCostLabel}
                        </div>
                      </div>
                    </div>

                    {ing.notes && (
                      <p className="text-xs text-zinc-500 line-clamp-2">
                        {ing.notes}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => openEdit(ing)}
                        className="w-full"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        {t.ingredients.editPrice}
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={isPending}
                        onClick={() => handleDelete(ing)}
                        className="w-full"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t.common.delete}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#e5e2d9] bg-zinc-50/70 text-xs font-semibold text-zinc-600 uppercase tracking-wide">
                    <th className="px-4 py-3">{t.ingredients.colIngredient}</th>
                    <th className="px-4 py-3">{t.ingredients.colCategory}</th>
                    <th className="px-4 py-3">{t.ingredients.colMarketRate}</th>
                    <th className="px-4 py-3">{t.ingredients.colUnitCost}</th>
                    <th className="px-4 py-3">{t.ingredients.colUsedIn}</th>
                    <th className="px-4 py-3 text-right">{t.ingredients.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efede7]">
                  {filtered.map((ing) => {
                    const perBase = ing.purchasePrice / ing.purchaseQuantity;
                    const unitCostLabel =
                      ing.unitType === "weight"
                        ? locale === "ta"
                          ? `${formatCurrency(perBase * 100)} / 100 கிராம்`
                          : `${formatCurrency(perBase * 100)} / 100 g`
                        : ing.unitType === "volume"
                          ? locale === "ta"
                            ? `${formatCurrency(perBase * 100)} / 100 மி.லி`
                            : `${formatCurrency(perBase * 100)} / 100 ml`
                          : locale === "ta"
                            ? `${formatCurrency(perBase)} / எண்`
                            : `${formatCurrency(perBase)} / pc`;

                    const displayName = translateItemName(ing.name, locale, ing.nameTa);
                    return (
                      <tr
                        key={ing.id}
                        className="hover:bg-zinc-50/60 transition-colors"
                      >
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-zinc-900">
                            {displayName}
                          </div>
                          {locale === "ta" && displayName !== ing.name && (
                            <div className="text-[11px] text-zinc-400">
                              {ing.name}
                            </div>
                          )}
                          {ing.notes && (
                            <div className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                              {ing.notes}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge>{translateCategory(ing.category, locale)}</Badge>
                        </td>
                        <td className="px-4 py-3.5 font-medium tabular-nums text-zinc-900">
                          {formatRateLocalized(
                            ing.purchasePrice,
                            ing.purchaseQuantity,
                            ing.unitType,
                            formatCurrency,
                            locale,
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-zinc-500 tabular-nums">
                          {unitCostLabel}
                        </td>
                        <td className="px-4 py-3.5">
                          {ing.usedInFoodCount > 0 ? (
                            <Badge variant="teal">
                              {ing.usedInFoodCount}{" "}
                              {ing.usedInFoodCount === 1
                                ? t.common.food
                                : t.common.foods}
                            </Badge>
                          ) : (
                            <span className="text-xs text-zinc-400">
                              {t.ingredients.unused}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(ing)}
                              aria-label={`${t.common.edit} ${ing.name}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              {t.common.edit}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isPending}
                              onClick={() => handleDelete(ing)}
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              aria-label={`${t.common.delete} ${ing.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>

      {/* Create / Edit Modal Sheet */}
      <ModalSheet
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={
          editing ? t.ingredients.modalEditTitle : t.ingredients.modalAddTitle
        }
        subtitle={t.ingredients.modalSubtitle}
      >
        <div className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="ing-name">{t.ingredients.nameLabel}</Label>
              <Input
                id="ing-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={t.ingredients.namePlaceholder}
                autoFocus
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <Label htmlFor="ing-name-ta" className="mb-0">
                  {t.ingredients.nameTaLabel}
                </Label>
                <button
                  type="button"
                  disabled={isTranslating || !form.name.trim()}
                  onClick={handleAutoTranslate}
                  className="inline-flex items-center gap-1 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-200 px-2.5 py-1 text-[11px] font-semibold text-teal-800 transition-colors disabled:opacity-45 cursor-pointer"
                >
                  {isTranslating ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Languages className="h-3 w-3" />
                  )}
                  {isTranslating
                    ? t.ingredients.translating
                    : t.ingredients.autoTranslateBtn}
                </button>
              </div>
              <Input
                id="ing-name-ta"
                value={form.nameTa}
                onChange={(e) => setForm({ ...form, nameTa: e.target.value })}
                placeholder={t.ingredients.nameTaPlaceholder}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ing-category">
                  {t.ingredients.categoryLabel}
                </Label>
                <Select
                  id="ing-category"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  {INGREDIENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {translateCategory(cat, locale)}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="ing-unit-type">
                  {t.ingredients.measuredByLabel}
                </Label>
                <Select
                  id="ing-unit-type"
                  value={form.unitType}
                  disabled={Boolean(editing && editing.usedInFoodCount > 0)}
                  onChange={(e) =>
                    handleUnitTypeChange(e.target.value as UnitType)
                  }
                >
                  {unitKeys.map((key) => (
                    <option key={key} value={key}>
                      {getUnitTypeLabel(key, locale)}
                    </option>
                  ))}
                </Select>
                {editing && editing.usedInFoodCount > 0 && (
                  <p className="text-[11px] text-amber-700 mt-1">
                    {t.ingredients.lockedNote} {editing.usedInFoodCount}{" "}
                    {editing.usedInFoodCount === 1
                      ? t.common.food
                      : t.common.foods}
                    .
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-zinc-50/90 border border-[#e5e2d9] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-800">
                  {t.ingredients.purchaseRateTitle}
                </span>
                <span className="text-[11px] text-zinc-500">
                  {t.ingredients.purchaseRateExample} {currencySymbol}120 / 1{" "}
                  {locale === "ta" ? "கிலோ" : "kg"}
                </span>
              </div>
              <div className="grid grid-cols-12 gap-3 items-start">
                <div className="col-span-5">
                  <Label htmlFor="ing-price">{t.ingredients.priceLabel}</Label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-zinc-500">
                      {currencySymbol}
                    </span>
                    <Input
                      id="ing-price"
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min="0"
                      required
                      value={form.purchasePrice}
                      onChange={(e) =>
                        setForm({ ...form, purchasePrice: e.target.value })
                      }
                      placeholder="120"
                      className="pl-7 tabular-nums"
                    />
                  </div>
                </div>
                <div className="col-span-4">
                  <Label htmlFor="ing-qty">{t.ingredients.perQtyLabel}</Label>
                  <Input
                    id="ing-qty"
                    type="number"
                    inputMode="decimal"
                    step="0.001"
                    min="0.001"
                    required
                    value={form.purchaseQuantity}
                    onChange={(e) =>
                      setForm({ ...form, purchaseQuantity: e.target.value })
                    }
                    placeholder="1"
                    className="tabular-nums"
                  />
                </div>
                <div className="col-span-3">
                  <Label htmlFor="ing-unit">{t.ingredients.unitLabel}</Label>
                  <Select
                    id="ing-unit"
                    value={form.purchaseUnit}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        purchaseUnit: e.target.value as DisplayUnit,
                      })
                    }
                  >
                    {ALLOWED_UNITS[form.unitType].map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="min-h-[28px] flex items-center">
                {liveUnitCostPreview ? (
                  <div className="inline-flex items-center rounded-lg bg-teal-50 border border-teal-100 px-2.5 py-1 text-xs text-teal-800 font-medium tabular-nums">
                    {t.ingredients.calcRatePrefix} {liveUnitCostPreview}
                  </div>
                ) : (
                  <span className="text-[11px] text-zinc-400">
                    {t.ingredients.calcRateHint}
                  </span>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="ing-notes">{t.ingredients.notesLabel}</Label>
              <Textarea
                id="ing-notes"
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder={t.ingredients.notesPlaceholder}
              />
            </div>

            <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2.5 pt-4 border-t border-[#efede7]">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDialogOpen(false)}
              >
                {t.common.cancel}
              </Button>
              <Button type="submit" loading={isPending}>
                {isPending
                  ? t.common.saving
                  : editing
                    ? t.ingredients.saveChanges
                    : t.ingredients.addBtn}
              </Button>
            </div>
          </form>
        </div>
      </ModalSheet>
    </div>
  );
}
