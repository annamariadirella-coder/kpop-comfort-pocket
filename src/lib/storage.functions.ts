import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const BUCKET = "favorite-photos";
const pathSchema = z.string().regex(/^[0-9a-f-]{36}\.[A-Za-z0-9]{1,8}$/);

/** Signs links for uploaded photos that are listed in the photos table; files stay private. */
export const signPhotoUrls = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ paths: z.array(pathSchema).max(500) }).parse(d))
  .handler(async ({ data }) => {
    if (data.paths.length === 0) return {} as Record<string, string>;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows } = await supabaseAdmin
      .from("photos")
      .select("path")
      .in("path", data.paths.map((p) => `storage:${p}`));
    const allowed = (rows ?? []).map((r) => r.path.slice("storage:".length));
    if (allowed.length === 0) return {} as Record<string, string>;
    const { data: urls } = await supabaseAdmin.storage.from(BUCKET).createSignedUrls(allowed, 60 * 60);
    const out: Record<string, string> = {};
    for (const u of urls ?? []) if (u.path && u.signedUrl) out[u.path] = u.signedUrl;
    return out;
  });

/** Removes an uploaded photo's file and its row. */
export const removeStoredPhoto = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("photos").select("path").eq("id", data.id).maybeSingle();
    if (row?.path.startsWith("storage:")) {
      await supabaseAdmin.storage.from(BUCKET).remove([row.path.slice("storage:".length)]);
    }
    await supabaseAdmin.from("photos").delete().eq("id", data.id);
    return { ok: true };
  });
