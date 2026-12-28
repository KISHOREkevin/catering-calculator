import { connection } from "next/server";
import { asc, desc, eq, sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import {
  eventFoods,
  events,
  foodIngredients,
  foods,
  ingredients,
} from "@/db/schema";
import {
  calculateCateringReport,
  calculateFoodPerServingCost,
  type CalcFood,
  type CateringReport,
} from "./calculator";
import type {
  EventDetailDTO,
  EventSummaryDTO,
  FoodDTO,
  IngredientDTO,
} from "./types";

export async function getSetupStatus(): Promise<boolean> {
  await connection();
  return isDatabaseConfigured();
}

export async function getDashboardStats(): Promise<{
  dbConfigured: boolean;
  ingredientCount: number;
  foodCount: number;
  eventCount: number;
  recentEvents: EventSummaryDTO[];
}> {
  await connection();
  if (!isDatabaseConfigured()) {
    return {
      dbConfigured: false,
      ingredientCount: 0,
      foodCount: 0,
      eventCount: 0,
      recentEvents: [],
    };
  }

  const db = getDb();
  const [[ingRow], [foodRow], [eventRow], recentEvents] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(ingredients),
    db.select({ count: sql<number>`count(*)::int` }).from(foods),
    db.select({ count: sql<number>`count(*)::int` }).from(events),
    getEventsList(5),
  ]);

  return {
    dbConfigured: true,
    ingredientCount: ingRow?.count ?? 0,
    foodCount: foodRow?.count ?? 0,
    eventCount: eventRow?.count ?? 0,
    recentEvents,
  };
}

export async function getIngredients(): Promise<IngredientDTO[]> {
  await connection();
  if (!isDatabaseConfigured()) return [];

  const db = getDb();
  const [rows, usageRows] = await Promise.all([
    db
      .select()
      .from(ingredients)
      .orderBy(asc(ingredients.category), asc(ingredients.name)),
    db
      .select({
        ingredientId: foodIngredients.ingredientId,
        count: sql<number>`count(distinct ${foodIngredients.foodId})::int`,
      })
      .from(foodIngredients)
      .groupBy(foodIngredients.ingredientId),
  ]);

  const usageMap = new Map(usageRows.map((u) => [u.ingredientId, u.count]));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    nameTa: r.nameTa ?? "",
    category: r.category,
    unitType: r.unitType,
    purchasePrice: Number(r.purchasePrice),
    purchaseQuantity: Number(r.purchaseQuantity),
    notes: r.notes ?? "",
    updatedAt: r.updatedAt.toISOString(),
    usedInFoodCount: usageMap.get(r.id) ?? 0,
  }));
}

export async function getFoodsWithIngredients(): Promise<FoodDTO[]> {
  await connection();
  if (!isDatabaseConfigured()) return [];

  const db = getDb();
  const [foodRows, joinRows] = await Promise.all([
    db.select().from(foods).orderBy(asc(foods.category), asc(foods.name)),
    db
      .select({
        foodId: foodIngredients.foodId,
        quantityPerBatch: foodIngredients.quantityPerBatch,
        ingredientId: ingredients.id,
        ingredientName: ingredients.name,
        ingredientNameTa: ingredients.nameTa,
        category: ingredients.category,
        unitType: ingredients.unitType,
        purchasePrice: ingredients.purchasePrice,
        purchaseQuantity: ingredients.purchaseQuantity,
      })
      .from(foodIngredients)
      .innerJoin(ingredients, eq(foodIngredients.ingredientId, ingredients.id))
      .orderBy(asc(ingredients.category), asc(ingredients.name)),
  ]);

  const itemsByFood = new Map<string, FoodDTO["items"]>();
  for (const j of joinRows) {
    const list = itemsByFood.get(j.foodId) ?? [];
    list.push({
      ingredientId: j.ingredientId,
      ingredientName: j.ingredientName,
      ingredientNameTa: j.ingredientNameTa ?? "",
      category: j.category,
      unitType: j.unitType,
      quantityPerBatch: Number(j.quantityPerBatch),
      purchasePrice: Number(j.purchasePrice),
      purchaseQuantity: Number(j.purchaseQuantity),
    });
    itemsByFood.set(j.foodId, list);
  }

  return foodRows.map((f) => {
    const items = itemsByFood.get(f.id) ?? [];
    const calcFood = toCalcFood(f, items);
    return {
      id: f.id,
      name: f.name,
      nameTa: f.nameTa ?? "",
      category: f.category,
      description: f.description ?? "",
      defaultServings: f.defaultServings,
      updatedAt: f.updatedAt.toISOString(),
      costPerServing: calculateFoodPerServingCost(calcFood),
      items,
    };
  });
}

export async function getFoodById(id: string): Promise<FoodDTO | null> {
  await connection();
  if (!isDatabaseConfigured()) return null;

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (!isUuid) return null;

  const db = getDb();
  const [foodRow] = await db.select().from(foods).where(eq(foods.id, id));
  if (!foodRow) return null;

  const joinRows = await db
    .select({
      quantityPerBatch: foodIngredients.quantityPerBatch,
      ingredientId: ingredients.id,
      ingredientName: ingredients.name,
      ingredientNameTa: ingredients.nameTa,
      category: ingredients.category,
      unitType: ingredients.unitType,
      purchasePrice: ingredients.purchasePrice,
      purchaseQuantity: ingredients.purchaseQuantity,
    })
    .from(foodIngredients)
    .innerJoin(ingredients, eq(foodIngredients.ingredientId, ingredients.id))
    .where(eq(foodIngredients.foodId, id))
    .orderBy(asc(ingredients.category), asc(ingredients.name));

  const items = joinRows.map((j) => ({
    ingredientId: j.ingredientId,
    ingredientName: j.ingredientName,
    ingredientNameTa: j.ingredientNameTa ?? "",
    category: j.category,
    unitType: j.unitType,
    quantityPerBatch: Number(j.quantityPerBatch),
    purchasePrice: Number(j.purchasePrice),
    purchaseQuantity: Number(j.purchaseQuantity),
  }));

  const calcFood = toCalcFood(foodRow, items);
  return {
    id: foodRow.id,
    name: foodRow.name,
    nameTa: foodRow.nameTa ?? "",
    category: foodRow.category,
    description: foodRow.description ?? "",
    defaultServings: foodRow.defaultServings,
    updatedAt: foodRow.updatedAt.toISOString(),
    costPerServing: calculateFoodPerServingCost(calcFood),
    items,
  };
}

export function toCalcFood(
  food: {
    id: string;
    name: string;
    nameTa?: string | null;
    category: string;
    defaultServings: number;
  },
  items: FoodDTO["items"],
): CalcFood {
  return {
    id: food.id,
    name: food.name,
    nameTa: food.nameTa ?? "",
    category: food.category,
    defaultServings: food.defaultServings,
    items: items.map((i) => ({
      ingredientId: i.ingredientId,
      quantityPerBatch: i.quantityPerBatch,
      ingredient: {
        id: i.ingredientId,
        name: i.ingredientName,
        nameTa: i.ingredientNameTa ?? "",
        category: i.category,
        unitType: i.unitType,
        purchasePrice: i.purchasePrice,
        purchaseQuantity: i.purchaseQuantity,
      },
    })),
  };
}

export async function getEventsList(limit?: number): Promise<EventSummaryDTO[]> {
  await connection();
  if (!isDatabaseConfigured()) return [];

  const db = getDb();
  const baseQuery = db
    .select()
    .from(events)
    .orderBy(desc(events.createdAt));

  const [eventRows, efRows, allFoods] = await Promise.all([
    limit ? baseQuery.limit(limit) : baseQuery,
    db.select().from(eventFoods),
    getFoodsWithIngredients(),
  ]);

  const calcFoods = allFoods.map((f) => toCalcFood(f, f.items));
  const efByEvent = new Map<string, { foodId: string; guestCountOverride: number | null }[]>();
  for (const ef of efRows) {
    const arr = efByEvent.get(ef.eventId) ?? [];
    arr.push({
      foodId: ef.foodId,
      guestCountOverride: ef.guestCountOverride,
    });
    efByEvent.set(ef.eventId, arr);
  }

  return eventRows.map((ev) => {
    const selections = efByEvent.get(ev.id) ?? [];
    const report = calculateCateringReport({
      guestCount: ev.guestCount,
      bufferPercent: Number(ev.bufferPercent),
      foods: calcFoods,
      selections,
    });
    return {
      id: ev.id,
      title: ev.title,
      eventDate: ev.eventDate,
      guestCount: ev.guestCount,
      bufferPercent: Number(ev.bufferPercent),
      foodCount: selections.length,
      estimatedTotal: report.grandTotal,
      createdAt: ev.createdAt.toISOString(),
    };
  });
}

export async function getEventWithReport(id: string): Promise<{
  event: EventDetailDTO;
  report: CateringReport;
} | null> {
  await connection();
  if (!isDatabaseConfigured()) return null;

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (!isUuid) return null;

  const db = getDb();
  const [[ev], efRows, allFoods] = await Promise.all([
    db.select().from(events).where(eq(events.id, id)),
    db.select().from(eventFoods).where(eq(eventFoods.eventId, id)),
    getFoodsWithIngredients(),
  ]);

  if (!ev) return null;

  const selections = efRows.map((r) => ({
    foodId: r.foodId,
    guestCountOverride: r.guestCountOverride,
  }));

  const report = calculateCateringReport({
    guestCount: ev.guestCount,
    bufferPercent: Number(ev.bufferPercent),
    foods: allFoods.map((f) => toCalcFood(f, f.items)),
    selections,
  });

  return {
    event: {
      id: ev.id,
      title: ev.title,
      eventDate: ev.eventDate,
      guestCount: ev.guestCount,
      bufferPercent: Number(ev.bufferPercent),
      notes: ev.notes ?? "",
      createdAt: ev.createdAt.toISOString(),
      selections,
    },
    report,
  };
}
