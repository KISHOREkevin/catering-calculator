import {
  date,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const unitTypeValues = ["weight", "volume", "count"] as const;
export type UnitType = (typeof unitTypeValues)[number];

export const ingredients = pgTable("ingredients", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  nameTa: text("name_ta"),
  category: text("category").notNull().default("General"),
  unitType: text("unit_type", { enum: unitTypeValues }).notNull(),
  purchasePrice: numeric("purchase_price", { precision: 12, scale: 2 }).notNull(),
  // Always stored in base unit: grams (g), milliliters (ml), or pieces (pcs)
  purchaseQuantity: numeric("purchase_quantity", {
    precision: 12,
    scale: 3,
  }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const foods = pgTable("foods", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  nameTa: text("name_ta"),
  category: text("category").notNull().default("Main Course"),
  description: text("description"),
  defaultServings: integer("default_servings").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const foodIngredients = pgTable(
  "food_ingredients",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    foodId: uuid("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    ingredientId: uuid("ingredient_id")
      .notNull()
      .references(() => ingredients.id, { onDelete: "restrict" }),
    // Quantity needed for `food.defaultServings`, in ingredient's base unit (g / ml / pcs)
    quantityPerBatch: numeric("quantity_per_batch", {
      precision: 12,
      scale: 3,
    }).notNull(),
  },
  (table) => [
    uniqueIndex("food_ingredients_food_ingredient_idx").on(
      table.foodId,
      table.ingredientId,
    ),
  ],
);

export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  eventDate: date("event_date"),
  guestCount: integer("guest_count").notNull(),
  bufferPercent: numeric("buffer_percent", { precision: 5, scale: 2 })
    .notNull()
    .default("0"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const eventFoods = pgTable(
  "event_foods",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    foodId: uuid("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "restrict" }),
    guestCountOverride: integer("guest_count_override"),
  },
  (table) => [
    uniqueIndex("event_foods_event_food_idx").on(table.eventId, table.foodId),
  ],
);

export const ingredientsRelations = relations(ingredients, ({ many }) => ({
  foodIngredients: many(foodIngredients),
}));

export const foodsRelations = relations(foods, ({ many }) => ({
  foodIngredients: many(foodIngredients),
  eventFoods: many(eventFoods),
}));

export const foodIngredientsRelations = relations(
  foodIngredients,
  ({ one }) => ({
    food: one(foods, {
      fields: [foodIngredients.foodId],
      references: [foods.id],
    }),
    ingredient: one(ingredients, {
      fields: [foodIngredients.ingredientId],
      references: [ingredients.id],
    }),
  }),
);

export const eventsRelations = relations(events, ({ many }) => ({
  eventFoods: many(eventFoods),
}));

export const eventFoodsRelations = relations(eventFoods, ({ one }) => ({
  event: one(events, {
    fields: [eventFoods.eventId],
    references: [events.id],
  }),
  food: one(foods, {
    fields: [eventFoods.foodId],
    references: [foods.id],
  }),
}));

export type IngredientRow = typeof ingredients.$inferSelect;
export type FoodRow = typeof foods.$inferSelect;
export type FoodIngredientRow = typeof foodIngredients.$inferSelect;
export type EventRow = typeof events.$inferSelect;
export type EventFoodRow = typeof eventFoods.$inferSelect;
