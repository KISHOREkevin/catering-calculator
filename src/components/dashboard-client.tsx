"use client";

import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CalendarCheck2,
  ChefHat,
  Wheat,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { EventSummaryDTO } from "@/lib/types";
import { useLanguage } from "./language-provider";
import { Badge, Card } from "./ui/primitives";

export function DashboardClient({
  stats,
}: {
  stats: {
    ingredientCount: number;
    foodCount: number;
    eventCount: number;
    recentEvents: EventSummaryDTO[];
  };
}) {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <Link href="/ingredients" className="group">
          <Card className="p-4 sm:p-5 hover:border-teal-600/50 transition-colors h-full">
            <div className="flex items-center justify-between">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Wheat className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-teal-700 transition-colors" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-zinc-900 mt-3 sm:mt-4 tabular-nums">
              {stats.ingredientCount}
            </div>
            <div className="text-sm font-medium text-zinc-700 mt-0.5">
              {t.dashboard.ingredientsCard}
            </div>
            <div className="text-[11px] sm:text-xs text-zinc-500 mt-0.5 line-clamp-2">
              {t.dashboard.ingredientsCardSub}
            </div>
          </Card>
        </Link>

        <Link href="/foods" className="group">
          <Card className="p-4 sm:p-5 hover:border-teal-600/50 transition-colors h-full">
            <div className="flex items-center justify-between">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <ChefHat className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-teal-700 transition-colors" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-zinc-900 mt-3 sm:mt-4 tabular-nums">
              {stats.foodCount}
            </div>
            <div className="text-sm font-medium text-zinc-700 mt-0.5">
              {t.dashboard.foodsCard}
            </div>
            <div className="text-[11px] sm:text-xs text-zinc-500 mt-0.5 line-clamp-2">
              {t.dashboard.foodsCardSub}
            </div>
          </Card>
        </Link>

        <Link href="/events" className="group col-span-2 sm:col-span-1">
          <Card className="p-4 sm:p-5 hover:border-teal-600/50 transition-colors h-full flex sm:block items-center justify-between gap-4">
            <div className="flex items-center sm:justify-between gap-3">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-zinc-100 text-zinc-700 flex items-center justify-center shrink-0">
                <CalendarCheck2 className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="sm:hidden">
                <div className="text-sm font-medium text-zinc-800">
                  {t.dashboard.eventsCard}
                </div>
                <div className="text-[11px] text-zinc-500">
                  {t.dashboard.eventsCardSub}
                </div>
              </div>
              <ArrowRight className="hidden sm:block h-4 w-4 text-zinc-400 group-hover:text-teal-700 transition-colors" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-zinc-900 sm:mt-4 tabular-nums shrink-0">
              {stats.eventCount}
            </div>
            <div className="hidden sm:block text-sm font-medium text-zinc-700 mt-0.5">
              {t.dashboard.eventsCard}
            </div>
            <div className="hidden sm:block text-xs text-zinc-500 mt-0.5">
              {t.dashboard.eventsCardSub}
            </div>
          </Card>
        </Link>
      </div>

      {/* Quick Start Workflow */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              {t.dashboard.howItWorks}
            </h2>
            <p className="text-xs text-zinc-500">
              {t.dashboard.howItWorksSub}
            </p>
          </div>
          <Link
            href="/calculator"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2.5 sm:py-2 text-sm font-medium shadow-sm transition-colors"
          >
            <Calculator className="h-4 w-4" />
            {t.dashboard.openCalculator}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/ingredients"
            className="rounded-xl border border-[#efede7] bg-zinc-50/70 p-4 hover:border-teal-600/40 transition-colors"
          >
            <Badge variant="amber">{t.dashboard.step1}</Badge>
            <div className="font-semibold text-sm text-zinc-900 mt-2">
              {t.dashboard.step1Title}
            </div>
            <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
              {t.dashboard.step1Desc}
            </p>
          </Link>
          <Link
            href="/foods/new"
            className="rounded-xl border border-[#efede7] bg-zinc-50/70 p-4 hover:border-teal-600/40 transition-colors"
          >
            <Badge variant="teal">{t.dashboard.step2}</Badge>
            <div className="font-semibold text-sm text-zinc-900 mt-2">
              {t.dashboard.step2Title}
            </div>
            <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
              {t.dashboard.step2Desc}
            </p>
          </Link>
          <Link
            href="/calculator"
            className="rounded-xl border border-[#efede7] bg-zinc-50/70 p-4 hover:border-teal-600/40 transition-colors"
          >
            <Badge variant="neutral">{t.dashboard.step3}</Badge>
            <div className="font-semibold text-sm text-zinc-900 mt-2">
              {t.dashboard.step3Title}
            </div>
            <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
              {t.dashboard.step3Desc}
            </p>
          </Link>
        </div>
      </Card>

      {/* Recent Events */}
      {stats.recentEvents.length > 0 && (
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-[#e5e2d9] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-900">
              {t.dashboard.recentEvents}
            </h2>
            <Link
              href="/events"
              className="text-xs font-medium text-teal-700 hover:text-teal-900"
            >
              {t.dashboard.viewAll}
            </Link>
          </div>
          <div className="divide-y divide-[#efede7]">
            {stats.recentEvents.map((ev) => (
              <Link
                key={ev.id}
                href={`/events/${ev.id}`}
                className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-medium text-sm text-zinc-900 truncate">
                    {ev.title}
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                    {ev.guestCount.toLocaleString("en-IN")} {t.common.guests} ·{" "}
                    {ev.foodCount} {t.common.foods} ·{" "}
                    {ev.eventDate
                      ? formatDate(ev.eventDate)
                      : formatDate(ev.createdAt)}
                  </div>
                </div>
                <div className="text-sm font-bold text-teal-800 tabular-nums shrink-0">
                  {formatCurrency(ev.estimatedTotal)}
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
