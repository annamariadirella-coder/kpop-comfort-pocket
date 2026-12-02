import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Heart, Plus, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MEMBERS, fetchInternetPhoto, fetchPhotos, isImageUrl, photosQueryKey, pickRandom, type Photo } from "@/lib/photos";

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

function Index() {
  const qc = useQueryClient();
  const { data: photos = [], isLoading } = useQuery({ queryKey: photosQueryKey, queryFn: fetchPhotos });
  const [shown, setShown] = useState<{ photo: Photo; cheer: string } | null>(null);
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [manage, setManage] = useState(false);

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("photos")
        .insert({ path: url.trim(), caption: caption.trim() || null });
      if (error) throw error;
    },
    onSuccess: () => {
      setUrl("");
      setCaption("");
      toast.success("Photo added to your comfort jar 💖");
      void qc.invalidateQueries({ queryKey: photosQueryKey });
    },
    onError: () => toast.error("Couldn't save that photo. Try again?"),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("photos").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: photosQueryKey }),
  });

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
          setShown({ photo: { id: found.url, url: found.url, caption: found.caption }, cheer });
          return;
        }
      }
    } catch {
      // fall back to saved photos below
    } finally {
      setSearching(false);
    }
    const photo = pickRandom(photos, shown?.photo.id);
    if (photo) setShown({ photo, cheer });
    else toast.error("Couldn't reach the internet right now. Try again in a moment 💕");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center px-5 py-10">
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
      <p className="mt-4 text-sm text-muted-foreground">
        {isLoading ? "Loading your photos…" : `A fresh photo from the internet every tap · ${photos.length} saved`}
      </p>

      <section className="mt-10 w-full rounded-3xl bg-card p-5 shadow-glow">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Sparkles className="size-5 text-primary" /> Add a photo from the internet
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Find a photo you love, right-click or long-press it, choose "Copy image address", and paste it here.
        </p>
        <p className="mt-4 text-sm font-medium">Find photos of your favorites:</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {FAVORITES.map((name) => (
            <a
              key={name}
              href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(name + " kpop")}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => setCaption(name)}
              className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              {name}
            </a>
          ))}
        </div>
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isImageUrl(url)) {
              toast.error("That doesn't look like a link. It should start with https://");
              return;
            }
            add.mutate();
          }}
        >
          <Input aria-label="Photo link" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} />
          <Input aria-label="Who is it?" placeholder="Who is it? (optional)" value={caption} onChange={(e) => setCaption(e.target.value)} />
          <Button type="submit" disabled={add.isPending} className="rounded-full">
            <Plus /> Add photo
          </Button>
        </form>
      </section>

      {photos.length > 0 && (
        <section className="mt-6 w-full">
          <Button variant="ghost" className="w-full rounded-full" onClick={() => setManage((m) => !m)}>
            {manage ? "Hide my photos" : "See my photos"}
          </Button>
          {manage && (
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {photos.map((p) => (
                <li key={p.id} className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
                  <img src={p.url} alt={p.caption ?? "Idol photo"} loading="lazy" className="size-full object-cover" />
                  <button
                    type="button"
                    aria-label="Remove photo"
                    onClick={() => remove.mutate(p.id)}
                    className="absolute right-1 top-1 rounded-full bg-card/90 p-1 text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {shown && (
        <div role="dialog" aria-label="Your comfort photo" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-foreground/70 p-5 backdrop-blur-sm">
          <div key={shown.photo.id} className="animate-pop-in w-full max-w-sm overflow-hidden rounded-3xl bg-card shadow-glow">
            <img src={shown.photo.url} alt={shown.photo.caption ?? "Idol photo"} className="max-h-[60vh] w-full object-cover" />
            <div className="p-5 text-center">
              {shown.photo.caption && <p className="text-xl font-semibold text-primary">{shown.photo.caption}</p>}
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
