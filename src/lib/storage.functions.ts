import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const BUCKET = "favorite-photos";
const PREFIX = "storage:";
const MAX_BYTES = 10 * 1024 * 1024;

export type PhotoDTO = { id: string; url: string; caption: string | null };

/** Lists saved photos; uploaded files are returned as short-lived private links. */
export const listPhotos = createServerFn({ method: "GET" }).handler(async (): Promise<PhotoDTO[]> => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("photos")
    .select("id, path, caption")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error("Could not load photos");
  const rows = data ?? [];
  const stored = rows.filter((r) => r.path.startsWith(PREFIX)).map((r) => r.path.slice(PREFIX.length));
  const signed = new Map<string, string>();
  if (stored.length > 0) {
    const { data: urls } = await supabaseAdmin.storage.from(BUCKET).createSignedUrls(stored, 60 * 60);
    for (const u of urls ?? []) if (u.path && u.signedUrl) signed.set(u.path, u.signedUrl);
  }
  return rows.map((r) => ({
    id: r.id,
    url: r.path.startsWith(PREFIX) ? (signed.get(r.path.slice(PREFIX.length)) ?? "") : r.path,
    caption: r.caption,
  }));
});

/** Uploads one image (max 10 MB) and saves it to the photo list. */
export const uploadPhoto = createServerFn({ method: "POST" })
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("Invalid upload");
    const file = d.get("file");
    return z
      .object({
        file: z
          .instanceof(File)
          .refine((f) => f.type.startsWith("image/"), "Not an image")
          .refine((f) => f.size > 0 && f.size <= MAX_BYTES, "Too large"),
      })
      .parse({ file });
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ext = (data.file.name.split(".").pop() ?? "jpg").replace(/[^A-Za-z0-9]/g, "").slice(0, 8) || "jpg";
    const filePath = `${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(filePath, data.file, { contentType: data.file.type });
    if (upErr) throw new Error("Upload failed");
    const { error } = await supabaseAdmin.from("photos").insert({ path: PREFIX + filePath });
    if (error) throw new Error("Upload failed");
    return { ok: true };
  });

/** Removes a photo and, for uploads, its file. */
export const removeStoredPhoto = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("photos").select("path").eq("id", data.id).maybeSingle();
    if (row?.path.startsWith(PREFIX)) {
      await supabaseAdmin.storage.from(BUCKET).remove([row.path.slice(PREFIX.length)]);
    }
    await supabaseAdmin.from("photos").delete().eq("id", data.id);
    return { ok: true };
  });
