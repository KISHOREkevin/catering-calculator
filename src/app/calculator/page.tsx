import { Suspense } from "react";
import { CalculatorWorkspace } from "@/components/calculator-workspace";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { PageHeading } from "@/components/page-heading";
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
      <PageHeading
        section="calculator"
        titleKey="pageTitle"
        subtitleKey="pageSubtitle"
        className="no-print"
      />
      <Suspense fallback={<PageSkeleton rows={5} />}>
        <CalculatorContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
