import { Suspense } from "react";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { FoodsList } from "@/components/foods-list";
import { PageSkeleton } from "@/components/page-skeleton";
import { getFoodsWithIngredients, getSetupStatus } from "@/lib/queries";

async function FoodsContent() {
  const configured = await getSetupStatus();
  if (!configured) return <DbSetupBanner />;
  const foods = await getFoodsWithIngredients();
  return <FoodsList initialFoods={foods} />;
}

export default function FoodsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Foods &amp; Recipes
        </h1>
        <p className="text-sm text-zinc-600 mt-1">
          Build dishes by choosing ingredients and quantities. Each card shows your live cost per guest.
        </p>
      </div>
      <Suspense fallback={<PageSkeleton rows={4} />}>
        <FoodsContent />
      </Suspense>
    </div>
  );
}
