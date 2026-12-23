import { Suspense } from "react";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { FoodBuilderForm } from "@/components/food-builder-form";
import { PageSkeleton } from "@/components/page-skeleton";
import { getIngredients, getSetupStatus } from "@/lib/queries";

async function NewFoodContent() {
  const configured = await getSetupStatus();
  if (!configured) return <DbSetupBanner />;
  const ingredients = await getIngredients();
  return <FoodBuilderForm ingredients={ingredients} />;
}

export default function NewFoodPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Create Food Recipe
        </h1>
        <p className="text-sm text-zinc-600 mt-1">
          Define a dish and list every ingredient required to prepare it.
        </p>
      </div>
      <Suspense fallback={<PageSkeleton rows={5} />}>
        <NewFoodContent />
      </Suspense>
    </div>
  );
}
