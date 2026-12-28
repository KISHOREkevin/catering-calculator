"use server";

import { revalidatePath } from "next/cache";
import { eq, inArray } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { eventFoods, events, foodIngredients, foods, ingredients } from "@/db/schema";
import { ALLOWED_UNITS, toBaseUnit } from "@/lib/units";
import { foodInputSchema, type FoodInput } from "@/lib/validators";
import type { ActionResult } from "@/lib/types";

function getPgErrorCode(err: unknown): string | undefined {
  if (!err || typeof err !== "object") return undefined;
  const e = err as { code?: string; cause?: { code?: string } };
  return e.code ?? e.cause?.code;
}

async function resolveValidatedRows(data: FoodInput): Promise<
  | { ok: true; rows: { ingredientId: string; quantityPerBatch: string }[] }
  | { ok: false; error: string }
> {
  const db = getDb();
  const ids = data.ingredients.map((i) => i.ingredientId);
  const found = await db
    .select({ id: ingredients.id, name: ingredients.name, unitType: ingredients.unitType })
    .from(ingredients)
    .where(inArray(ingredients.id, ids));

  const map = new Map(found.map((f) => [f.id, f]));
  const rows: { ingredientId: string; quantityPerBatch: string }[] = [];

  for (const item of data.ingredients) {
    const ing = map.get(item.ingredientId);
    if (!ing) {
      return { ok: false, error: "One of the selected ingredients no longer exists." };
    }
    if (!ALLOWED_UNITS[ing.unitType].includes(item.unit)) {
      return {
        ok: false,
        error: `Unit "${item.unit}" does not match "${ing.name}" (${ing.unitType}).`,
      };
    }
    rows.push({
      ingredientId: item.ingredientId,
      quantityPerBatch: toBaseUnit(item.quantity, item.unit).toFixed(3),
    });
  }

  return { ok: true, rows };
}

export async function createFoodAction(
  input: FoodInput,
): Promise<ActionResult<{ id: string }>> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured yet." };
  }

  const parsed = foodInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid food details",
    };
  }

  const data = parsed.data;
  const resolved = await resolveValidatedRows(data);
  if (!resolved.ok) return resolved;

  try {
    const db = getDb();
    const [created] = await db
      .insert(foods)
      .values({
        name: data.name,
        nameTa: data.nameTa || null,
        category: data.category,
        description: data.description || null,
        defaultServings: data.defaultServings,
      })
      .returning({ id: foods.id });

    await db.insert(foodIngredients).values(
      resolved.rows.map((r) => ({
        foodId: created.id,
        ingredientId: r.ingredientId,
        quantityPerBatch: r.quantityPerBatch,
      })),
    );

    revalidatePath("/");
    revalidatePath("/foods");
    revalidatePath("/ingredients");
    revalidatePath("/calculator");
    return { ok: true, data: { id: created.id } };
  } catch (err) {
    if (getPgErrorCode(err) === "23505") {
      return { ok: false, error: `A food named "${data.name}" already exists.` };
    }
    console.error("createFoodAction error:", err);
    return { ok: false, error: "Failed to save food. Please try again." };
  }
}

export async function updateFoodAction(
  id: string,
  input: FoodInput,
): Promise<ActionResult> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured yet." };
  }

  const parsed = foodInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid food details",
    };
  }

  const data = parsed.data;
  const resolved = await resolveValidatedRows(data);
  if (!resolved.ok) return resolved;

  try {
    const db = getDb();
    await db.batch([
      db
        .update(foods)
        .set({
          name: data.name,
          nameTa: data.nameTa || null,
          category: data.category,
          description: data.description || null,
          defaultServings: data.defaultServings,
          updatedAt: new Date(),
        })
        .where(eq(foods.id, id)),
      db.delete(foodIngredients).where(eq(foodIngredients.foodId, id)),
      db.insert(foodIngredients).values(
        resolved.rows.map((r) => ({
          foodId: id,
          ingredientId: r.ingredientId,
          quantityPerBatch: r.quantityPerBatch,
        })),
      ),
    ]);

    revalidatePath("/");
    revalidatePath("/foods");
    revalidatePath(`/foods/${id}`);
    revalidatePath("/ingredients");
    revalidatePath("/calculator");
    revalidatePath("/events");
    return { ok: true, data: undefined };
  } catch (err) {
    if (getPgErrorCode(err) === "23505") {
      return { ok: false, error: `Another food named "${data.name}" already exists.` };
    }
    console.error("updateFoodAction error:", err);
    return { ok: false, error: "Failed to update food." };
  }
}

export async function deleteFoodAction(id: string): Promise<ActionResult> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured yet." };
  }

  try {
    const db = getDb();
    const used = await db
      .select({ eventTitle: events.title })
      .from(eventFoods)
      .innerJoin(events, eq(eventFoods.eventId, events.id))
      .where(eq(eventFoods.foodId, id));

    if (used.length > 0) {
      const titles = used.map((u) => u.eventTitle).join(", ");
      return {
        ok: false,
        error: `Cannot delete — used in saved event(s): ${titles}. Delete those events first.`,
      };
    }

    await db.delete(foods).where(eq(foods.id, id));
    revalidatePath("/");
    revalidatePath("/foods");
    revalidatePath("/ingredients");
    revalidatePath("/calculator");
    return { ok: true, data: undefined };
  } catch (err) {
    console.error("deleteFoodAction error:", err);
    return { ok: false, error: "Failed to delete food." };
  }
}
