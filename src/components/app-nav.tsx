"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calculator,
  CalendarCheck2,
  ChefHat,
  LayoutDashboard,
  Wheat,
} from "lucide-react";
import { cn } from "@/lib/format";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard, exact: true },
  { href: "/ingredients", label: "Ingredients", shortLabel: "Items", icon: Wheat },
  { href: "/foods", label: "Foods", shortLabel: "Foods", icon: ChefHat },
  { href: "/calculator", label: "Calculator", shortLabel: "Calc", icon: Calculator },
  { href: "/events", label: "Saved Events", shortLabel: "Events", icon: CalendarCheck2 },
];

function DesktopNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav className="hidden md:flex items-center gap-1">
      {NAV_ITEMS.map((item) => {
        const active = pathname
          ? item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href)
          : false;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors",
              active
                ? "bg-teal-50 text-teal-800"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100",
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileBottomNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#e5e2d9] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90 safe-pb shadow-[0_-2px_10px_rgba(0,0,0,0.04)]"
    >
      <div className="grid grid-cols-5 h-16 px-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname
            ? item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href)
            : false;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-xl mx-0.5 my-1 text-[11px] font-medium transition-colors active:scale-95",
                active
                  ? "text-teal-800 bg-teal-50"
                  : "text-zinc-500 hover:text-zinc-900",
              )}
            >
              <Icon className={cn("h-5 w-5", active && "stroke-[2.25]")} />
              <span className="leading-none">{item.shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function DesktopNavActive() {
  const pathname = usePathname();
  return <DesktopNavLinks pathname={pathname} />;
}

function MobileBottomNavActive() {
  const pathname = usePathname();
  return <MobileBottomNavLinks pathname={pathname} />;
}

export function AppNav() {
  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-[#e5e2d9] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 safe-pt">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-sm group-hover:bg-teal-800 transition-colors">
              <ChefHat className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="leading-tight">
              <div className="font-bold tracking-tight text-zinc-900 text-base">
                Cater<span className="text-teal-700">Calc</span>
              </div>
              <div className="text-[11px] text-zinc-500 hidden sm:block">
                Catering Planner
              </div>
            </div>
          </Link>

          <Suspense fallback={<DesktopNavLinks pathname={null} />}>
            <DesktopNavActive />
          </Suspense>

          <Link
            href="/calculator"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 active:scale-[0.98] text-white px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-medium shadow-sm transition-all shrink-0"
          >
            <Calculator className="h-4 w-4" />
            <span className="hidden sm:inline">New Report</span>
            <span className="sm:hidden">Report</span>
          </Link>
        </div>
      </header>

      <Suspense fallback={<MobileBottomNavLinks pathname={null} />}>
        <MobileBottomNavActive />
      </Suspense>
    </>
  );
}
