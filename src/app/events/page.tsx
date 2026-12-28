import { Suspense } from "react";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { EventsList } from "@/components/events-list";
import { PageHeading } from "@/components/page-heading";
import { PageSkeleton } from "@/components/page-skeleton";
import { getEventsList, getSetupStatus } from "@/lib/queries";

async function EventsContent() {
  const configured = await getSetupStatus();
  if (!configured) return <DbSetupBanner />;
  const events = await getEventsList();
  return <EventsList initialEvents={events} />;
}

export default function EventsPage() {
  return (
    <div className="space-y-6">
      <PageHeading
        section="events"
        titleKey="pageTitle"
        subtitleKey="pageSubtitle"
      />
      <Suspense fallback={<PageSkeleton rows={4} />}>
        <EventsContent />
      </Suspense>
    </div>
  );
}
