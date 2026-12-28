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
import { useLanguage } from "./language-provider";

const NAV_ITEMS = [
  { href: "/", key: "dashboard" as const, shortKey: "homeShort" as const, icon: LayoutDashboard, exact: true },
  { href: "/ingredients", key: "ingredients" as const, shortKey: "itemsShort" as const, icon: Wheat },
  { href: "/foods", key: "foods" as const, shortKey: "foods" as const, icon: ChefHat },
  { href: "/calculator", key: "calculator" as const, shortKey: "calcShort" as const, icon: Calculator },
  { href: "/events", key: "events" as const, shortKey: "eventsShort" as const, icon: CalendarCheck2 },
];

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useLanguage();
  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        "inline-flex items-center rounded-lg border border-[#d6d2c7] bg-zinc-100/80 p-0.5 text-[11px] font-semibold shrink-0",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={cn(
          "px-2 py-1 rounded-md transition-all cursor-pointer",
          locale === "en"
            ? "bg-white text-teal-800 shadow-xs"
            : "text-zinc-600 hover:text-zinc-900",
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("ta")}
        className={cn(
          "px-2 py-1 rounded-md transition-all cursor-pointer",
          locale === "ta"
            ? "bg-white text-teal-800 shadow-xs"
            : "text-zinc-600 hover:text-zinc-900",
        )}
      >
        தமிழ்
      </button>
    </div>
  );
}

function DesktopNavLinks({ pathname }: { pathname: string | null }) {
  const { t } = useLanguage();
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
              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
              active
                ? "bg-teal-50 text-teal-800"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {t.nav[item.key]}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileBottomNavLinks({ pathname }: { pathname: string | null }) {
  const { t } = useLanguage();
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
                "flex flex-col items-center justify-center gap-1 rounded-xl mx-0.5 my-1 text-[10.5px] font-medium transition-colors active:scale-95",
                active
                  ? "text-teal-800 bg-teal-50"
                  : "text-zinc-500 hover:text-zinc-900",
              )}
            >
              <Icon className={cn("h-5 w-5", active && "stroke-[2.25]")} />
              <span className="leading-none truncate max-w-full px-0.5">
                {t.nav[item.shortKey]}
              </span>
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
  const { t } = useLanguage();

  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-[#e5e2d9] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 safe-pt">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-sm group-hover:bg-teal-800 transition-colors">
              <ChefHat className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="leading-tight">
              <div className="font-bold tracking-tight text-zinc-900 text-sm sm:text-base">
                Cater<span className="text-teal-700">Calc</span>
              </div>
              <div className="text-[10.5px] text-zinc-500 hidden lg:block">
                {t.brandSub}
              </div>
            </div>
          </Link>

          <Suspense fallback={<DesktopNavLinks pathname={null} />}>
            <DesktopNavActive />
          </Suspense>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle />
            <Link
              href="/calculator"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 active:scale-[0.98] text-white px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-medium shadow-sm transition-all shrink-0 whitespace-nowrap"
            >
              <Calculator className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{t.nav.newReport}</span>
            </Link>
          </div>
        </div>
      </header>

      <Suspense fallback={<MobileBottomNavLinks pathname={null} />}>
        <MobileBottomNavActive />
      </Suspense>
    </>
  );
}
