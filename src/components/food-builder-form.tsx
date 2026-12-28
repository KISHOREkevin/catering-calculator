"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { AlertCircle, ArrowLeft, Languages, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { createFoodAction, updateFoodAction } from "@/actions/foods";
import { translateToTamilAction } from "@/actions/translate";
import { FOOD_CATEGORIES } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import {
  formatRateLocalized,
  translateCategory,
  translateItemName,
} from "@/lib/i18n";
import type { FoodDTO, IngredientDTO } from "@/lib/types";
import {
  ALLOWED_UNITS,
  suggestInputUnit,
  toBaseUnit,
  type DisplayUnit,
} from "@/lib/units";
import { useLanguage } from "./language-provider";
import { Badge, Button, Card, Input, Label, Select, Textarea } from "./ui/primitives";
import { useFeedback } from "./ui/app-feedback";

interface RecipeRowState {
  key: string;
  ingredientId: string;
  quantity: string;
  unit: DisplayUnit;
}

function makeRowKey() {
  return Math.random().toString(36).slice(2, 10);
}

export function FoodBuilderForm({
  ingredients,
  existingFood,
}: {
  ingredients: IngredientDTO[];
  existingFood?: FoodDTO;
}) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const { toast } = useFeedback();
  const [name, setName] = useState(existingFood?.name ?? "");
  const [nameTa, setNameTa] = useState(existingFood?.nameTa ?? "");
  const [isTranslating, startTranslate] = useTransition();
  const [category, setCategory] = useState(
    existingFood?.category ?? "Main Course",
  );
  const [description, setDescription] = useState(
    existingFood?.description ?? "",
  );
  const [defaultServings, setDefaultServings] = useState(
    String(existingFood?.defaultServings ?? 10),
  );
  const [rows, setRows] = useState<RecipeRowState[]>(() => {
    if (existingFood && existingFood.items.length > 0) {
      return existingFood.items.map((item) => {
        const s = suggestInputUnit(item.quantityPerBatch, item.unitType);
        return {
          key: makeRowKey(),
          ingredientId: item.ingredientId,
          quantity: String(s.value),
          unit: s.unit,
        };
      });
    }
    const first = ingredients[0];
    return [
      {
        key: makeRowKey(),
        ingredientId: first?.id ?? "",
        quantity: "",
        unit: first
          ? first.unitType === "weight"
            ? "g"
            : first.unitType === "volume"
              ? "ml"
              : "pcs"
          : "g",
      },
    ];
  });
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const ingMap = useMemo(
    () => new Map(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );

  function addRow() {
    const usedIds = new Set(rows.map((r) => r.ingredientId));
    const nextIng =
      ingredients.find((i) => !usedIds.has(i.id)) ?? ingredients[0];
    setRows((prev) => [
      ...prev,
      {
        key: makeRowKey(),
        ingredientId: nextIng?.id ?? "",
        quantity: "",
        unit: nextIng
          ? nextIng.unitType === "weight"
            ? "g"
            : nextIng.unitType === "volume"
              ? "ml"
              : "pcs"
          : "g",
      },
    ]);
  }

  function removeRow(key: string) {
    setRows((prev) =>
      prev.length > 1 ? prev.filter((r) => r.key !== key) : prev,
    );
  }

  function updateRowIngredient(key: string, nextIngId: string) {
    const ing = ingMap.get(nextIngId);
    const defaultUnit: DisplayUnit = ing
      ? ing.unitType === "weight"
        ? "g"
        : ing.unitType === "volume"
          ? "ml"
          : "pcs"
      : "g";
    setRows((prev) =>
      prev.map((r) =>
        r.key === key
          ? { ...r, ingredientId: nextIngId, unit: defaultUnit }
          : r,
      ),
    );
  }

  function updateRowField<K extends keyof RecipeRowState>(
    key: string,
    field: K,
    value: RecipeRowState[K],
  ) {
    setRows((prev) =>
      prev.map((r) => (r.key === key ? { ...r, [field]: value } : r)),
    );
  }

  const servingsNum = Math.max(1, Number(defaultServings) || 1);

  const costPreview = useMemo(() => {
    let batchCost = 0;
    const rowCosts = new Map<string, number>();
    for (const r of rows) {
      const ing = ingMap.get(r.ingredientId);
      const qty = Number(r.quantity);
      if (!ing || !qty || qty <= 0 || ing.purchaseQuantity <= 0) {
        rowCosts.set(r.key, 0);
        continue;
      }
      const baseQty = toBaseUnit(qty, r.unit);
      const c = baseQty * (ing.purchasePrice / ing.purchaseQuantity);
      rowCosts.set(r.key, c);
      batchCost += c;
    }
    return {
      batchCost,
      perGuest: batchCost / servingsNum,
      rowCosts,
    };
  }, [rows, ingMap, servingsNum]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const payload = {
        name,
        nameTa,
        category,
        description,
        defaultServings: Number(defaultServings),
        ingredients: rows.map((r) => ({
          ingredientId: r.ingredientId,
          quantity: Number(r.quantity),
          unit: r.unit,
        })),
      };

      const res = existingFood
        ? await updateFoodAction(existingFood.id, payload)
        : await createFoodAction(payload);

      if (!res.ok) {
        setError(res.error);
        return;
      }

      toast.success(
        existingFood
          ? locale === "ta"
            ? `"${name}" புதுப்பிக்கப்பட்டது.`
            : `Updated "${name}".`
          : locale === "ta"
            ? `"${name}" சேமிக்கப்பட்டது.`
            : `Saved "${name}".`,
      );
      router.push("/foods");
    });
  }

  if (ingredients.length === 0) {
    return (
      <Card className="p-8 text-center space-y-3">
        <h2 className="text-lg font-semibold text-zinc-900">
          {t.foods.needIngredientsTitle}
        </h2>
        <p className="text-sm text-zinc-600 max-w-md mx-auto">
          {t.foods.needIngredientsDesc}
        </p>
        <Link
          href="/ingredients"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-sm font-medium"
        >
          {t.foods.goToIngredients}
        </Link>
      </Card>
    );
  }

  function handleAutoTranslate() {
    if (!name.trim()) {
      toast.info(t.ingredients.translateEnterFirst);
      return;
    }
    startTranslate(async () => {
      const res = await translateToTamilAction(name);
      if (!res.ok) {
        toast.error(t.ingredients.translateFailed);
        return;
      }
      setNameTa(res.data.translated);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/foods"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.foods.backToFoods}
        </Link>
        <Badge variant="teal" className="tabular-nums text-xs py-1 px-3">
          {t.foods.estPerGuestShort}: {formatCurrency(costPreview.perGuest)}
        </Badge>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Basic Info */}
      <Card className="p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-zinc-900">
          {t.foods.detailsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-6">
            <Label htmlFor="food-name">{t.foods.foodNameLabel}</Label>
            <Input
              id="food-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.foods.foodNamePlaceholder}
            />
          </div>
          <div className="sm:col-span-6">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <Label htmlFor="food-name-ta" className="mb-0">
                {t.foods.foodNameTaLabel}
              </Label>
              <button
                type="button"
                disabled={isTranslating || !name.trim()}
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
              id="food-name-ta"
              value={nameTa}
              onChange={(e) => setNameTa(e.target.value)}
              placeholder={t.foods.foodNameTaPlaceholder}
            />
          </div>
          <div className="sm:col-span-6">
            <Label htmlFor="food-category">{t.foods.categoryLabel}</Label>
            <Select
              id="food-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {FOOD_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {translateCategory(cat, locale)}
                </option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-6">
            <Label htmlFor="food-servings">{t.foods.servingsLabel}</Label>
            <Input
              id="food-servings"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              required
              value={defaultServings}
              onChange={(e) => setDefaultServings(e.target.value)}
            />
          </div>
        </div>
        <p className="text-xs text-zinc-500">
          {t.foods.servingsTipStart} <strong>{servingsNum}</strong>{" "}
          {servingsNum === 1 ? t.common.guest : t.common.guests}{" "}
          {t.foods.servingsTipEnd}
        </p>
        <div>
          <Label htmlFor="food-desc">{t.foods.descLabel}</Label>
          <Textarea
            id="food-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t.foods.descPlaceholder}
          />
        </div>
      </Card>

      {/* Ingredients Builder */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              {t.foods.recipeIngredientsTitle} ({servingsNum}{" "}
              {servingsNum === 1 ? t.common.guest : t.common.guests})
            </h2>
            <p className="text-xs text-zinc-500">
              {t.foods.recipeIngredientsSub}
            </p>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={addRow}>
            <Plus className="h-4 w-4" />
            {t.foods.addRow}
          </Button>
        </div>

        <div className="space-y-3">
          {rows.map((row, idx) => {
            const ing = ingMap.get(row.ingredientId);
            const allowedUnits = ing ? ALLOWED_UNITS[ing.unitType] : ["g"];
            const rowCost = costPreview.rowCosts.get(row.key) ?? 0;

            return (
              <div
                key={row.key}
                className="grid grid-cols-12 gap-2.5 items-end rounded-xl border border-[#efede7] bg-zinc-50/70 p-3"
              >
                <div className="col-span-12 sm:col-span-5">
                  <Label>
                    {t.foods.ingredientN} #{idx + 1}
                  </Label>
                  <Select
                    value={row.ingredientId}
                    onChange={(e) =>
                      updateRowIngredient(row.key, e.target.value)
                    }
                    required
                  >
                    <option value="" disabled>
                      {t.foods.chooseIngredient}
                    </option>
                    {ingredients.map((i) => (
                      <option key={i.id} value={i.id}>
                        {translateItemName(i.name, locale, i.nameTa)} (
                        {translateCategory(i.category, locale)})
                      </option>
                    ))}
                  </Select>
                  {ing && (
                    <p className="text-[11px] text-zinc-500 mt-1 tabular-nums">
                      {t.foods.rateLabel}{" "}
                      {formatRateLocalized(
                        ing.purchasePrice,
                        ing.purchaseQuantity,
                        ing.unitType,
                        formatCurrency,
                        locale,
                      )}
                    </p>
                  )}
                </div>

                <div className="col-span-5 sm:col-span-3">
                  <Label>{t.foods.quantityLabel}</Label>
                  <Input
                    type="number"
                    inputMode="decimal"
                    step="0.001"
                    min="0.001"
                    required
                    value={row.quantity}
                    onChange={(e) =>
                      updateRowField(row.key, "quantity", e.target.value)
                    }
                    placeholder="120"
                  />
                </div>

                <div className="col-span-4 sm:col-span-2">
                  <Label>{t.foods.unitLabel}</Label>
                  <Select
                    value={row.unit}
                    onChange={(e) =>
                      updateRowField(
                        row.key,
                        "unit",
                        e.target.value as DisplayUnit,
                      )
                    }
                  >
                    {allowedUnits.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="col-span-3 sm:col-span-2 flex flex-col sm:flex-row items-end sm:items-center justify-end gap-1 sm:gap-2 pb-0.5 sm:pb-1">
                  <span className="text-xs font-semibold text-zinc-800 tabular-nums">
                    {formatCurrency(rowCost)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeRow(row.key)}
                    disabled={rows.length === 1}
                    className="p-2 sm:p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 cursor-pointer"
                    aria-label="Remove row"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl bg-teal-50/70 border border-teal-100 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-xs text-teal-900">
            {t.foods.batchTotalLabel}{" "}
            <strong className="tabular-nums">{servingsNum}</strong>{" "}
            {servingsNum === 1 ? t.common.guest : t.common.guests}:{" "}
            <strong className="tabular-nums">
              {formatCurrency(costPreview.batchCost)}
            </strong>
          </div>
          <div className="text-sm font-bold text-teal-900 tabular-nums">
            {t.foods.costPerGuestLabel} {formatCurrency(costPreview.perGuest)}
          </div>
        </div>
      </Card>

      {/* Sticky mobile save bar */}
      <div className="sticky bottom-[4.5rem] md:static z-20 rounded-2xl md:rounded-none border border-teal-200 md:border-none bg-white/95 md:bg-transparent backdrop-blur p-3 md:p-0 shadow-lg md:shadow-none flex items-center justify-between md:justify-end gap-3">
        <div className="md:hidden min-w-0">
          <div className="text-[11px] text-zinc-500">
            {t.foods.estPerGuestShort}
          </div>
          <div className="text-base font-bold text-teal-800 tabular-nums">
            {formatCurrency(costPreview.perGuest)}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/foods"
            className="hidden sm:inline-flex rounded-xl border border-[#d6d2c7] bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            {t.common.cancel}
          </Link>
          <Button type="submit" loading={isPending} size="lg">
            {!isPending && <Save className="h-4 w-4" />}
            {isPending
              ? t.common.saving
              : existingFood
                ? t.foods.updateFood
                : t.foods.saveFood}
          </Button>
        </div>
      </div>
    </form>
  );
}
