import { Suspense } from "react";
import { DashboardClient } from "@/components/dashboard-client";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { PageHeading } from "@/components/page-heading";
import { PageSkeleton } from "@/components/page-skeleton";
import { getDashboardStats } from "@/lib/queries";

async function DashboardContent() {
  const stats = await getDashboardStats();
  if (!stats.dbConfigured) return <DbSetupBanner />;
  return <DashboardClient stats={stats} />;
}

export default function HomePage() {
  return (
    <div className="space-y-6">
      <PageHeading
        section="dashboard"
        titleKey="title"
        subtitleKey="subtitle"
        large
      />
      <Suspense fallback={<PageSkeleton rows={3} />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
