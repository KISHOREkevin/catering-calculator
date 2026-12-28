import { Suspense } from "react";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { FoodBuilderForm } from "@/components/food-builder-form";
import { PageHeading } from "@/components/page-heading";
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
      <PageHeading
        section="foods"
        titleKey="newTitle"
        subtitleKey="newSubtitle"
      />
      <Suspense fallback={<PageSkeleton rows={5} />}>
        <NewFoodContent />
      </Suspense>
    </div>
  );
}
