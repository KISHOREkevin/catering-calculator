import "dotenv/config";
import { eq } from "drizzle-orm";
import { getDb } from "./index";
import { foods, foodIngredients, ingredients } from "./schema";

const SAMPLE_INGREDIENTS = [
  { name: "Basmati Rice", category: "Grains & Pulses", unitType: "weight" as const, purchasePrice: "120.00", purchaseQuantity: "1000.000" },
  { name: "Chicken (Curry Cut)", category: "Meat & Poultry", unitType: "weight" as const, purchasePrice: "260.00", purchaseQuantity: "1000.000" },
  { name: "Onion", category: "Vegetables & Herbs", unitType: "weight" as const, purchasePrice: "40.00", purchaseQuantity: "1000.000" },
  { name: "Tomato", category: "Vegetables & Herbs", unitType: "weight" as const, purchasePrice: "35.00", purchaseQuantity: "1000.000" },
  { name: "Curd / Yogurt", category: "Dairy", unitType: "weight" as const, purchasePrice: "70.00", purchaseQuantity: "1000.000" },
  { name: "Cooking Oil", category: "Oils & Ghee", unitType: "volume" as const, purchasePrice: "160.00", purchaseQuantity: "1000.000" },
  { name: "Ghee", category: "Oils & Ghee", unitType: "volume" as const, purchasePrice: "650.00", purchaseQuantity: "1000.000" },
  { name: "Biryani Masala", category: "Spices & Masala", unitType: "weight" as const, purchasePrice: "85.00", purchaseQuantity: "100.000" },
  { name: "Ginger Garlic Paste", category: "Spices & Masala", unitType: "weight" as const, purchasePrice: "45.00", purchaseQuantity: "200.000" },
  { name: "Mint Leaves", category: "Vegetables & Herbs", unitType: "weight" as const, purchasePrice: "20.00", purchaseQuantity: "100.000" },
  { name: "Cucumber", category: "Vegetables & Herbs", unitType: "weight" as const, purchasePrice: "50.00", purchaseQuantity: "1000.000" },
  { name: "Full Cream Milk", category: "Dairy", unitType: "volume" as const, purchasePrice: "66.00", purchaseQuantity: "1000.000" },
  { name: "Sugar", category: "Grains & Pulses", unitType: "weight" as const, purchasePrice: "48.00", purchaseQuantity: "1000.000" },
  { name: "Cashew Nuts", category: "Dry Fruits & Nuts", unitType: "weight" as const, purchasePrice: "900.00", purchaseQuantity: "1000.000" },
  { name: "Green Cardamom", category: "Spices & Masala", unitType: "weight" as const, purchasePrice: "220.00", purchaseQuantity: "50.000" },
  { name: "Boiled Egg", category: "Meat & Poultry", unitType: "count" as const, purchasePrice: "7.00", purchaseQuantity: "1.000" },
];

const SAMPLE_FOODS = [
  {
    name: "Chicken Dum Biryani",
    category: "Biryani & Rice",
    description: "Classic layered dum biryani with saffron aroma.",
    defaultServings: 10,
    items: [
      { ingredient: "Basmati Rice", quantityPerBatch: "1200.000" },
      { ingredient: "Chicken (Curry Cut)", quantityPerBatch: "1500.000" },
      { ingredient: "Onion", quantityPerBatch: "600.000" },
      { ingredient: "Tomato", quantityPerBatch: "300.000" },
      { ingredient: "Curd / Yogurt", quantityPerBatch: "400.000" },
      { ingredient: "Cooking Oil", quantityPerBatch: "180.000" },
      { ingredient: "Ghee", quantityPerBatch: "80.000" },
      { ingredient: "Biryani Masala", quantityPerBatch: "60.000" },
      { ingredient: "Ginger Garlic Paste", quantityPerBatch: "120.000" },
      { ingredient: "Mint Leaves", quantityPerBatch: "60.000" },
      { ingredient: "Boiled Egg", quantityPerBatch: "10.000" },
    ],
  },
  {
    name: "Onion Cucumber Raita",
    category: "Side Dish & Raita",
    description: "Chilled curd raita with finely chopped onion and cucumber.",
    defaultServings: 10,
    items: [
      { ingredient: "Curd / Yogurt", quantityPerBatch: "800.000" },
      { ingredient: "Onion", quantityPerBatch: "250.000" },
      { ingredient: "Cucumber", quantityPerBatch: "300.000" },
      { ingredient: "Mint Leaves", quantityPerBatch: "20.000" },
    ],
  },
  {
    name: "Rice Kheer (Payasam)",
    category: "Dessert",
    description: "Creamy slow-simmered rice kheer garnished with cashews.",
    defaultServings: 10,
    items: [
      { ingredient: "Full Cream Milk", quantityPerBatch: "1500.000" },
      { ingredient: "Basmati Rice", quantityPerBatch: "200.000" },
      { ingredient: "Sugar", quantityPerBatch: "300.000" },
      { ingredient: "Cashew Nuts", quantityPerBatch: "60.000" },
      { ingredient: "Ghee", quantityPerBatch: "40.000" },
      { ingredient: "Green Cardamom", quantityPerBatch: "5.000" },
    ],
  },
];

async function seed() {
  const db = getDb();
  console.log("Seeding sample ingredients...");

  const idByName = new Map<string, string>();
  for (const item of SAMPLE_INGREDIENTS) {
    await db
      .insert(ingredients)
      .values(item)
      .onConflictDoNothing({ target: ingredients.name });

    const [row] = await db
      .select({ id: ingredients.id })
      .from(ingredients)
      .where(eq(ingredients.name, item.name));
    if (row) idByName.set(item.name, row.id);
  }

  console.log(`Ready with ${idByName.size} ingredients. Seeding sample foods...`);

  for (const food of SAMPLE_FOODS) {
    const existing = await db
      .select({ id: foods.id })
      .from(foods)
      .where(eq(foods.name, food.name));

    let foodId: string;
    if (existing.length > 0) {
      foodId = existing[0].id;
    } else {
      const [created] = await db
        .insert(foods)
        .values({
          name: food.name,
          category: food.category,
          description: food.description,
          defaultServings: food.defaultServings,
        })
        .returning({ id: foods.id });
      foodId = created.id;

      const joinRows = food.items
        .map((i) => {
          const ingredientId = idByName.get(i.ingredient);
          if (!ingredientId) return null;
          return {
            foodId,
            ingredientId,
            quantityPerBatch: i.quantityPerBatch,
          };
        })
        .filter((v): v is NonNullable<typeof v> => v !== null);

      if (joinRows.length > 0) {
        await db.insert(foodIngredients).values(joinRows);
      }
    }
  }

  console.log("Seed complete!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
