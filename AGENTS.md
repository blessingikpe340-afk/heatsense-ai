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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## App structure
- Keep `/` as a public welcome with Get Started linking to `/home`; all core tools are public so guest access survives refresh.
- Resolve current-location checks through `src/lib/location.ts` and fetch results only after confirmed coordinates or an explicit manual selection; never silently substitute the default city for GPS.
- Keep generated welcome artwork as a CDN asset pointer in `src/assets` rather than committing media bytes.
- Place core app screens at public top-level routes; add an `_authenticated` layout only together with a private child at a named path (an empty one collides with `/`). Optional account UI must read its own session.
- Keep auth change subscription in the root; sign-out cancels and clears queries before ending the session to avoid stale private state.
- Hospital aliases resolve to the verified OpenStreetMap hospital location; never hard-code weather readings for demonstrations.

- Resolve forecast hours by exact destination-local date/hour, never silently substitute current or first-day readings.
- Keep prepared safety advice deterministic and explicitly disclosed; share the latest fetched conditions through the query cache, not persisted weather.
