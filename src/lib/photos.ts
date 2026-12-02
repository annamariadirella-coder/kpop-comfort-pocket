import { supabase } from "@/integrations/supabase/client";

export type Photo = { id: string; url: string; caption: string | null };

export const photosQueryKey = ["photos"] as const;

export async function fetchPhotos(): Promise<Photo[]> {
  const { data, error } = await supabase
    .from("photos")
    .select("id, path, caption")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((p) => ({ id: p.id, url: p.path, caption: p.caption }));
}

export function isImageUrl(value: string): boolean {
  try {
    const u = new URL(value.trim());
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/** Picks a random photo, avoiding the one just shown when possible. */
export function pickRandom<T extends { id: string }>(list: T[], lastId?: string): T | undefined {
  const pool = list.length > 1 && lastId ? list.filter((p) => p.id !== lastId) : list;
  return pool[Math.floor(Math.random() * pool.length)];
}
