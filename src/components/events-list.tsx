"use client";

import Link from "next/link";
import { useTransition } from "react";
import {
  ArrowRight,
  CalendarCheck2,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { deleteEventAction } from "@/actions/calculator";
import { formatCurrency, formatDate } from "@/lib/format";
import type { EventSummaryDTO } from "@/lib/types";
import { useLanguage } from "./language-provider";
import { Badge, Button, Card } from "./ui/primitives";
import { useFeedback } from "./ui/app-feedback";

export function EventsList({
  initialEvents,
}: {
  initialEvents: EventSummaryDTO[];
}) {
  const { locale, t } = useLanguage();
  const { confirm, toast } = useFeedback();
  const [isPending, startTransition] = useTransition();

  async function handleDelete(ev: EventSummaryDTO) {
    const ok = await confirm({
      title: `${t.common.delete} "${ev.title}"?`,
      description: t.events.deleteDesc,
      confirmLabel: t.events.deleteEventBtn,
      cancelLabel: t.common.cancel,
      tone: "danger",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await deleteEventAction(ev.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(
        locale === "ta"
          ? `"${ev.title}" நீக்கப்பட்டது.`
          : `Deleted "${ev.title}".`,
      );
    });
  }

  return (
    <div className="space-y-4">
      {initialEvents.length === 0 ? (
        <Card className="py-16 px-6 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center">
            <CalendarCheck2 className="h-6 w-6" />
          </div>
          <div className="font-medium text-zinc-800">{t.events.emptyTitle}</div>
          <p className="text-sm text-zinc-500 max-w-sm mx-auto">
            {t.events.emptyDesc}
          </p>
          <Link
            href="/calculator"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-sm font-medium mt-2"
          >
            <Plus className="h-4 w-4" />
            {t.dashboard.openCalculator}
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {initialEvents.map((ev) => (
            <Card
              key={ev.id}
              className="p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">
                      {ev.title}
                    </h2>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      {ev.eventDate
                        ? formatDate(ev.eventDate)
                        : `${t.events.savedPrefix} ${formatDate(ev.createdAt)}`}
                    </div>
                  </div>
                  <Badge variant="teal" className="tabular-nums">
                    <Users className="h-3 w-3 mr-1" />
                    {ev.guestCount.toLocaleString("en-IN")}
                  </Badge>
                </div>

                <div className="rounded-xl bg-zinc-50 border border-[#efede7] px-3.5 py-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-zinc-500">
                      {t.events.estTotalBudget}
                    </div>
                    <div className="text-lg font-bold text-teal-800 tabular-nums">
                      {formatCurrency(ev.estimatedTotal)}
                    </div>
                  </div>
                  <div className="text-right text-xs text-zinc-600 tabular-nums">
                    <div>
                      {ev.foodCount} {t.common.foods}
                    </div>
                    {ev.bufferPercent > 0 && (
                      <div className="text-amber-700">
                        +{ev.bufferPercent}% {t.calculator.bufferShort}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#efede7]">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() => handleDelete(ev)}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t.common.delete}
                </Button>
                <Link
                  href={`/events/${ev.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-900"
                >
                  {t.events.openReport}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
