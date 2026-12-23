import { Suspense } from "react";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { EventsList } from "@/components/events-list";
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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Saved Events
        </h1>
        <p className="text-sm text-zinc-600 mt-1">
          Reopen saved event reports anytime. Costs always reflect your latest ingredient prices.
        </p>
      </div>
      <Suspense fallback={<PageSkeleton rows={4} />}>
        <EventsContent />
      </Suspense>
    </div>
  );
}
