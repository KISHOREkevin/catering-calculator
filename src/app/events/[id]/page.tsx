import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { DeleteEventButton } from "@/components/event-detail-actions";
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
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Saved Events
        </Link>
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
