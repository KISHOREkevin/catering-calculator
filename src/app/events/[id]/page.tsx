import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DbSetupBanner } from "@/components/db-setup-banner";
import {
  BackToEventsLink,
  DeleteEventButton,
} from "@/components/event-detail-actions";
import { PageSkeleton } from "@/components/page-skeleton";
import { ReportView } from "@/components/report-view";
import { getEventWithReport, getSetupStatus } from "@/lib/queries";

async function EventDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const configured = await getSetupStatus();
  if (!configured) return <DbSetupBanner />;
  const { id } = await params;
  const result = await getEventWithReport(id);
  if (!result) notFound();

  return (
    <div className="space-y-5">
      <div className="no-print">
        <BackToEventsLink />
      </div>
      <ReportView
        report={result.report}
        title={result.event.title}
        eventDate={result.event.eventDate}
        notes={result.event.notes}
        extraActions={
          <DeleteEventButton id={result.event.id} title={result.event.title} />
        }
      />
    </div>
  );
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton rows={6} />}>
      <EventDetailContent params={params} />
    </Suspense>
  );
}
