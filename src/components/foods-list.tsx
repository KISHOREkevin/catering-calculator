"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import {
  Calculator,
  ChefHat,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { deleteFoodAction } from "@/actions/foods";
import { formatCurrency } from "@/lib/format";
import { translateCategory, translateItemName } from "@/lib/i18n";
import type { FoodDTO } from "@/lib/types";
import { useLanguage } from "./language-provider";
import { Badge, Button, Card, Input, Select } from "./ui/primitives";
import { useFeedback } from "./ui/app-feedback";

export function FoodsList({ initialFoods }: { initialFoods: FoodDTO[] }) {
  const { locale, t } = useLanguage();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const { confirm, toast } = useFeedback();
  const [isPending, startTransition] = useTransition();

  const categories = useMemo(() => {
    return Array.from(new Set(initialFoods.map((f) => f.category))).sort();
  }, [initialFoods]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialFoods.filter((f) => {
      const matchCat = categoryFilter === "ALL" || f.category === categoryFilter;
      const taName = translateItemName(f.name, "ta", f.nameTa).toLowerCase();
      const matchQ =
        !q ||
        f.name.toLowerCase().includes(q) ||
        taName.includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.items.some(
          (i) =>
            i.ingredientName.toLowerCase().includes(q) ||
            translateItemName(i.ingredientName, "ta", i.ingredientNameTa)
              .toLowerCase()
              .includes(q),
        );
      return matchCat && matchQ;
    });
  }, [initialFoods, search, categoryFilter]);

  async function handleDelete(food: FoodDTO) {
    const displayName = translateItemName(food.name, locale, food.nameTa);
    const ok = await confirm({
      title: `${t.common.delete} "${displayName}"?`,
      description: t.foods.deleteDesc,
      confirmLabel: t.common.delete,
      cancelLabel: t.common.cancel,
      tone: "danger",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await deleteFoodAction(food.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(
        locale === "ta"
          ? `"${displayName}" நீக்கப்பட்டது.`
          : `Deleted "${displayName}".`,
      );
    });
  }

  return (
    <div className="space-y-5">
      <Card className="p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.foods.searchPlaceholder}
              className="pl-9"
            />
          </div>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="sm:w-56"
          >
            <option value="ALL">
              {t.common.allCategories} ({initialFoods.length})
            </option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {translateCategory(cat, locale)}
              </option>
            ))}
          </Select>
        </div>
        <Link
          href="/foods/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 active:scale-[0.98] text-white px-4 py-2.5 sm:py-2 min-h-[42px] sm:min-h-[40px] text-sm font-medium shadow-sm transition-all shrink-0"
        >
          <Plus className="h-4 w-4" />
          {t.foods.createBtn}
        </Link>
      </Card>

      {filtered.length === 0 ? (
        <Card className="py-16 px-6 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center">
            <ChefHat className="h-6 w-6" />
          </div>
          <div className="font-medium text-zinc-800">
            {initialFoods.length === 0
              ? t.foods.emptyTitle
              : t.foods.noMatchTitle}
          </div>
          <p className="text-sm text-zinc-500 max-w-sm mx-auto">
            {initialFoods.length === 0
              ? t.foods.emptyDesc
              : t.foods.noMatchDesc}
          </p>
          {initialFoods.length === 0 && (
            <Link
              href="/foods/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-sm font-medium shadow-sm mt-2"
            >
              <Plus className="h-4 w-4" />
              {t.foods.createFirstBtn}
            </Link>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((food) => {
            const displayName = translateItemName(food.name, locale, food.nameTa);
            return (
              <Card
                key={food.id}
                className="p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="teal">
                      {translateCategory(food.category, locale)}
                    </Badge>
                    <span className="text-xs text-zinc-500 tabular-nums">
                      {t.foods.baseLabel} {food.defaultServings}{" "}
                      {food.defaultServings === 1
                        ? t.common.guest
                        : t.common.guests}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">
                      {displayName}
                    </h2>
                    {locale === "ta" && displayName !== food.name && (
                      <div className="text-[11px] text-zinc-400">
                        {food.name}
                      </div>
                    )}
                    {food.description && (
                      <p className="text-xs text-zinc-500 mt-1 line-clamp-2">
                        {food.description}
                      </p>
                    )}
                  </div>
                  <div className="rounded-xl bg-zinc-50 border border-[#efede7] px-3.5 py-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] text-zinc-500">
                        {t.foods.estCostPerGuest}
                      </div>
                      <div className="text-lg font-bold text-teal-800 tabular-nums">
                        {formatCurrency(food.costPerServing)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-zinc-500">
                        {t.foods.ingredientsCountLabel}
                      </div>
                      <div className="text-sm font-semibold text-zinc-800 tabular-nums">
                        {food.items.length} {t.common.items}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#efede7]">
                  <Link
                    href={`/calculator?food=${food.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-900"
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    {t.foods.calculateBtn}
                  </Link>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/foods/${food.id}`}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {t.common.edit}
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleDelete(food)}
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      aria-label={`${t.common.delete} ${food.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
