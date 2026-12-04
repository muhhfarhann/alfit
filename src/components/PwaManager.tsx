"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaContextValue {
  canInstall: boolean;
  isIos: boolean;
  isStandalone: boolean;
  isOffline: boolean;
  updateReady: boolean;
  bannerDismissed: boolean;
  installApp: () => Promise<boolean>;
  dismissBanner: () => void;
  applyUpdate: () => void;
}

const PwaContext = createContext<PwaContextValue | null>(null);
const DISMISS_KEY = "allfit.pwa.banner.dismissed";

const emptySubscribe = () => () => {};

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

function getStandaloneClient() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

function getIosClient() {
  const ua = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(ua) && !/crios|fxios|edgios/.test(ua);
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null);
  const waitingWorker = useRef<ServiceWorker | null>(null);

  const [canInstall, setCanInstall] = useState(false);
  const [installedNow, setInstalledNow] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [dismissedLocally, setDismissedLocally] = useState(false);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isOffline = useSyncExternalStore(
    subscribeOnline,
    () => !navigator.onLine,
    () => false,
  );

  const isStandalone = installedNow || (isClient ? getStandaloneClient() : false);
  const isIos = isClient ? getIosClient() && !isStandalone : false;
  const bannerDismissed =
    dismissedLocally ||
    !isClient ||
    (() => {
      try {
        return sessionStorage.getItem(DISMISS_KEY) === "1";
      } catch {
        return false;
      }
    })();

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      deferredPrompt.current = event as BeforeInstallPromptEvent;
      setCanInstall(true);
    };

    const onAppInstalled = () => {
      deferredPrompt.current = null;
      setCanInstall(false);
      setInstalledNow(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((registration) => {
          if (registration.waiting) {
            waitingWorker.current = registration.waiting;
            setUpdateReady(true);
          }
          registration.addEventListener("updatefound", () => {
            const installing = registration.installing;
            if (!installing) return;
            installing.addEventListener("statechange", () => {
              if (installing.state === "installed" && navigator.serviceWorker.controller) {
                waitingWorker.current = installing;
                setUpdateReady(true);
              }
            });
          });
        })
        .catch(() => {
          // ignore SW registration failure in unsupported/private contexts
        });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const installApp = useCallback(async () => {
    const promptEvent = deferredPrompt.current;
    if (!promptEvent) return false;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    deferredPrompt.current = null;
    setCanInstall(false);
    return choice.outcome === "accepted";
  }, []);

  const dismissBanner = useCallback(() => {
    setDismissedLocally(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  const applyUpdate = useCallback(() => {
    if (waitingWorker.current) {
      waitingWorker.current.postMessage({ type: "SKIP_WAITING" });
    }
    window.location.reload();
  }, []);

  const value = useMemo<PwaContextValue>(
    () => ({
      canInstall,
      isIos,
      isStandalone,
      isOffline,
      updateReady,
      bannerDismissed,
      installApp,
      dismissBanner,
      applyUpdate,
    }),
    [
      canInstall,
      isIos,
      isStandalone,
      isOffline,
      updateReady,
      bannerDismissed,
      installApp,
      dismissBanner,
      applyUpdate,
    ],
  );

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>;
}

export function usePwa() {
  const ctx = useContext(PwaContext);
  if (!ctx) throw new Error("usePwa must be used inside PwaProvider");
  return ctx;
}
