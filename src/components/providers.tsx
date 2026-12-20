"use client";

import * as React from "react";
import { ThemeProvider, useTheme } from "next-themes";
import { MotionConfig } from "motion/react";
import { Tooltip } from "@base-ui/react/tooltip";
import { Toaster } from "sonner";
import type { Locale } from "@/data/cv";

const LOCALE_STORAGE_KEY = "portfolio-locale";
const localeListeners = new Set<() => void>();
let temporaryLocale: Locale | undefined;

function subscribeHydrated() {
  return () => {};
}

export function useHydrated() {
  return React.useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );
}

function subscribeLocale(onStoreChange: () => void) {
  localeListeners.add(onStoreChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === LOCALE_STORAGE_KEY) onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    localeListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getLocaleSnapshot(): Locale {
  if (typeof window === "undefined") return "es";
  if (temporaryLocale) return temporaryLocale;
  try {
    return window.localStorage.getItem(LOCALE_STORAGE_KEY) === "en" ? "en" : "es";
  } catch {
    return "es";
  }
}

function getLocaleServerSnapshot(): Locale {
  return "es";
}

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = React.createContext<LocaleContextValue | null>(null);

export function useLocale() {
  const ctx = React.useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used inside Providers");
  }
  return ctx;
}

function ThemeAwareToaster() {
  const { resolvedTheme } = useTheme();
  const mounted = useHydrated();

  return (
    <Toaster
      position="bottom-right"
      mobileOffset={{bottom:"calc(5.5rem + env(safe-area-inset-bottom))",left:16,right:16}}
      richColors
      theme={mounted && resolvedTheme === "dark" ? "dark" : "light"}
      toastOptions={{
        style: {
          borderRadius: "12px",
          border: "1px solid var(--border)",
          background: "var(--bg-elevated)",
          color: "var(--fg)",
        },
      }}
    />
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const locale = React.useSyncExternalStore(
    subscribeLocale,
    getLocaleSnapshot,
    getLocaleServerSnapshot
  );

  React.useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = React.useCallback((next: Locale) => {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      temporaryLocale = undefined;
    } catch {
      temporaryLocale = next;
    }
    document.documentElement.lang = next;
    localeListeners.forEach((listener) => listener());
  }, []);

  const toggleLocale = React.useCallback(() => {
    const next: Locale = getLocaleSnapshot() === "es" ? "en" : "es";
    setLocale(next);
  }, [setLocale]);

  const localeValue = React.useMemo(
    () => ({ locale, setLocale, toggleLocale }),
    [locale, setLocale, toggleLocale]
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <LocaleContext.Provider value={localeValue}>
        <MotionConfig reducedMotion="user">
          <Tooltip.Provider delay={320} closeDelay={120}>
            {children}
            <ThemeAwareToaster />
          </Tooltip.Provider>
        </MotionConfig>
      </LocaleContext.Provider>
    </ThemeProvider>
  );
}
