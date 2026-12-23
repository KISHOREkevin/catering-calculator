"use client";

import { useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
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
import type { UnitType } from "@/db/schema";
import { INGREDIENT_CATEGORIES } from "@/lib/constants";
import { formatCurrency, getCurrencySymbol } from "@/lib/format";
import type { IngredientDTO } from "@/lib/types";
import {
  ALLOWED_UNITS,
  formatRate,
  suggestInputUnit,
  toBaseUnit,
  UNIT_TYPE_LABELS,
  type DisplayUnit,
} from "@/lib/units";
import { Badge, Button, Card, Input, Label, Select, Textarea } from "./ui/primitives";
import { ModalSheet, useFeedback } from "./ui/app-feedback";

interface FormState {
  name: string;
  category: string;
  unitType: UnitType;
  purchasePrice: string;
  purchaseQuantity: string;
  purchaseUnit: DisplayUnit;
  notes: string;
}

const DEFAULT_FORM: FormState = {
  name: "",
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
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<IngredientDTO | null>(null);
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const { confirm, toast } = useFeedback();
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const currencySymbol = getCurrencySymbol();

  const categories = useMemo(() => {
    const set = new Set(initialIngredients.map((i) => i.category));
    return Array.from(set).sort();
  }, [initialIngredients]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialIngredients.filter((ing) => {
      const matchCat = categoryFilter === "ALL" || ing.category === categoryFilter;
      const matchSearch =
        !q ||
        ing.name.toLowerCase().includes(q) ||
        ing.category.toLowerCase().includes(q);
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
      return `${formatCurrency((price / base) * 100)} / 100 g · ${formatCurrency(price / base)} / g`;
    }
    if (form.unitType === "volume") {
      return `${formatCurrency((price / base) * 100)} / 100 ml · ${formatCurrency(price / base)} / ml`;
    }
    return `${formatCurrency(price / base)} / piece`;
  }, [form.purchasePrice, form.purchaseQuantity, form.purchaseUnit, form.unitType]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    startTransition(async () => {
      const payload = {
        name: form.name,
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
          ? `Updated "${form.name}". Reports reflect the new price.`
          : `Added "${form.name}".`,
      );
    });
  }

  async function handleDelete(ing: IngredientDTO) {
    const ok = await confirm({
      title: `Delete "${ing.name}"?`,
      description:
        ing.usedInFoodCount > 0
          ? `This ingredient is currently used in ${ing.usedInFoodCount} food(s) and cannot be removed until taken out of those recipes.`
          : "This ingredient and its market price will be permanently removed.",
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await deleteIngredientAction(ing.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`Deleted "${ing.name}".`);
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
              placeholder="Search ingredients..."
              className="pl-9"
            />
          </div>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="sm:w-52"
          >
            <option value="ALL">All categories ({initialIngredients.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Ingredient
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
                ? "No ingredients added yet"
                : "No ingredients match your search"}
            </div>
            <p className="text-sm text-zinc-500 max-w-sm mx-auto">
              {initialIngredients.length === 0
                ? "Add items like Rice, Chicken, Oil, or Spices along with their market price (e.g. ₹120 per 1 kg)."
                : "Try clearing the search term or picking a different category."}
            </p>
            {initialIngredients.length === 0 && (
              <Button onClick={openCreate} className="mt-2">
                <Plus className="h-4 w-4" />
                Add your first ingredient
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
                    ? `${formatCurrency(perBase * 100)} / 100 g`
                    : ing.unitType === "volume"
                      ? `${formatCurrency(perBase * 100)} / 100 ml`
                      : `${formatCurrency(perBase)} / pc`;

                return (
                  <div key={ing.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-zinc-900">
                          {ing.name}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <Badge>{ing.category}</Badge>
                          {ing.usedInFoodCount > 0 && (
                            <Badge variant="teal">
                              {ing.usedInFoodCount}{" "}
                              {ing.usedInFoodCount === 1 ? "food" : "foods"}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-bold text-zinc-900 tabular-nums text-sm">
                          {formatRate(
                            ing.purchasePrice,
                            ing.purchaseQuantity,
                            ing.unitType,
                            formatCurrency,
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
                        Edit Price
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={isPending}
                        onClick={() => handleDelete(ing)}
                        className="w-full"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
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
                    <th className="px-4 py-3">Ingredient</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Market Rate</th>
                    <th className="px-4 py-3">Unit Cost</th>
                    <th className="px-4 py-3">Used In</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efede7]">
                  {filtered.map((ing) => {
                    const perBase = ing.purchasePrice / ing.purchaseQuantity;
                    const unitCostLabel =
                      ing.unitType === "weight"
                        ? `${formatCurrency(perBase * 100)} / 100 g`
                        : ing.unitType === "volume"
                          ? `${formatCurrency(perBase * 100)} / 100 ml`
                          : `${formatCurrency(perBase)} / pc`;

                    return (
                      <tr
                        key={ing.id}
                        className="hover:bg-zinc-50/60 transition-colors"
                      >
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-zinc-900">
                            {ing.name}
                          </div>
                          {ing.notes && (
                            <div className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                              {ing.notes}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge>{ing.category}</Badge>
                        </td>
                        <td className="px-4 py-3.5 font-medium tabular-nums text-zinc-900">
                          {formatRate(
                            ing.purchasePrice,
                            ing.purchaseQuantity,
                            ing.unitType,
                            formatCurrency,
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-zinc-500 tabular-nums">
                          {unitCostLabel}
                        </td>
                        <td className="px-4 py-3.5">
                          {ing.usedInFoodCount > 0 ? (
                            <Badge variant="teal">
                              {ing.usedInFoodCount}{" "}
                              {ing.usedInFoodCount === 1 ? "food" : "foods"}
                            </Badge>
                          ) : (
                            <span className="text-xs text-zinc-400">Unused</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(ing)}
                              aria-label={`Edit ${ing.name}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isPending}
                              onClick={() => handleDelete(ing)}
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              aria-label={`Delete ${ing.name}`}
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
        title={editing ? "Edit Ingredient" : "Add Ingredient"}
        subtitle="Enter the market price for the pack size you normally buy."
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
                <Label htmlFor="ing-name">Ingredient Name *</Label>
                <Input
                  id="ing-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Basmati Rice"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ing-category">Category *</Label>
                  <Select
                    id="ing-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    {INGREDIENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <Label htmlFor="ing-unit-type">Measured By *</Label>
                  <Select
                    id="ing-unit-type"
                    value={form.unitType}
                    disabled={Boolean(editing && editing.usedInFoodCount > 0)}
                    onChange={(e) =>
                      handleUnitTypeChange(e.target.value as UnitType)
                    }
                  >
                    {Object.entries(UNIT_TYPE_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </Select>
                  {editing && editing.usedInFoodCount > 0 && (
                    <p className="text-[11px] text-amber-700 mt-1">
                      Locked because used in {editing.usedInFoodCount} food(s).
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-zinc-50 border border-[#e5e2d9] p-4 space-y-3">
                <div className="text-xs font-medium text-zinc-700">
                  Purchase Rate (e.g. {currencySymbol}120 for 1 kg)
                </div>
                <div className="grid grid-cols-12 gap-2.5 items-end">
                  <div className="col-span-5">
                    <Label htmlFor="ing-price">Price ({currencySymbol}) *</Label>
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
                    />
                  </div>
                  <div className="col-span-4">
                    <Label htmlFor="ing-qty">Per Quantity *</Label>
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
                    />
                  </div>
                  <div className="col-span-3">
                    <Label htmlFor="ing-unit">Unit</Label>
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
                {liveUnitCostPreview && (
                  <p className="text-xs text-teal-800 font-medium tabular-nums">
                    Calculated rate: {liveUnitCostPreview}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="ing-notes">Notes (optional)</Label>
                <Textarea
                  id="ing-notes"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Preferred brand, wholesale vendor, quality note..."
                />
              </div>

              <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending
                    ? "Saving..."
                    : editing
                      ? "Save Changes"
                      : "Add Ingredient"}
                </Button>
              </div>
            </form>
        </div>
      </ModalSheet>
    </div>
  );
}
