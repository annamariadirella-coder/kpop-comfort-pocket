import { useEffect, useRef, useState } from "react";
import { Download, House, Share, EllipsisVertical, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  HOME_SCREEN_GUIDE_KEY,
  INSTALL_ARROW_SEEN_KEY,
  installStepFinished,
  phonePlatform,
  shouldShowHomeScreenGuide,
} from "@/lib/home-screen";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function HomeScreenGuide({ onInstallStepDone }: { onInstallStepDone?: () => void }) {
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<"ios" | "android" | "other">("other");
  const [installed, setInstalled] = useState(true);
  const [ready, setReady] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [installing, setInstalling] = useState(false);
  const [showArrow, setShowArrow] = useState(false);
  const [arrowSeen, setArrowSeen] = useState(false);
  const told = useRef(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator && navigator.standalone === true);
    let dismissed: string | null = null;
    let arrowSeenStored: string | null = null;
    try {
      dismissed = localStorage.getItem(HOME_SCREEN_GUIDE_KEY);
      arrowSeenStored = localStorage.getItem(INSTALL_ARROW_SEEN_KEY);
    } catch { /* Storage can be unavailable in private browsers. */ }
    setPlatform(phonePlatform(navigator.userAgent, navigator.maxTouchPoints));
    setInstalled(standalone);
    setOpen(shouldShowHomeScreenGuide(standalone, dismissed));
    setArrowSeen(arrowSeenStored === "yes");
    setShowArrow(!standalone && arrowSeenStored !== "yes");
    setReady(true);
    function capturePrompt(event: Event) {
      event.preventDefault();
      if ("prompt" in event && "userChoice" in event) {
        setInstallPrompt(event as InstallPromptEvent);
      }
    }
    function installationFinished() {
      setInstalled(true);
      setInstallPrompt(null);
      setOpen(false);
    }
    window.addEventListener("beforeinstallprompt", capturePrompt);
    window.addEventListener("appinstalled", installationFinished);
    return () => {
      window.removeEventListener("beforeinstallprompt", capturePrompt);
      window.removeEventListener("appinstalled", installationFinished);
    };
  }, []);

  useEffect(() => {
    if (!showArrow || open || installed) return;
    const timer = window.setTimeout(() => markArrowSeen(), 15000);
    return () => window.clearTimeout(timer);
  }, [showArrow, open, installed]);

  useEffect(() => {
    if (!ready || told.current) return;
    if (!installStepFinished(installed, open, arrowSeen)) return;
    told.current = true;
    onInstallStepDone?.();
  }, [ready, installed, open, arrowSeen, onInstallStepDone]);

  function markArrowSeen() {
    setShowArrow(false);
    setArrowSeen(true);
    try { localStorage.setItem(INSTALL_ARROW_SEEN_KEY, "yes"); } catch { /* Optional tutorial storage. */ }
  }

  async function install() {
    markArrowSeen();
    if (!installPrompt) {
      setOpen(true);
      return;
    }
    setInstalling(true);
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") setOpen(false);
      setInstallPrompt(null);
    } catch {
      setInstallPrompt(null);
      setOpen(true);
    } finally {
      setInstalling(false);
    }
  }

  function dismiss(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      try { localStorage.setItem(HOME_SCREEN_GUIDE_KEY, "yes"); } catch { /* Keep the app usable even without storage. */ }
    }
  }

  return (
    <>
      {!installed && (
        <Button
          variant="outline"
          size="icon"
          className="fixed right-4 top-4 z-40 rounded-full"
          aria-label="Install Bias Hug"
          title="Install Bias Hug"
          disabled={installing}
          onClick={() => void install()}
        >
          <Download aria-hidden="true" />
        </Button>
      )}
      {!installed && !open && showArrow && (
        <div className="install-tutorial-arrow pointer-events-none fixed right-3 top-14 z-40 flex items-end text-primary" aria-hidden="true">
          <span className="mb-1 mr-1 flex size-9 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground shadow-glow">1</span>
          <svg viewBox="0 0 96 100" className="h-24 w-24 drop-shadow" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 88 C64 88 78 52 78 8 M62 24 L78 8 L94 24" />
          </svg>
        </div>
      )}
      <Dialog open={open} onOpenChange={dismiss}>
        <DialogContent lang="en" className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl bg-card text-card-foreground">
          <DialogHeader className="text-left">
            <Smartphone className="mb-2 size-8 text-primary" aria-hidden="true" />
            <DialogTitle className="pr-5 text-2xl tracking-normal">Bias Hug on your Home Screen</DialogTitle>
            <DialogDescription>A little hug, just a tap away.</DialogDescription>
          </DialogHeader>
          {platform === "other" && <p className="text-sm text-muted-foreground">Open the app link on your phone, then follow the steps below.</p>}
          <section>
            <h2 className="mb-2 font-semibold">iOS · iPhone / iPad · Safari</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              <li>Open the app link in <strong>Safari</strong>.</li>
              <li>Tap <Share className="inline size-4 text-primary" aria-hidden="true" /> <strong>Share</strong> (check the menu if you don’t see it).</li>
              <li>Choose <strong>Add to Home Screen</strong>, keep <strong>Open as Web App</strong> on if shown, then tap <strong>Add</strong>.</li>
            </ol>
          </section>
          <section>
            <h2 className="mb-2 font-semibold">Android · Chrome</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              <li>Open the app link in <strong>Chrome</strong>.</li>
              <li>Tap the <EllipsisVertical className="inline size-4 text-primary" aria-label="three-dot menu" /> menu in the top-right corner.</li>
              <li>Choose <strong>Add to Home Screen</strong> or <strong>Install app</strong>, if available, and confirm.</li>
            </ol>
          </section>
          <p className="text-sm text-muted-foreground">Opened the link in WhatsApp or Instagram? Open it in Safari or Chrome first. You’ll then find the Bias Hug icon on your Home Screen.</p>
          {installPrompt && (
            <Button className="w-full rounded-full" disabled={installing} onClick={() => void install()}>
              <Download /> {installing ? "Installing…" : "Install Bias Hug"}
            </Button>
          )}
          <Button variant={installPrompt ? "outline" : "default"} className="w-full rounded-full" onClick={() => dismiss(false)}><House /> Got it</Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
