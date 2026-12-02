import { useEffect, useState } from "react";
import { House, Share, EllipsisVertical, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HOME_SCREEN_GUIDE_KEY, phonePlatform, shouldShowHomeScreenGuide } from "@/lib/home-screen";

export function HomeScreenGuide() {
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<"ios" | "android" | "other">("other");

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator && navigator.standalone === true);
    let dismissed: string | null = null;
    try { dismissed = localStorage.getItem(HOME_SCREEN_GUIDE_KEY); } catch { /* Storage can be unavailable in private browsers. */ }
    setPlatform(phonePlatform(navigator.userAgent, navigator.maxTouchPoints));
    setOpen(shouldShowHomeScreenGuide(standalone, dismissed));
  }, []);

  function dismiss(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      try { localStorage.setItem(HOME_SCREEN_GUIDE_KEY, "yes"); } catch { /* Keep the app usable even without storage. */ }
    }
  }

  return (
    <Dialog open={open} onOpenChange={dismiss}>
      <DialogContent lang="it" className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl bg-card text-card-foreground">
        <DialogHeader className="text-left">
          <Smartphone className="mb-2 size-8 text-primary" aria-hidden="true" />
          <DialogTitle className="pr-5 text-2xl tracking-normal">Bias Hug nella tua Home</DialogTitle>
          <DialogDescription>Un’icona sul telefono, per ritrovare il tuo piccolo abbraccio quando vuoi.</DialogDescription>
        </DialogHeader>
        {platform === "other" && <p className="text-sm text-muted-foreground">Apri il link dell’app sul telefono, poi segui questi passaggi.</p>}
        {platform !== "android" && (
          <section>
            <h2 className="mb-2 font-semibold">iPhone · Safari</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              <li>Apri il link dell’app in <strong>Safari</strong>.</li>
              <li>Tocca <Share className="inline size-4 text-primary" aria-hidden="true" /> <strong>Condividi</strong> (nel menu, se non lo vedi).</li>
              <li>Scegli <strong>Aggiungi alla schermata Home</strong>, lascia attivo “Apri come app web” se compare, poi tocca <strong>Aggiungi</strong>.</li>
            </ol>
          </section>
        )}
        {platform !== "ios" && (
          <section>
            <h2 className="mb-2 font-semibold">Android · Chrome</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              <li>Apri il link dell’app in <strong>Chrome</strong>.</li>
              <li>Tocca il menu <EllipsisVertical className="inline size-4 text-primary" aria-label="tre puntini" /> in alto a destra.</li>
              <li>Scegli <strong>Aggiungi a schermata Home</strong> oppure <strong>Installa app</strong>, se disponibile, e conferma.</li>
            </ol>
          </section>
        )}
        <p className="text-sm text-muted-foreground">Se hai aperto il link da WhatsApp o Instagram, aprilo prima nel browser del telefono. Poi ritroverai l’icona Bias Hug nella Home.</p>
        <Button className="w-full rounded-full" onClick={() => dismiss(false)}><House /> Ho capito</Button>
      </DialogContent>
    </Dialog>
  );
}