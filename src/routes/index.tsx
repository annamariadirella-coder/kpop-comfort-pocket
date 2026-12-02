import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, BellOff, Heart, X } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { registerPushToken, unregisterPushToken } from "@/lib/push.functions";
import { disablePush, enablePush } from "@/lib/push-client";
import { isPhoneDevice } from "@/lib/phone";
import { Button } from "@/components/ui/button";
import { HomeScreenGuide } from "@/components/home-screen-guide";
import { MEMBERS, fetchInternetPhoto } from "@/lib/photos";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bias Hug — K-pop comfort on tap" },
      { name: "description", content: "Feeling down? Tap the heart and get a photo of your favorite K-pop idol." },
      { property: "og:title", content: "Bias Hug — K-pop comfort on tap" },
      { property: "og:description", content: "Feeling down? Tap the heart and get a photo of your favorite K-pop idol." },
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

  useEffect(() => {
    setPhone(isPhoneDevice());
    if (localStorage.getItem("bias-hug-push")) setPush("on");
  }, []);

  async function turnOnReminders() {
    setPush("saving");
    const result = await enablePush();
    if (result.status === "registered") {
      try {
        await saveToken({ data: { token: result.token } });
        localStorage.setItem("bias-hug-push", result.token);
        setPush("on");
        toast.success("Done! I'll ask how you are at 9:00 and 23:00 💗");
      } catch {
        setPush("idle");
        toast.error("Couldn't save your reminders. Try again?");
      }
      return;
    }
    setPush("idle");
    const copy = {
      "open-in-new-tab": "Open this page in its own tab, then tap the button again.",
      denied: "Please allow notifications in your browser's site settings, then try again.",
      unsupported: "This browser can't show notifications.",
      "not-configured": "Reminders aren't set up yet.",
    } as const;
    toast.error(copy[result.status]);
  }

  async function turnOffReminders() {
    const token = localStorage.getItem("bias-hug-push");
    setOffBusy(true);
    try {
      if (token) await removeToken({ data: { token } });
      await disablePush();
      localStorage.removeItem("bias-hug-push");
      setPush("idle");
      toast.success("Reminders are off. I'll be here when you need me 💗");
    } catch {
      toast.error("Couldn't turn off reminders. Try again?");
    } finally {
      setOffBusy(false);
    }
  }

  const [searching, setSearching] = useState(false);

  async function feelDown() {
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
      toast.error("Couldn't reach the internet right now. Try again in a moment 💕");
    } catch {
      toast.error("Couldn't reach the internet right now. Try again in a moment 💕");
    } finally {
      setSearching(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center px-5 py-10">
      <HomeScreenGuide />
      <h1 className="text-4xl font-bold tracking-tight text-primary">Bias Hug</h1>
      <p className="mt-1 text-center text-muted-foreground">Feeling down? Your idols have you.</p>

      <button
        type="button"
        onClick={() => void feelDown()}
        disabled={searching}
        className="mt-10 flex size-56 flex-col items-center justify-center gap-2 rounded-full bg-gradient-primary text-primary-foreground shadow-glow transition-transform active:scale-95 hover:scale-105"
      >
        <Heart className="size-16 fill-current" />
        <span className="text-2xl font-semibold">{searching ? "Finding a hug…" : "I feel down"}</span>
      </button>
      <p className="mt-4 text-sm text-muted-foreground">A fresh photo from the internet every tap</p>

      {phone && (
        <section className="mt-10 w-full rounded-3xl bg-card p-5 text-center shadow-glow">
          <h2 className="flex items-center justify-center gap-2 text-lg font-semibold">
            <Bell className="size-5 text-primary" /> Want a little check-in?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            I can ask how you are twice a day, at 9:00 and 23:00.
          </p>
          {push === "on" ? (
            <div className="mt-4">
              <p className="text-sm font-semibold text-primary">Reminders are on 💗</p>
              <Button variant="outline" className="mt-3 w-full rounded-full" disabled={offBusy} onClick={() => void turnOffReminders()}>
                <BellOff /> {offBusy ? "Turning off…" : "Turn off reminders"}
              </Button>
            </div>
          ) : (
            <Button className="mt-4 w-full rounded-full" disabled={push === "saving"} onClick={() => void turnOnReminders()}>
              <Bell /> {push === "saving" ? "Turning on…" : "Yes, ask me how I am"}
            </Button>
          )}
        </section>
      )}

      {shown && (
        <div role="dialog" aria-label="Your comfort photo" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-foreground/70 p-5 backdrop-blur-sm">
          <div key={shown.url} className="animate-pop-in w-full max-w-sm overflow-hidden rounded-3xl bg-card shadow-glow">
            <img src={shown.url} alt={shown.caption} className="max-h-[60vh] w-full object-cover" />
            <div className="p-5 text-center">
              <p className="text-xl font-semibold text-primary">{shown.caption}</p>
              <p className="mt-1 text-lg">{shown.cheer}</p>
              <div className="mt-4 flex gap-2">
                <Button variant="secondary" className="flex-1 rounded-full" onClick={() => void feelDown()} disabled={searching}>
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
