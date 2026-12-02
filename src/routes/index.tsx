import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Bell, BellOff, Heart, X } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { registerPushToken, unregisterPushToken } from "@/lib/push.functions";
import { disablePush, enablePush } from "@/lib/push-client";
import { isPhoneDevice } from "@/lib/phone";
import { REMINDERS_DISABLED_KEY, REMINDERS_HINT_KEY, shouldAutoEnableReminders, shouldShowRemindersHint } from "@/lib/reminder-preference";
import { Button } from "@/components/ui/button";
import { HomeScreenGuide } from "@/components/home-screen-guide";
import { NotificationsBlockedDialog } from "@/components/notifications-blocked-dialog";
import { MEMBERS, fetchInternetPhoto } from "@/lib/photos";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bias Hug — K-pop comfort on tap" },
      { name: "description", content: "Feeling blue? Tap the heart and get a photo of your favorite K-pop bias." },
      { property: "og:title", content: "Bias Hug — K-pop comfort on tap" },
      { property: "og:description", content: "Feeling blue? Tap the heart and get a photo of your favorite K-pop bias." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FAVORITES = ["Stray Kids","BTS","ATEEZ","G-Dragon","Astro","SEVENTEEN","SHINee","NCT","EXO","BTOB","TXT","RIIZE","BIGBANG"];

const CHEERS = [
  "You're doing amazing, sweetie 💖",
  "Fighting! 화이팅!",
  "Your bias believes in you ✨",
  "Sending a big warm hug 🫶",
  "This one's just for you 🌸",
  "Smile — you deserve it 💜",
];

type Comfort = { url: string; caption: string; cheer: string };

function Index() {
  const [shown, setShown] = useState<Comfort | null>(null);

  const saveToken = useServerFn(registerPushToken);
  const removeToken = useServerFn(unregisterPushToken);
  const [push, setPush] = useState<"idle" | "saving" | "on">("idle");
  const [offBusy, setOffBusy] = useState(false);
  const [phone, setPhone] = useState(false);
  const [installStepDone, setInstallStepDone] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [blockedOpen, setBlockedOpen] = useState(false);
  const remindersInitialized = useRef(false);

  useEffect(() => {
    if (remindersInitialized.current) return;
    remindersInitialized.current = true;
    const onPhone = isPhoneDevice();
    setPhone(onPhone);
    const token = localStorage.getItem("bias-hug-push");
    if (token) setPush("on");
    setHintDismissed(localStorage.getItem(REMINDERS_HINT_KEY) === "yes");
    const permission = "Notification" in window ? Notification.permission : "unsupported";
    if (shouldAutoEnableReminders(onPhone, permission, token, localStorage.getItem(REMINDERS_DISABLED_KEY))) {
      void turnOnReminders(true);
    }
  }, []);

  async function turnOnReminders(silent = false) {
    setPush("saving");
    try {
      const result = await enablePush();
      if (result.status === "registered") {
        await saveToken({ data: { token: result.token } });
        localStorage.setItem("bias-hug-push", result.token);
        localStorage.removeItem(REMINDERS_DISABLED_KEY);
        setPush("on");
        dismissHint();
        return;
      }
      setPush("idle");
      if (result.status === "denied") {
        if (!silent) setBlockedOpen(true);
        return;
      }
      const copy = {
        "open-in-new-tab": "Open this page in its own tab, then tap the button again.",
        denied: "Please allow notifications in your browser's site settings, then try again.",
        unsupported: "This browser can't show notifications. On iPhone, add Bias Hug to your Home Screen first.",
        "not-configured": "Reminders aren't set up yet.",
      } as const;
      if (!silent) toast.error(copy[result.status]);
    } catch {
      setPush("idle");
      if (!silent) toast.error("Couldn't save your reminders. Try again?");
    }
  }

  async function turnOffReminders() {
    const token = localStorage.getItem("bias-hug-push");
    setOffBusy(true);
    try {
      if (token) await removeToken({ data: { token } });
      await disablePush();
      localStorage.removeItem("bias-hug-push");
      localStorage.setItem(REMINDERS_DISABLED_KEY, "yes");
      setPush("idle");
    } catch {
      toast.error("Couldn't turn off reminders. Try again?");
    } finally {
      setOffBusy(false);
    }
  }

  function dismissHint() {
    setHintDismissed(true);
    localStorage.setItem(REMINDERS_HINT_KEY, "yes");
  }

  const showHint = shouldShowRemindersHint({
    phone,
    installStepDone,
    hintDismissed,
    pushOn: push === "on",
  });

  const [searching, setSearching] = useState(false);

  async function feelBlue() {
    const cheer = CHEERS[Math.floor(Math.random() * CHEERS.length)] ?? CHEERS[0]!;
    setSearching(true);
    try {
      for (let i = 0; i < 8; i++) {
        const group = FAVORITES[Math.floor(Math.random() * FAVORITES.length)] ?? "BTS";
        const members = MEMBERS[group] ?? [group];
        const member = members[Math.floor(Math.random() * members.length)] ?? group;
        const found = await fetchInternetPhoto(member, group);
        if (found) {
          setShown({ url: found.url, caption: found.caption, cheer });
          return;
        }
      }
      toast.error("Couldn't find a photo right now. Try again in a moment 💕");
    } catch {
      toast.error("Couldn't find a photo right now. Try again in a moment 💕");
    } finally {
      setSearching(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center px-5 py-10">
      <HomeScreenGuide onInstallStepDone={() => setInstallStepDone(true)} />
      <NotificationsBlockedDialog
        open={blockedOpen}
        onOpenChange={setBlockedOpen}
        onAllowed={() => { setBlockedOpen(false); void turnOnReminders(); }}
      />
      <h1 className="text-4xl font-bold tracking-tight text-primary">Bias Hug</h1>
      <p className="mt-1 text-center text-muted-foreground">Feeling blue? Your bias has you.</p>

      <button
        type="button"
        onClick={() => void feelBlue()}
        disabled={searching}
        className="mt-10 flex size-56 flex-col items-center justify-center gap-2 rounded-full bg-gradient-primary text-primary-foreground shadow-glow transition-transform active:scale-95 hover:scale-105"
      >
        <Heart className="size-16 fill-current" />
        <span className="text-2xl font-semibold">{searching ? "Finding a hug…" : "I feel blue"}</span>
      </button>

      {phone && (push === "on" || installStepDone) && (
        <div className="mt-10 flex w-full flex-col items-center">
          {showHint && (
            <div className="animate-pop-in w-full max-w-xs rounded-2xl border border-primary/25 bg-card/95 p-4 text-center shadow-glow">
              <p className="flex items-center justify-center gap-2 text-sm font-semibold text-primary">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">2</span>
                Turn on notifications so I can check in on you 💙
              </p>
            </div>
          )}
          {showHint && (
            <svg
              viewBox="0 0 96 80"
              className="reminder-hint-arrow pointer-events-none my-1 h-12 w-12 text-primary"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M48 8 V56 M30 38 L48 58 L66 38" />
            </svg>
          )}
          <Button
            variant="outline"
            className="min-w-56 rounded-full"
            disabled={offBusy || push === "saving"}
            aria-pressed={push === "on"}
            onClick={() => push === "on" ? void turnOffReminders() : void turnOnReminders()}
          >
            {push === "on" ? <BellOff /> : <Bell />}
            {offBusy ? "Turning off…" : push === "saving" ? "Turning on…" : push === "on" ? "Turn off notifications" : showHint ? "Yes, check in on me" : "Turn on notifications"}
          </Button>
          {showHint && (
            <button type="button" onClick={dismissHint} className="mt-2 text-xs text-muted-foreground underline">
              Not now
            </button>
          )}
        </div>
      )}

      {shown && (
        <div role="dialog" aria-label="Your comfort photo" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-foreground/70 p-5 backdrop-blur-sm">
          <div key={shown.url} className="animate-pop-in w-full max-w-sm overflow-hidden rounded-3xl bg-card shadow-glow">
            <img src={shown.url} alt={shown.caption} className="max-h-[60vh] w-full object-cover" />
            <div className="p-5 text-center">
              <p className="text-xl font-semibold text-primary">{shown.caption}</p>
              <p className="mt-1 text-lg">{shown.cheer}</p>
              <div className="mt-4 flex gap-2">
                <Button variant="secondary" className="flex-1 rounded-full" onClick={() => void feelBlue()} disabled={searching}>
                  <Heart /> Another one
                </Button>
                <Button variant="outline" className="flex-1 rounded-full" onClick={() => setShown(null)}>
                  <X /> I feel better
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
