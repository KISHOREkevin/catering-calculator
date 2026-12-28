import type { UnitType } from "@/db/schema";

export interface CalcIngredient {
  id: string;
  name: string;
  nameTa?: string | null;
  category: string;
  unitType: UnitType;
  purchasePrice: number;
  purchaseQuantity: number; // base unit: g / ml / pcs
}

export interface CalcFoodIngredient {
  ingredientId: string;
  quantityPerBatch: number; // base unit for food.defaultServings
  ingredient: CalcIngredient;
}

export interface CalcFood {
  id: string;
  name: string;
  nameTa?: string | null;
  category: string;
  defaultServings: number;
  items: CalcFoodIngredient[];
}

export interface SelectedFoodInput {
  foodId: string;
  guestCountOverride?: number | null;
}

export interface IngredientUsageBreakdown {
  foodId: string;
  foodName: string;
  foodNameTa?: string | null;
  guests: number;
  rawBaseQty: number;
  finalBaseQty: number;
  cost: number;
}

export interface ReportIngredientRow {
  ingredientId: string;
  name: string;
  nameTa?: string | null;
  category: string;
  unitType: UnitType;
  purchasePrice: number;
  purchaseQuantity: number;
  costPerBaseUnit: number;
  rawBaseQty: number;
  finalBaseQty: number;
  // For count items we also track ceiled purchase cost so budgets reflect whole units
  billableBaseQty: number;
  estimatedCost: number;
  usedIn: IngredientUsageBreakdown[];
}

export interface ReportFoodSummary {
  foodId: string;
  foodName: string;
  foodNameTa?: string | null;
  category: string;
  guests: number;
  defaultServings: number;
  estimatedCost: number;
  costPerGuest: number;
}

export interface ReportCategoryGroup {
  category: string;
  subtotalCost: number;
  items: ReportIngredientRow[];
}

export interface CateringReport {
  guestCount: number;
  bufferPercent: number;
  selectedFoodCount: number;
  uniqueIngredientCount: number;
  grandTotal: number;
  costPerGuest: number;
  foods: ReportFoodSummary[];
  items: ReportIngredientRow[];
  categories: ReportCategoryGroup[];
}

/**
 * Pure, deterministic catering calculator.
 * - Keeps full floating-point precision during aggregation.
 * - Rounds count items up (`Math.ceil`) when calculating purchasable quantity & cost.
 * - Merges shared ingredients across multiple selected foods into one shopping row.
 */
export function calculateCateringReport(params: {
  guestCount: number;
  bufferPercent: number;
  foods: CalcFood[];
  selections: SelectedFoodInput[];
}): CateringReport {
  const guestCount = Math.max(0, Math.floor(params.guestCount));
  const bufferPercent = Math.max(0, params.bufferPercent || 0);
  const bufferFactor = 1 + bufferPercent / 100;

  const foodMap = new Map<string, CalcFood>(params.foods.map((f) => [f.id, f]));
  const aggregated = new Map<string, ReportIngredientRow>();
  const foodSummaries: ReportFoodSummary[] = [];

  for (const sel of params.selections) {
    const food = foodMap.get(sel.foodId);
    if (!food) continue;

    const effectiveGuests =
      sel.guestCountOverride && sel.guestCountOverride > 0
        ? Math.floor(sel.guestCountOverride)
        : guestCount;

    const safeServings = Math.max(1, food.defaultServings);
    const multiplier = effectiveGuests / safeServings;

    let foodEstimatedCost = 0;

    for (const item of food.items) {
      const ing = item.ingredient;
      if (ing.purchaseQuantity <= 0) continue;

      const costPerBaseUnit = ing.purchasePrice / ing.purchaseQuantity;
      const rawBaseQty = item.quantityPerBatch * multiplier;
      const finalBaseQty = rawBaseQty * bufferFactor;
      const usageCost = finalBaseQty * costPerBaseUnit;

      foodEstimatedCost += usageCost;

      const existing = aggregated.get(ing.id);
      const breakdown: IngredientUsageBreakdown = {
        foodId: food.id,
        foodName: food.name,
        foodNameTa: food.nameTa,
        guests: effectiveGuests,
        rawBaseQty,
        finalBaseQty,
        cost: usageCost,
      };

      if (existing) {
        existing.rawBaseQty += rawBaseQty;
        existing.finalBaseQty += finalBaseQty;
        existing.usedIn.push(breakdown);
      } else {
        aggregated.set(ing.id, {
          ingredientId: ing.id,
          name: ing.name,
          nameTa: ing.nameTa,
          category: ing.category,
          unitType: ing.unitType,
          purchasePrice: ing.purchasePrice,
          purchaseQuantity: ing.purchaseQuantity,
          costPerBaseUnit,
          rawBaseQty,
          finalBaseQty,
          billableBaseQty: finalBaseQty,
          estimatedCost: 0,
          usedIn: [breakdown],
        });
      }
    }

    foodSummaries.push({
      foodId: food.id,
      foodName: food.name,
      foodNameTa: food.nameTa,
      category: food.category,
      guests: effectiveGuests,
      defaultServings: safeServings,
      estimatedCost: foodEstimatedCost,
      costPerGuest: effectiveGuests > 0 ? foodEstimatedCost / effectiveGuests : 0,
    });
  }

  let grandTotal = 0;
  const items = Array.from(aggregated.values()).map((row) => {
    const billableBaseQty =
      row.unitType === "count"
        ? Math.ceil(row.finalBaseQty - 1e-9)
        : row.finalBaseQty;
    const estimatedCost = billableBaseQty * row.costPerBaseUnit;
    grandTotal += estimatedCost;
    return {
      ...row,
      billableBaseQty,
      estimatedCost,
    };
  });

  items.sort((a, b) => {
    const catCmp = a.category.localeCompare(b.category);
    return catCmp !== 0 ? catCmp : a.name.localeCompare(b.name);
  });

  const categoryMap = new Map<string, ReportCategoryGroup>();
  for (const row of items) {
    const existing = categoryMap.get(row.category);
    if (existing) {
      existing.items.push(row);
      existing.subtotalCost += row.estimatedCost;
    } else {
      categoryMap.set(row.category, {
        category: row.category,
        subtotalCost: row.estimatedCost,
        items: [row],
      });
    }
  }

  const categories = Array.from(categoryMap.values()).sort((a, b) =>
    a.category.localeCompare(b.category),
  );

  return {
    guestCount,
    bufferPercent,
    selectedFoodCount: foodSummaries.length,
    uniqueIngredientCount: items.length,
    grandTotal,
    costPerGuest: guestCount > 0 ? grandTotal / guestCount : 0,
    foods: foodSummaries,
    items,
    categories,
  };
}

/**
 * Computes cost for a single food per serving (used on /foods and recipe builder).
 */
export function calculateFoodPerServingCost(food: CalcFood): number {
  const safeServings = Math.max(1, food.defaultServings);
  const batchCost = food.items.reduce((sum, item) => {
    if (item.ingredient.purchaseQuantity <= 0) return sum;
    return (
      sum +
      item.quantityPerBatch *
        (item.ingredient.purchasePrice / item.ingredient.purchaseQuantity)
    );
  }, 0);
  return batchCost / safeServings;
}
