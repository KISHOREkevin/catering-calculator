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
import type { FoodDTO } from "@/lib/types";
import { Badge, Button, Card, Input, Select } from "./ui/primitives";
import { useFeedback } from "./ui/app-feedback";

export function FoodsList({ initialFoods }: { initialFoods: FoodDTO[] }) {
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
      const matchQ =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.items.some((i) => i.ingredientName.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }, [initialFoods, search, categoryFilter]);

  async function handleDelete(food: FoodDTO) {
    const ok = await confirm({
      title: `Delete "${food.name}"?`,
      description:
        "This dish and its recipe list will be removed. Foods used in saved events cannot be deleted.",
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await deleteFoodAction(food.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`Deleted "${food.name}".`);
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
              placeholder="Search foods or ingredients..."
              className="pl-9"
            />
          </div>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="sm:w-52"
          >
            <option value="ALL">All categories ({initialFoods.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </div>
        <Link
          href="/foods/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 hover:bg-teal-800 active:scale-[0.98] text-white px-4 py-2.5 sm:py-2 min-h-[42px] sm:min-h-0 text-sm font-medium shadow-sm transition-all"
        >
          <Plus className="h-4 w-4" />
          Create Food
        </Link>
      </Card>

      {filtered.length === 0 ? (
        <Card className="py-16 px-6 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center">
            <ChefHat className="h-6 w-6" />
          </div>
          <div className="font-medium text-zinc-800">
            {initialFoods.length === 0
              ? "No foods created yet"
              : "No foods match your filter"}
          </div>
          <p className="text-sm text-zinc-500 max-w-sm mx-auto">
            {initialFoods.length === 0
              ? "Create dishes like Chicken Biryani, Raita, or Gulab Jamun and specify how many grams of each ingredient are needed."
              : "Try another search keyword or category."}
          </p>
          {initialFoods.length === 0 && (
            <Link
              href="/foods/new"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-sm font-medium shadow-sm mt-2"
            >
              <Plus className="h-4 w-4" />
              Create your first food
            </Link>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((food) => (
            <Card key={food.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="teal">{food.category}</Badge>
                  <span className="text-xs text-zinc-500 tabular-nums">
                    Base: {food.defaultServings}{" "}
                    {food.defaultServings === 1 ? "guest" : "guests"}
                  </span>
                </div>
                <div>
                  <h2 className="text-base font-semibold text-zinc-900">
                    {food.name}
                  </h2>
                  {food.description && (
                    <p className="text-xs text-zinc-500 mt-1 line-clamp-2">
                      {food.description}
                    </p>
                  )}
                </div>
                <div className="rounded-xl bg-zinc-50 border border-[#efede7] px-3.5 py-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-zinc-500">
                      Est. cost / guest
                    </div>
                    <div className="text-lg font-bold text-teal-800 tabular-nums">
                      {formatCurrency(food.costPerServing)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-zinc-500">Ingredients</div>
                    <div className="text-sm font-semibold text-zinc-800 tabular-nums">
                      {food.items.length} items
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
                  Calculate
                </Link>
                <div className="flex items-center gap-1">
                  <Link
                    href={`/foods/${food.id}`}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleDelete(food)}
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    aria-label={`Delete ${food.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
