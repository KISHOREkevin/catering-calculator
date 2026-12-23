import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { FoodBuilderForm } from "@/components/food-builder-form";
import { PageSkeleton } from "@/components/page-skeleton";
import { getFoodById, getIngredients, getSetupStatus } from "@/lib/queries";

async function EditFoodContent({ params }: { params: Promise<{ id: string }> }) {
  const configured = await getSetupStatus();
  if (!configured) return <DbSetupBanner />;
  const { id } = await params;
  const [food, ingredients] = await Promise.all([
    getFoodById(id),
    getIngredients(),
  ]);
  if (!food) notFound();
  return <FoodBuilderForm ingredients={ingredients} existingFood={food} />;
}

export default function EditFoodPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Edit Food Recipe
        </h1>
        <p className="text-sm text-zinc-600 mt-1">
          Adjust ingredients, quantities, or base servings. Saved reports will reflect updates automatically.
        </p>
      </div>
      <Suspense fallback={<PageSkeleton rows={5} />}>
        <EditFoodContent params={params} />
      </Suspense>
    </div>
  );
}
