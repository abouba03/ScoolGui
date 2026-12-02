"use client";

import * as React from "react";
import { Download, Info, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function PwaInstallButton() {
  const [installEvent, setInstallEvent] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [installing, setInstalling] = React.useState(false);
  const [installed, setInstalled] = React.useState(false);
  const [showHelp, setShowHelp] = React.useState(false);

  React.useEffect(() => {
    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (standalone) return;

    const handleInstallAvailable = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setInstallEvent(null);
      setInstalled(true);
      setShowHelp(false);
    };

    window.addEventListener("beforeinstallprompt", handleInstallAvailable);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallAvailable);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function installApp() {
    if (!installEvent) {
      setShowHelp((current) => !current);
      return;
    }

    setInstalling(true);
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === "accepted") setInstallEvent(null);
    } finally {
      setInstalling(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        onClick={installApp}
        disabled={installing || installed}
        variant="outline"
        className="h-9 w-full justify-start gap-2 rounded-xl border-scoolgui-navy/20 bg-scoolgui-navy/5 px-3 text-xs font-semibold text-scoolgui-navy hover:bg-scoolgui-navy/10 disabled:opacity-100 dark:border-scoolgui-green/30 dark:bg-scoolgui-green/10 dark:text-scoolgui-green dark:hover:bg-scoolgui-green/15"
      >
        {installing ? <Loader2 className="h-4 w-4 animate-spin" /> : installed ? <Info className="h-4 w-4" /> : <Download className="h-4 w-4" />}
        <span>{installed ? "Application installée" : installing ? "Installation..." : "Installer l’application"}</span>
      </Button>

      {showHelp && !installed && (
        <p className="rounded-lg bg-slate-50 px-2.5 py-2 text-[10px] leading-4 text-slate-500 dark:bg-zinc-800 dark:text-slate-300">
          Ouvre le menu de ton navigateur, puis choisis « Ajouter à l’écran d’accueil » ou « Installer l’application ».
        </p>
      )}
    </div>
  );
}
