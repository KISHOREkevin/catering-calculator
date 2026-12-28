import { z } from "zod";
import { unitTypeValues } from "@/db/schema";

export const displayUnitSchema = z.enum(["g", "kg", "ml", "L", "pcs"]);

export const ingredientInputSchema = z
  .object({
    name: z.string().trim().min(1, "Ingredient name is required").max(120),
    nameTa: z.string().trim().max(160).optional().default(""),
    category: z.string().trim().min(1, "Category is required").max(60),
    unitType: z.enum(unitTypeValues),
    purchasePrice: z.coerce
      .number()
      .finite()
      .min(0, "Price must be 0 or greater"),
    purchaseQuantity: z.coerce
      .number()
      .finite()
      .positive("Quantity must be greater than 0"),
    purchaseUnit: displayUnitSchema,
    notes: z.string().trim().max(400).optional().default(""),
  })
  .superRefine((data, ctx) => {
    const valid =
      (data.unitType === "weight" &&
        (data.purchaseUnit === "g" || data.purchaseUnit === "kg")) ||
      (data.unitType === "volume" &&
        (data.purchaseUnit === "ml" || data.purchaseUnit === "L")) ||
      (data.unitType === "count" && data.purchaseUnit === "pcs");
    if (!valid) {
      ctx.addIssue({
        code: "custom",
        path: ["purchaseUnit"],
        message: "Selected unit does not match the unit type",
      });
    }
  });

export const foodIngredientItemSchema = z.object({
  ingredientId: z.string().uuid("Select a valid ingredient"),
  quantity: z.coerce
    .number()
    .finite()
    .positive("Quantity must be greater than 0"),
  unit: displayUnitSchema,
});

export const foodInputSchema = z.object({
  name: z.string().trim().min(1, "Food name is required").max(120),
  nameTa: z.string().trim().max(160).optional().default(""),
  category: z.string().trim().min(1, "Category is required").max(60),
  description: z.string().trim().max(500).optional().default(""),
  defaultServings: z.coerce
    .number()
    .int("Servings must be a whole number")
    .min(1, "Servings must be at least 1")
    .max(100000),
  ingredients: z
    .array(foodIngredientItemSchema)
    .min(1, "Add at least one ingredient to this food")
    .superRefine((items, ctx) => {
      const seen = new Set<string>();
      items.forEach((item, index) => {
        if (seen.has(item.ingredientId)) {
          ctx.addIssue({
            code: "custom",
            path: [index, "ingredientId"],
            message: "Duplicate ingredient — combine it into one row",
          });
        }
        seen.add(item.ingredientId);
      });
    }),
});

export const calculatorSelectionSchema = z.object({
  guestCount: z.coerce
    .number()
    .int("Guest count must be a whole number")
    .min(1, "Enter at least 1 guest")
    .max(1000000),
  bufferPercent: z.coerce
    .number()
    .finite()
    .min(0, "Buffer cannot be negative")
    .max(200, "Buffer cannot exceed 200%")
    .default(0),
  foods: z
    .array(
      z.object({
        foodId: z.string().uuid(),
        guestCountOverride: z.coerce
          .number()
          .int()
          .min(1, "Override must be at least 1 guest")
          .max(1000000)
          .nullable()
          .optional(),
      }),
    )
    .min(1, "Select at least one food item"),
});

export const saveEventSchema = calculatorSelectionSchema.extend({
  title: z.string().trim().min(1, "Event title is required").max(140),
  eventDate: z.string().trim().optional().nullable(),
  notes: z.string().trim().max(500).optional().default(""),
});

export type IngredientInput = z.infer<typeof ingredientInputSchema>;
export type FoodInput = z.infer<typeof foodInputSchema>;
export type CalculatorSelectionInput = z.infer<typeof calculatorSelectionSchema>;
export type SaveEventInput = z.infer<typeof saveEventSchema>;
