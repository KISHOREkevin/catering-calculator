import { Suspense } from "react";
import { CalculatorWorkspace } from "@/components/calculator-workspace";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { PageSkeleton } from "@/components/page-skeleton";
import { getFoodsWithIngredients, getSetupStatus } from "@/lib/queries";

async function CalculatorContent({
  searchParams,
}: {
  searchParams: Promise<{ food?: string }>;
}) {
  const configured = await getSetupStatus();
  if (!configured) return <DbSetupBanner />;
  const [foods, params] = await Promise.all([
    getFoodsWithIngredients(),
    searchParams,
  ]);
  return (
    <CalculatorWorkspace foods={foods} initialSelectedFoodId={params.food} />
  );
}

export default function CalculatorPage({
  searchParams,
}: {
  searchParams: Promise<{ food?: string }>;
}) {
  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Catering Calculator
        </h1>
        <p className="text-sm text-zinc-600 mt-1">
          Enter guest count, select foods, and generate a combined shopping list showing exact grams, quantities, and total cost.
        </p>
      </div>
      <Suspense fallback={<PageSkeleton rows={5} />}>
        <CalculatorContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
