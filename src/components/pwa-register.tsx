"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Download, Share, X } from "lucide-react";
import { useLanguage } from "./language-provider";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "catercalc-pwa-install-dismissed";

export function PwaRegister() {
  const { locale } = useLanguage();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch((err) => {
          console.error("Service worker registration failed:", err);
        });
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;
    const isDismissed = (() => {
      try {
        return window.localStorage.getItem(DISMISS_KEY) === "1";
      } catch {
        return false;
      }
    })();

    if (isStandalone || isDismissed) return;

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setDeferredPrompt(null);
      setShowIosHint(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    // Detect iOS Safari (no beforeinstallprompt event)
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    let iosTimer: number | undefined;
    if (isIos && isSafari) {
      iosTimer = window.setTimeout(() => setShowIosHint(true), 0);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
      if (iosTimer !== undefined) window.clearTimeout(iosTimer);
    };
  }, []);

  function dismiss() {
    setDeferredPrompt(null);
    setShowIosHint(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore storage errors
    }
  }

  async function handleInstallClick() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDeferredPrompt(null);
    }
  }

  if (!deferredPrompt && !showIosHint) return null;

  return (
    <div className="no-print fixed bottom-[4.75rem] md:bottom-5 left-4 right-4 md:left-auto md:right-5 md:max-w-sm z-40">
      <div className="rounded-2xl border border-teal-200 bg-white/95 backdrop-blur shadow-lg p-3.5 flex items-center gap-3">
        <Image
          src="/icon-192x192.png"
          alt="CaterCalc"
          width={40}
          height={40}
          unoptimized
          className="h-10 w-10 rounded-xl shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-zinc-900">
            {locale === "ta" ? "CaterCalc செயலியை நிறுவு" : "Install CaterCalc"}
          </div>
          {deferredPrompt ? (
            <div className="text-xs text-zinc-500">
              {locale === "ta"
                ? "விரைவான அணுகலுக்கு முகப்புத் திரையில் சேர்க்கவும்."
                : "Add to your home screen for quick access."}
            </div>
          ) : (
            <div className="text-xs text-zinc-500 flex items-center flex-wrap gap-1">
              {locale === "ta" ? (
                <>
                  <Share className="h-3.5 w-3.5 text-teal-700 inline" /> தட்டி{" "}
                  <strong className="text-zinc-700">முகப்புத் திரையில் சேர்</strong>{" "}
                  என்பதை தேர்வு செய்.
                </>
              ) : (
                <>
                  Tap <Share className="h-3.5 w-3.5 text-teal-700 inline" /> then{" "}
                  <strong className="text-zinc-700">Add to Home Screen</strong>.
                </>
              )}
            </div>
          )}
        </div>
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white px-3 py-2 text-xs font-medium shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {locale === "ta" ? "நிறுவு" : "Install"}
          </button>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install prompt"
          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 shrink-0 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
