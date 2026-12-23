"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { eventFoods, events } from "@/db/schema";
import {
  calculateCateringReport,
  type CateringReport,
} from "@/lib/calculator";
import { getFoodsWithIngredients, toCalcFood } from "@/lib/queries";
import {
  calculatorSelectionSchema,
  saveEventSchema,
  type CalculatorSelectionInput,
  type SaveEventInput,
} from "@/lib/validators";
import type { ActionResult } from "@/lib/types";

export async function generateReportAction(
  input: CalculatorSelectionInput,
): Promise<ActionResult<CateringReport>> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured yet." };
  }

  const parsed = calculatorSelectionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid calculator input",
    };
  }

  try {
    const allFoods = await getFoodsWithIngredients();
    const report = calculateCateringReport({
      guestCount: parsed.data.guestCount,
      bufferPercent: parsed.data.bufferPercent,
      foods: allFoods.map((f) => toCalcFood(f, f.items)),
      selections: parsed.data.foods,
    });
    return { ok: true, data: report };
  } catch (err) {
    console.error("generateReportAction error:", err);
    return { ok: false, error: "Failed to generate report. Please try again." };
  }
}

export async function saveEventAction(
  input: SaveEventInput,
): Promise<ActionResult<{ id: string }>> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured yet." };
  }

  const parsed = saveEventSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid event details",
    };
  }

  const data = parsed.data;
  try {
    const db = getDb();
    const [created] = await db
      .insert(events)
      .values({
        title: data.title,
        eventDate: data.eventDate || null,
        guestCount: data.guestCount,
        bufferPercent: data.bufferPercent.toFixed(2),
        notes: data.notes || null,
      })
      .returning({ id: events.id });

    await db.insert(eventFoods).values(
      data.foods.map((f) => ({
        eventId: created.id,
        foodId: f.foodId,
        guestCountOverride: f.guestCountOverride ?? null,
      })),
    );

    revalidatePath("/");
    revalidatePath("/events");
    return { ok: true, data: { id: created.id } };
  } catch (err) {
    console.error("saveEventAction error:", err);
    return { ok: false, error: "Failed to save event report." };
  }
}

export async function deleteEventAction(id: string): Promise<ActionResult> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured yet." };
  }

  try {
    const db = getDb();
    await db.delete(events).where(eq(events.id, id));
    revalidatePath("/");
    revalidatePath("/events");
    return { ok: true, data: undefined };
  } catch (err) {
    console.error("deleteEventAction error:", err);
    return { ok: false, error: "Failed to delete event." };
  }
}
