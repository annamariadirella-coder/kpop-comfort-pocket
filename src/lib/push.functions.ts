import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Stores this device's push-registration token so the daily check-in
 * notifications can reach it. Only the app's own server can read the list.
 */
export const registerPushToken = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        token: z
          .string()
          .min(20)
          .max(2048)
          .regex(/^[A-Za-z0-9_\-\.:]+$/, "Bad token"),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("push_tokens")
      .upsert(
        { token: data.token, created_at: new Date().toISOString() },
        { onConflict: "token" },
      );
    if (error) throw new Error("Could not save the reminder token");
    return { ok: true };
  });

/** Removes this device's token so the daily check-ins stop reaching it. */
export const unregisterPushToken = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        token: z
          .string()
          .min(20)
          .max(2048)
          .regex(/^[A-Za-z0-9_\-\.:]+$/, "Bad token"),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("push_tokens").delete().eq("token", data.token);
    if (error) throw new Error("Could not remove the reminder token");
    return { ok: true };
  });
