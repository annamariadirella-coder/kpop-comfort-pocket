<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- "I feel down" fetches a random free photo of one member of a favorite group (title must name the member) from Wikimedia Commons in the browser (no key needed, CORS via origin=*); saved links are the fallback.
- Photos table and "favorite-photos" bucket have no anon/authenticated access: listing, upload and removal go through server functions in src/lib/storage.functions.ts (service role, signed URLs). Public buckets are blocked by workspace policy. The upload/manage photo UI was removed as out of scope: "I feel down" shows only an internet photo, and src/lib/storage.functions.ts is no longer called from the UI.
- No sign-in: it is a personal app; server functions are callable by anyone with the app link.
- Home-screen install is manifest-only (public/manifest.webmanifest + icons), no app-shell service worker; offline was not requested. Push uses a separate Firebase messaging worker (public/firebase-messaging-sw.js).
- Push reminders "Come stai?" run at 09:00 and 23:00 Italian time (cron 08:00/22:00 UTC) via src/routes/api/public/jobs/check-in.ts (authenticateCronRequest) and the Firebase connector gateway; tokens live in public.push_tokens (service role only) and register through src/lib/push.functions.ts (registerPushToken/unregisterPushToken). Use one phone-only home-screen notification button; auto-register only when permission is already granted and the local opt-out is absent, because browsers require user consent and disabling must survive reopening.
- Onboarding is a sequence, never a wall of asks: the install arrow points first, and only once installStepFinished (src/lib/home-screen.ts) is true does the check-in ask appear as a soft bubble with a "Not now" escape; its dismissal is stored under bias-hug:reminders-hint-seen-v2 so it never returns, because a bare "Turn on notifications" on first open reads as intimidating.
- Keep first-launch home-screen guidance in a browser-hydrated dialog with local dismissal storage; skip it and the install icon in standalone mode so installed-app launches stay unobstructed. The install icon uses the browser's beforeinstallprompt when available and reopens the guidance otherwise, since iOS requires manual home-screen installation.
- Blocked notifications show src/components/notifications-blocked-dialog.tsx with phone-specific unblock steps and auto-enable once permission turns granted, because browsers forbid unblocking from the app.
- The install arrow "1" shows on every launch until the app is installed (not once per device), because a missed arrow must come back.
