"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Info, Trash2, X } from "lucide-react";
import { cn } from "@/lib/format";
import { Button } from "./primitives";

// Ref-counted body/html scroll lock that hides the scrollbar cleanly (so modal
// backdrops fill 100% edge-to-edge with zero white stripe) AND compensates
// padding-right so page content & sticky header never shift by even 1px.
let activeLocks = 0;
let savedHtmlOverflow = "";
let savedBodyOverflow = "";
let savedBodyPaddingRight = "";

function lockBodyScroll() {
  if (typeof window === "undefined") return;
  if (activeLocks === 0) {
    savedHtmlOverflow = document.documentElement.style.overflow;
    savedBodyOverflow = document.body.style.overflow;
    savedBodyPaddingRight = document.body.style.paddingRight;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    if (scrollbarWidth > 0) {
      const currentPadding =
        parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
      document.documentElement.style.setProperty(
        "--scrollbar-comp",
        `${scrollbarWidth}px`,
      );
    }

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }
  activeLocks += 1;
}

function unlockBodyScroll() {
  if (typeof window === "undefined" || activeLocks === 0) return;
  activeLocks -= 1;
  if (activeLocks === 0) {
    document.documentElement.style.overflow = savedHtmlOverflow;
    document.body.style.overflow = savedBodyOverflow;
    document.body.style.paddingRight = savedBodyPaddingRight;
    document.documentElement.style.removeProperty("--scrollbar-comp");
  }
}

function useBodyScrollLock(locked: boolean) {
  useLayoutEffect(() => {
    if (!locked) return;
    lockBodyScroll();
    return () => {
      unlockBodyScroll();
    };
  }, [locked]);
}

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  loadingLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  /**
   * Optional async handler run inside the modal before closing.
   * Shows a live spinner and blocks Cancel/Escape until complete.
   */
  onConfirm?: () => Promise<boolean | void>;
}

type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface FeedbackContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  toast: {
    success: (message: string) => void;
    error: (message: string) => void;
    info: (message: string) => void;
  };
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function AppFeedbackProvider({ children }: { children: ReactNode }) {
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setConfirmLoading(false);
      setConfirmState(options);
    });
  }, []);

  const settleConfirm = useCallback(
    async (result: boolean) => {
      if (!confirmState) return;
      if (result && confirmState.onConfirm) {
        if (confirmLoading) return;
        setConfirmLoading(true);
        try {
          const outcome = await confirmState.onConfirm();
          const resolve = resolverRef.current;
          resolverRef.current = null;
          setConfirmLoading(false);
          setConfirmState(null);
          if (resolve) resolve(outcome !== false);
        } catch {
          setConfirmLoading(false);
        }
        return;
      }

      if (confirmLoading) return;
      const resolve = resolverRef.current;
      resolverRef.current = null;
      setConfirmState(null);
      if (resolve) resolve(result);
    },
    [confirmState, confirmLoading],
  );

  const pushToast = useCallback((tone: ToastTone, message: string) => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useMemo(
    () => ({
      success: (message: string) => pushToast("success", message),
      error: (message: string) => pushToast("error", message),
      info: (message: string) => pushToast("info", message),
    }),
    [pushToast],
  );

  useBodyScrollLock(Boolean(confirmState));

  useEffect(() => {
    if (!confirmState) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") settleConfirm(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [confirmState, settleConfirm]);

  return (
    <FeedbackContext.Provider value={{ confirm, toast }}>
      {children}

      {/* Floating native-style Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="no-print fixed top-[calc(env(safe-area-inset-top,0px)+4.25rem)] sm:top-20 inset-x-4 sm:inset-x-auto sm:right-5 sm:max-w-sm z-[70] flex flex-col gap-2 pointer-events-none"
        >
          {toasts.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => dismissToast(t.id)}
              className={cn(
                "pointer-events-auto animate-toast-drop w-full text-left flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-lg backdrop-blur border cursor-pointer active:scale-[0.98] transition-transform",
                t.tone === "success" &&
                  "bg-zinc-900/95 text-white border-zinc-800",
                t.tone === "error" &&
                  "bg-red-600/95 text-white border-red-500",
                t.tone === "info" &&
                  "bg-white/95 text-zinc-900 border-[#e5e2d9]",
              )}
            >
              {t.tone === "success" && (
                <CheckCircle2 className="h-4.5 w-4.5 text-teal-400 shrink-0" />
              )}
              {t.tone === "error" && (
                <AlertTriangle className="h-4.5 w-4.5 text-red-100 shrink-0" />
              )}
              {t.tone === "info" && (
                <Info className="h-4.5 w-4.5 text-teal-700 shrink-0" />
              )}
              <span className="flex-1 leading-snug">{t.message}</span>
              <X className="h-4 w-4 opacity-60 shrink-0" />
            </button>
          ))}
        </div>
      )}

      {/* Native-style Confirm Dialog / Bottom Sheet */}
      {confirmState &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby={
              confirmState.description ? "confirm-dialog-desc" : undefined
            }
            className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-6"
          >
            <div
              onClick={() => {
                if (!confirmLoading) void settleConfirm(false);
              }}
              className="animate-backdrop-fade fixed inset-0 bg-zinc-950/50 backdrop-blur-[3px]"
            />
            <div className="animate-sheet-up relative z-10 w-full max-w-[420px] overflow-hidden rounded-t-3xl rounded-b-none sm:rounded-2xl bg-white shadow-2xl border border-[#e5e2d9] safe-pb">
              <div className="sm:hidden mx-auto w-10 h-1 rounded-full bg-zinc-300 mt-2.5" />

              <div className="p-6">
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "h-11 w-11 rounded-full flex items-center justify-center shrink-0 ring-4",
                      confirmState.tone === "danger"
                        ? "bg-red-50 text-red-600 ring-red-50/70"
                        : "bg-teal-50 text-teal-700 ring-teal-50/70",
                    )}
                  >
                    {confirmState.tone === "danger" ? (
                      <Trash2 className="h-5 w-5" />
                    ) : (
                      <AlertTriangle className="h-5 w-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5">
                    <h2
                      id="confirm-dialog-title"
                      className="text-base font-semibold tracking-tight text-zinc-900"
                    >
                      {confirmState.title}
                    </h2>
                    {confirmState.description && (
                      <p
                        id="confirm-dialog-desc"
                        className="text-sm text-zinc-500 mt-1.5 leading-relaxed"
                      >
                        {confirmState.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={confirmLoading}
                    onClick={() => void settleConfirm(false)}
                    aria-label="Close"
                    className="p-1.5 -mr-1.5 -mt-1.5 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 active:scale-95 transition-all cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5 px-6 py-4 bg-zinc-50/80 border-t border-[#efede7]">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={confirmLoading}
                  onClick={() => void settleConfirm(false)}
                  autoFocus
                  className="w-full sm:w-auto sm:min-w-[88px]"
                >
                  {confirmState.cancelLabel ?? "Cancel"}
                </Button>
                <Button
                  type="button"
                  loading={confirmLoading}
                  variant={
                    confirmState.tone === "danger" ? "danger" : "primary"
                  }
                  onClick={() => void settleConfirm(true)}
                  className={cn(
                    "w-full sm:w-auto sm:min-w-[100px] shadow-sm",
                    confirmState.tone === "danger" &&
                      "bg-red-600 text-white border-red-600 hover:bg-red-700",
                  )}
                >
                  {confirmLoading
                    ? (confirmState.loadingLabel ?? "Processing...")
                    : (confirmState.confirmLabel ??
                      (confirmState.tone === "danger" ? "Delete" : "Confirm"))}
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error("useFeedback must be used within AppFeedbackProvider");
  }
  return ctx;
}

/**
 * Reusable native-style Modal (bottom sheet on mobile, centered card on desktop)
 * with backdrop tap close, Escape key close, and body scroll lock.
 */
export function ModalSheet({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-lg",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
}) {
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-6"
    >
      <div
        onClick={onClose}
        className="animate-backdrop-fade fixed inset-0 bg-zinc-950/50 backdrop-blur-[3px]"
      />
      <div
        className={cn(
          "animate-sheet-up relative z-10 w-full rounded-t-3xl rounded-b-none sm:rounded-2xl bg-white border border-[#e5e2d9] shadow-2xl max-h-[90dvh] flex flex-col safe-pb",
          maxWidthClass,
        )}
      >
        <div className="sm:hidden mx-auto w-10 h-1 rounded-full bg-zinc-300 mt-2.5 shrink-0" />
        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-4 sm:pt-5 pb-3.5 border-b border-[#efede7] shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 -mr-1 -mt-0.5 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5 sm:px-6 py-4 sm:py-5 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
