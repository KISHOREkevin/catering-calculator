import { Suspense } from "react";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { IngredientsManager } from "@/components/ingredients-manager";
import { PageSkeleton } from "@/components/page-skeleton";
import { getIngredients, getSetupStatus } from "@/lib/queries";

async function IngredientsContent() {
  const configured = await getSetupStatus();
  if (!configured) return <DbSetupBanner />;
  const data = await getIngredients();
  return <IngredientsManager initialIngredients={data} />;
}

export default function IngredientsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Ingredients &amp; Prices
        </h1>
        <p className="text-sm text-zinc-600 mt-1">
          Add raw materials with their purchase price. Updating a price automatically updates every recipe and calculator report.
        </p>
      </div>
      <Suspense fallback={<PageSkeleton rows={6} />}>
        <IngredientsContent />
      </Suspense>
    </div>
  );
}
