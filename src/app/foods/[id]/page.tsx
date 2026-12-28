import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { FoodBuilderForm } from "@/components/food-builder-form";
import { PageHeading } from "@/components/page-heading";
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
      <PageHeading
        section="foods"
        titleKey="editTitle"
        subtitleKey="editSubtitle"
      />
      <Suspense fallback={<PageSkeleton rows={5} />}>
        <EditFoodContent params={params} />
      </Suspense>
    </div>
  );
}
