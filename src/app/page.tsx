import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CalendarCheck2,
  ChefHat,
  Wheat,
} from "lucide-react";
import { DbSetupBanner } from "@/components/db-setup-banner";
import { PageSkeleton } from "@/components/page-skeleton";
import { Badge, Card } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/format";
import { getDashboardStats } from "@/lib/queries";

async function DashboardContent() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      {!stats.dbConfigured && <DbSetupBanner />}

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
              Ingredients
            </div>
            <div className="text-[11px] sm:text-xs text-zinc-500 mt-0.5 line-clamp-2">
              Raw materials &amp; prices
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
              Foods
            </div>
            <div className="text-[11px] sm:text-xs text-zinc-500 mt-0.5 line-clamp-2">
              Dishes &amp; exact recipes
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
                  Saved Events
                </div>
                <div className="text-[11px] text-zinc-500">
                  Printable shopping &amp; cost reports
                </div>
              </div>
              <ArrowRight className="hidden sm:block h-4 w-4 text-zinc-400 group-hover:text-teal-700 transition-colors" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-zinc-900 sm:mt-4 tabular-nums shrink-0">
              {stats.eventCount}
            </div>
            <div className="hidden sm:block text-sm font-medium text-zinc-700 mt-0.5">
              Saved Events
            </div>
            <div className="hidden sm:block text-xs text-zinc-500 mt-0.5">
              Reopen printable shopping &amp; cost reports
            </div>
          </Card>
        </Link>
      </div>

      {/* Quick Start Workflow */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              How it works
            </h2>
            <p className="text-xs text-zinc-500">
              Three quick steps to plan your next catering event.
            </p>
          </div>
          <Link
            href="/calculator"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-sm font-medium shadow-sm transition-colors"
          >
            <Calculator className="h-4 w-4" />
            Open Calculator
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/ingredients"
            className="rounded-xl border border-[#efede7] bg-zinc-50/70 p-4 hover:border-teal-600/40 transition-colors"
          >
            <Badge variant="amber">Step 1</Badge>
            <div className="font-semibold text-sm text-zinc-900 mt-2">
              Add Ingredients &amp; Prices
            </div>
            <p className="text-xs text-zinc-600 mt-1">
              Enter items like Rice, Chicken, Oil, or Milk with their price per kg, liter, or piece.
            </p>
          </Link>
          <Link
            href="/foods/new"
            className="rounded-xl border border-[#efede7] bg-zinc-50/70 p-4 hover:border-teal-600/40 transition-colors"
          >
            <Badge variant="teal">Step 2</Badge>
            <div className="font-semibold text-sm text-zinc-900 mt-2">
              Create Foods &amp; Recipes
            </div>
            <p className="text-xs text-zinc-600 mt-1">
              Pick the ingredients needed for each dish (for 1, 10, or 100 guests — auto-scales).
            </p>
          </Link>
          <Link
            href="/calculator"
            className="rounded-xl border border-[#efede7] bg-zinc-50/70 p-4 hover:border-teal-600/40 transition-colors"
          >
            <Badge variant="neutral">Step 3</Badge>
            <div className="font-semibold text-sm text-zinc-900 mt-2">
              Enter Guests &amp; Get Report
            </div>
            <p className="text-xs text-zinc-600 mt-1">
              See exact grams/kg of every ingredient needed and total money to spend — ready to print or export.
            </p>
          </Link>
        </div>
      </Card>

      {/* Recent Events */}
      {stats.recentEvents.length > 0 && (
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-[#e5e2d9] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-900">
              Recent Saved Events
            </h2>
            <Link
              href="/events"
              className="text-xs font-medium text-teal-700 hover:text-teal-900"
            >
              View all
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
                    {ev.guestCount.toLocaleString("en-IN")} guests ·{" "}
                    {ev.foodCount} foods ·{" "}
                    {ev.eventDate ? formatDate(ev.eventDate) : formatDate(ev.createdAt)}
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

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
          Catering Calculator
        </h1>
        <p className="text-sm text-zinc-600 mt-1">
          Know exactly how many grams to buy and how much money you need for any event.
        </p>
      </div>
      <Suspense fallback={<PageSkeleton rows={3} />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
