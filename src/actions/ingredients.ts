"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { foodIngredients, foods, ingredients } from "@/db/schema";
import { toBaseUnit } from "@/lib/units";
import { ingredientInputSchema, type IngredientInput } from "@/lib/validators";
import type { ActionResult } from "@/lib/types";

function extractFieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.join(".");
    if (key && !map[key]) map[key] = issue.message;
  }
  return map;
}

function getPgErrorCode(err: unknown): string | undefined {
  if (!err || typeof err !== "object") return undefined;
  const e = err as { code?: string; cause?: { code?: string } };
  return e.code ?? e.cause?.code;
}

export async function createIngredientAction(
  input: IngredientInput,
): Promise<ActionResult<{ id: string }>> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured yet. Add DATABASE_URL to .env.local." };
  }

  const parsed = ingredientInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid ingredient data",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  const data = parsed.data;
  const baseQty = toBaseUnit(data.purchaseQuantity, data.purchaseUnit);

  try {
    const db = getDb();
    const [created] = await db
      .insert(ingredients)
      .values({
        name: data.name,
        nameTa: data.nameTa || null,
        category: data.category,
        unitType: data.unitType,
        purchasePrice: data.purchasePrice.toFixed(2),
        purchaseQuantity: baseQty.toFixed(3),
        notes: data.notes || null,
      })
      .returning({ id: ingredients.id });

    revalidatePath("/");
    revalidatePath("/ingredients");
    revalidatePath("/foods");
    revalidatePath("/calculator");
    return { ok: true, data: { id: created.id } };
  } catch (err) {
    if (getPgErrorCode(err) === "23505") {
      return {
        ok: false,
        error: `An ingredient named "${data.name}" already exists.`,
        fieldErrors: { name: "Already exists" },
      };
    }
    console.error("createIngredientAction error:", err);
    return { ok: false, error: "Failed to save ingredient. Please try again." };
  }
}

export async function updateIngredientAction(
  id: string,
  input: IngredientInput,
): Promise<ActionResult> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured yet." };
  }

  const parsed = ingredientInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid ingredient data",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  const data = parsed.data;
  const baseQty = toBaseUnit(data.purchaseQuantity, data.purchaseUnit);

  try {
    const db = getDb();
    const [existing] = await db
      .select({ id: ingredients.id, unitType: ingredients.unitType })
      .from(ingredients)
      .where(eq(ingredients.id, id));

    if (!existing) {
      return { ok: false, error: "Ingredient not found." };
    }

    if (existing.unitType !== data.unitType) {
      const used = await db
        .select({ foodName: foods.name })
        .from(foodIngredients)
        .innerJoin(foods, eq(foodIngredients.foodId, foods.id))
        .where(eq(foodIngredients.ingredientId, id));

      if (used.length > 0) {
        const names = used.map((u) => u.foodName).join(", ");
        return {
          ok: false,
          error: `Cannot change unit type because this ingredient is already used in: ${names}.`,
          fieldErrors: { unitType: "Unit type locked while in use" },
        };
      }
    }

    await db
      .update(ingredients)
      .set({
        name: data.name,
        nameTa: data.nameTa || null,
        category: data.category,
        unitType: data.unitType,
        purchasePrice: data.purchasePrice.toFixed(2),
        purchaseQuantity: baseQty.toFixed(3),
        notes: data.notes || null,
        updatedAt: new Date(),
      })
      .where(eq(ingredients.id, id));

    revalidatePath("/");
    revalidatePath("/ingredients");
    revalidatePath("/foods");
    revalidatePath("/calculator");
    revalidatePath("/events");
    return { ok: true, data: undefined };
  } catch (err) {
    if (getPgErrorCode(err) === "23505") {
      return {
        ok: false,
        error: `Another ingredient named "${data.name}" already exists.`,
        fieldErrors: { name: "Already exists" },
      };
    }
    console.error("updateIngredientAction error:", err);
    return { ok: false, error: "Failed to update ingredient." };
  }
}

export async function deleteIngredientAction(id: string): Promise<ActionResult> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured yet." };
  }

  try {
    const db = getDb();
    const used = await db
      .select({ foodName: foods.name })
      .from(foodIngredients)
      .innerJoin(foods, eq(foodIngredients.foodId, foods.id))
      .where(eq(foodIngredients.ingredientId, id));

    if (used.length > 0) {
      const names = used.map((u) => u.foodName).join(", ");
      return {
        ok: false,
        error: `Cannot delete — used in: ${names}. Remove it from those foods first.`,
      };
    }

    await db.delete(ingredients).where(eq(ingredients.id, id));
    revalidatePath("/");
    revalidatePath("/ingredients");
    revalidatePath("/foods");
    revalidatePath("/calculator");
    return { ok: true, data: undefined };
  } catch (err) {
    console.error("deleteIngredientAction error:", err);
    return { ok: false, error: "Failed to delete ingredient." };
  }
}
