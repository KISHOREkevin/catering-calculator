import type { UnitType } from "@/db/schema";

export interface IngredientDTO {
  id: string;
  name: string;
  nameTa: string;
  category: string;
  unitType: UnitType;
  purchasePrice: number;
  purchaseQuantity: number; // base unit: g / ml / pcs
  notes: string;
  updatedAt: string;
  usedInFoodCount: number;
}

export interface FoodIngredientDTO {
  ingredientId: string;
  ingredientName: string;
  ingredientNameTa: string;
  category: string;
  unitType: UnitType;
  quantityPerBatch: number; // base unit
  purchasePrice: number;
  purchaseQuantity: number;
}

export interface FoodDTO {
  id: string;
  name: string;
  nameTa: string;
  category: string;
  description: string;
  defaultServings: number;
  updatedAt: string;
  costPerServing: number;
  items: FoodIngredientDTO[];
}

export interface EventSummaryDTO {
  id: string;
  title: string;
  eventDate: string | null;
  guestCount: number;
  bufferPercent: number;
  foodCount: number;
  estimatedTotal: number;
  createdAt: string;
}

export interface EventDetailDTO {
  id: string;
  title: string;
  eventDate: string | null;
  guestCount: number;
  bufferPercent: number;
  notes: string;
  createdAt: string;
  selections: {
    foodId: string;
    guestCountOverride: number | null;
  }[];
}

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
