import { Suspense } from "react";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { IngredientsManager } from "@/components/ingredients-manager";
import { PageHeading } from "@/components/page-heading";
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
      <PageHeading
        section="ingredients"
        titleKey="pageTitle"
        subtitleKey="pageSubtitle"
      />
      <Suspense fallback={<PageSkeleton rows={6} />}>
        <IngredientsContent />
      </Suspense>
    </div>
  );
}
