import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/firebase_messaging";

type Outcome = "sent" | "stale" | "failed";

async function sendCheckIn(token: string): Promise<Outcome> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["FIREBASE_MESSAGING_API_KEY"];
  if (!lovableKey || !connectionKey) {
    throw new Error("Push credentials are not configured");
  }
  const res = await fetch(`${GATEWAY_URL}/v1/projects/_/messages:send`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": connectionKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: {
        token,
        notification: {
          title: "How are you? 💙",
          body: "Open Bias Hug and tell me how you're feeling",
        },
        data: { path: "/" },
      },
    }),
  });
  if (res.ok) return "sent";
  // 404 UNREGISTERED / 400 INVALID_ARGUMENT mean the token is dead: drop it.
  if (res.status === 404 || res.status === 400) return "stale";
  console.error(`FCM send failed [${res.status}]: ${await res.text()}`);
  return "failed";
}

export const Route = createFileRoute("/api/public/jobs/check-in")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: rows, error } = await supabaseAdmin.from("push_tokens").select("token");
        if (error) return Response.json({ error: "Could not load tokens" }, { status: 500 });

        let sent = 0;
        let stale = 0;
        let failed = 0;
        for (const row of rows ?? []) {
          const outcome = await sendCheckIn(row.token);
          if (outcome === "sent") sent += 1;
          else if (outcome === "stale") {
            stale += 1;
            await supabaseAdmin.from("push_tokens").delete().eq("token", row.token);
          } else failed += 1;
        }
        return Response.json({ ok: true, sent, stale, failed });
      },
    },
  },
});
