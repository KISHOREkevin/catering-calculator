import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/format";

export function Button({
  className,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}) {
  return (
    <button
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer select-none",
        variant === "primary" &&
          "bg-teal-700 text-white hover:bg-teal-800 shadow-sm",
        variant === "secondary" &&
          "bg-white text-zinc-800 border border-[#d6d2c7] hover:bg-zinc-50",
        variant === "ghost" && "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
        variant === "danger" &&
          "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100",
        size === "sm" && "px-3 py-2 sm:px-2.5 sm:py-1.5 text-xs rounded-lg",
        size === "md" && "px-4 py-2.5 sm:py-2 text-sm min-h-[42px] sm:min-h-[40px]",
        size === "lg" && "px-5 py-3 sm:py-2.5 text-sm min-h-[46px] sm:min-h-[42px]",
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        // text-base on mobile prevents iOS Safari auto-zoom on focus
        "w-full rounded-xl border border-[#d6d2c7] bg-white px-3.5 h-[42px] sm:h-[40px] text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors hover:border-zinc-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 disabled:bg-zinc-100 disabled:text-zinc-500 disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={cn("relative w-full", className)}>
      <select
        className={cn(
          "w-full appearance-none rounded-xl border border-[#d6d2c7] bg-white pl-3.5 pr-9 h-[42px] sm:h-[40px] text-base sm:text-sm text-zinc-900 transition-colors hover:border-zinc-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 disabled:bg-zinc-100 disabled:text-zinc-500 disabled:cursor-not-allowed cursor-pointer",
        )}
        {...props}
      />
      <ChevronDown className="pointer-events-none h-4 w-4 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2" />
    </div>
  );
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-xl border border-[#d6d2c7] bg-white px-3.5 py-2.5 text-base sm:text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors hover:border-zinc-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 resize-none",
        className,
      )}
      {...props}
    />
  );
}

export function Label({
  className,
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("block text-xs font-medium text-zinc-700 mb-1.5", className)}
      {...props}
    />
  );
}

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#e5e2d9] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
        className,
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  variant = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "neutral" | "teal" | "amber" | "red";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variant === "neutral" && "bg-zinc-100 text-zinc-700",
        variant === "teal" && "bg-teal-50 text-teal-800 border border-teal-100",
        variant === "amber" && "bg-amber-50 text-amber-800 border border-amber-100",
        variant === "red" && "bg-red-50 text-red-700 border border-red-100",
        className,
      )}
      {...props}
    />
  );
}
