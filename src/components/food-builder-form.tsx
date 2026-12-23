"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { createFoodAction, updateFoodAction } from "@/actions/foods";
import { FOOD_CATEGORIES } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import type { FoodDTO, IngredientDTO } from "@/lib/types";
import {
  ALLOWED_UNITS,
  formatRate,
  suggestInputUnit,
  toBaseUnit,
  type DisplayUnit,
} from "@/lib/units";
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
  const { toast } = useFeedback();
  const [name, setName] = useState(existingFood?.name ?? "");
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
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.key !== key) : prev));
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
        existingFood ? `Updated "${name}".` : `Saved "${name}".`,
      );
      router.push("/foods");
    });
  }

  if (ingredients.length === 0) {
    return (
      <Card className="p-8 text-center space-y-3">
        <h2 className="text-lg font-semibold text-zinc-900">
          Add ingredients first
        </h2>
        <p className="text-sm text-zinc-600 max-w-md mx-auto">
          Before creating a food recipe, add at least one ingredient (with its market price) in the Ingredients page.
        </p>
        <Link
          href="/ingredients"
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-sm font-medium"
        >
          Go to Ingredients
        </Link>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/foods"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Foods
        </Link>
        <div className="flex items-center gap-2">
          <Badge variant="teal" className="tabular-nums text-xs py-1 px-3">
            Est. {formatCurrency(costPreview.perGuest)} / guest
          </Badge>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Basic Info */}
      <Card className="p-6 space-y-4">
        <h2 className="text-base font-semibold text-zinc-900">Food Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-6">
            <Label htmlFor="food-name">Food / Dish Name *</Label>
            <Input
              id="food-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chicken Dum Biryani"
            />
          </div>
          <div className="sm:col-span-3">
            <Label htmlFor="food-category">Category *</Label>
            <Select
              id="food-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {FOOD_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-3">
            <Label htmlFor="food-servings">Recipe Base Servings *</Label>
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
          Tip: Enter ingredient amounts for <strong>{servingsNum}</strong>{" "}
          {servingsNum === 1 ? "guest" : "guests"} below. The calculator will automatically scale them to any guest count (e.g. 50, 200, or 1000 guests).
        </p>
        <div>
          <Label htmlFor="food-desc">Description (optional)</Label>
          <Textarea
            id="food-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short note about this dish or serving style..."
          />
        </div>
      </Card>

      {/* Ingredients Builder */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              Recipe Ingredients (for {servingsNum}{" "}
              {servingsNum === 1 ? "guest" : "guests"})
            </h2>
            <p className="text-xs text-zinc-500">
              Select each ingredient and how much is needed for this batch size.
            </p>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={addRow}>
            <Plus className="h-4 w-4" />
            Add Row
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
                  <Label>Ingredient #{idx + 1}</Label>
                  <Select
                    value={row.ingredientId}
                    onChange={(e) =>
                      updateRowIngredient(row.key, e.target.value)
                    }
                    required
                  >
                    <option value="" disabled>
                      Choose ingredient...
                    </option>
                    {ingredients.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} ({i.category})
                      </option>
                    ))}
                  </Select>
                  {ing && (
                    <p className="text-[11px] text-zinc-500 mt-1 tabular-nums">
                      Rate:{" "}
                      {formatRate(
                        ing.purchasePrice,
                        ing.purchaseQuantity,
                        ing.unitType,
                        formatCurrency,
                      )}
                    </p>
                  )}
                </div>

                <div className="col-span-5 sm:col-span-3">
                  <Label>Quantity</Label>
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
                    placeholder="e.g. 120"
                  />
                </div>

                <div className="col-span-4 sm:col-span-2">
                  <Label>Unit</Label>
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
            Batch total for{" "}
            <strong className="tabular-nums">{servingsNum}</strong>{" "}
            {servingsNum === 1 ? "guest" : "guests"}:{" "}
            <strong className="tabular-nums">
              {formatCurrency(costPreview.batchCost)}
            </strong>
          </div>
          <div className="text-sm font-bold text-teal-900 tabular-nums">
            Cost per guest: {formatCurrency(costPreview.perGuest)}
          </div>
        </div>
      </Card>

      {/* Sticky mobile save bar */}
      <div className="sticky bottom-[4.5rem] md:static z-20 rounded-2xl md:rounded-none border border-teal-200 md:border-none bg-white/95 md:bg-transparent backdrop-blur p-3 md:p-0 shadow-lg md:shadow-none flex items-center justify-between md:justify-end gap-3">
        <div className="md:hidden min-w-0">
          <div className="text-[11px] text-zinc-500">Est. per guest</div>
          <div className="text-base font-bold text-teal-800 tabular-nums">
            {formatCurrency(costPreview.perGuest)}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/foods"
            className="hidden sm:inline-flex rounded-lg border border-[#d6d2c7] bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            Cancel
          </Link>
          <Button type="submit" disabled={isPending} size="lg">
            <Save className="h-4 w-4" />
            {isPending
              ? "Saving..."
              : existingFood
                ? "Update Food"
                : "Save Food"}
          </Button>
        </div>
      </div>
    </form>
  );
}
