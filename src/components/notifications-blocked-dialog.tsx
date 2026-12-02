import { useEffect, useState } from "react";
import { BellRing, EllipsisVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { phonePlatform } from "@/lib/home-screen";

export function NotificationsBlockedDialog({ open, onOpenChange, onAllowed }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAllowed: () => void;
}) {
  const [platform, setPlatform] = useState<"ios" | "android" | "other">("other");

  useEffect(() => {
    setPlatform(phonePlatform(navigator.userAgent, navigator.maxTouchPoints));
  }, []);

  useEffect(() => {
    if (!open) return;
    function check() {
      if ("Notification" in window && Notification.permission === "granted") onAllowed();
    }
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, 1500);
    return () => {
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
  }, [open, onAllowed]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent lang="en" className="w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-card text-card-foreground">
        <DialogHeader className="text-left">
          <BellRing className="mb-2 size-8 text-primary" aria-hidden="true" />
          <DialogTitle className="text-2xl tracking-normal">Notifications are blocked</DialogTitle>
          <DialogDescription>Your phone is blocking them for Bias Hug. Unblock them once and I'll turn them on by myself 💙</DialogDescription>
        </DialogHeader>
        {platform !== "ios" && (
          <section>
            <h2 className="mb-2 font-semibold">Android · Chrome</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              <li>Open <strong>Chrome</strong> and tap the <EllipsisVertical className="inline size-4 text-primary" aria-label="three-dot menu" /> menu at the top right.</li>
              <li>Go to <strong>Settings</strong> → <strong>Site settings</strong> → <strong>Notifications</strong>.</li>
              <li>Find <strong>kpop-comfort-pocket.lovable.app</strong> under Blocked, tap it and choose <strong>Allow</strong>.</li>
              <li>Come back to Bias Hug.</li>
            </ol>
          </section>
        )}
        {platform !== "android" && (
          <section>
            <h2 className="mb-2 font-semibold">iPhone</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              <li>Open the phone's <strong>Settings</strong> → <strong>Notifications</strong>.</li>
              <li>Find <strong>Bias Hug</strong> and turn on <strong>Allow Notifications</strong>.</li>
              <li>Come back here. Not in the list? Open Bias Hug from its Home Screen icon first.</li>
            </ol>
          </section>
        )}
        <Button className="w-full rounded-full" onClick={() => onOpenChange(false)}>Got it</Button>
      </DialogContent>
    </Dialog>
  );
}
