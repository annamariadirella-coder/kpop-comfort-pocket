import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Heart, Sparkles, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { MEMBERS, PHOTO_BUCKET, STORAGE_PREFIX, fetchInternetPhoto, fetchPhotos, photosQueryKey, pickRandom, type Photo } from "@/lib/photos";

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
  const [manage, setManage] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = useMutation({
    mutationFn: async (file: File) => {
      if (!file.type.startsWith("image/")) throw new Error("not-image");
      const ext = file.name.split(".").pop() ?? "jpg";
      const filePath = `${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(PHOTO_BUCKET).upload(filePath, file, { contentType: file.type });
      if (upErr) throw upErr;
      const { error } = await supabase.from("photos").insert({ path: STORAGE_PREFIX + filePath });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Saved! It will show up at random 💖");
      void qc.invalidateQueries({ queryKey: photosQueryKey });
    },
    onError: () => toast.error("Couldn't upload that photo. Try another one?"),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const photo = photos.find((p) => p.id === id);
      if (photo?.path?.startsWith(STORAGE_PREFIX)) {
        await supabase.storage.from(PHOTO_BUCKET).remove([photo.path.slice(STORAGE_PREFIX.length)]);
      }
      const { error } = await supabase.from("photos").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: photosQueryKey }),
  });

  const [searching, setSearching] = useState(false);

  async function feelDown() {
    const cheer = CHEERS[Math.floor(Math.random() * CHEERS.length)] ?? CHEERS[0]!;
    const mine = photos.filter((p) => p.url);
    if (mine.length > 0 && Math.random() < 0.5) {
      const own = pickRandom(mine, shown?.photo.id);
      if (own) {
        setShown({ photo: own, cheer });
        return;
      }
    }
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
    const photo = pickRandom(mine, shown?.photo.id);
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
        {isLoading ? "Loading your photos…" : `${photos.length} of your own photo${photos.length === 1 ? "" : "s"} saved`}
      </p>

      <section className="mt-10 w-full rounded-3xl bg-card p-5 text-center shadow-glow">
        <h2 className="flex items-center justify-center gap-2 text-lg font-semibold">
          <Sparkles className="size-5 text-primary" /> Want to add your own favorite photo?
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload a photo you love and it will pop up at random next time you feel down.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          aria-label="Choose a photo"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload.mutate(file);
            e.target.value = "";
          }}
        />
        <Button className="mt-4 w-full rounded-full" disabled={upload.isPending} onClick={() => fileRef.current?.click()}>
          <Upload /> {upload.isPending ? "Uploading…" : "Yes, upload a photo"}
        </Button>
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
