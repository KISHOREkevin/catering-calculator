import { Suspense } from "react";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { FoodsList } from "@/components/foods-list";
import { PageHeading } from "@/components/page-heading";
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
      <PageHeading
        section="foods"
        titleKey="pageTitle"
        subtitleKey="pageSubtitle"
      />
      <Suspense fallback={<PageSkeleton rows={4} />}>
        <FoodsContent />
      </Suspense>
    </div>
  );
}
