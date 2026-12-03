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

## Linting

The `lint` script runs ESLint, then Oxlint with the strict rule set in
`tools/oxlint/strict.ts`, which `oxlint.config.ts` loads. Run it after
changing code and fix each finding in the code: do not disable a rule, add an
ignore, or add a cast to make it pass. The set is stricter than a usual React
setup: no `as` casts, `any` or `console`; named imports, not `import * as`;
return types on exports; braces on every `if`; explicit conditions
(`value !== null`, not `value`). Some rules read types, so fix type errors
first. `oxlint.config.ts` turns off the rules the starter files and
`src/components/ui/` break as shipped: add nothing to those lists. Oxlint
skips the files Lovable Cloud and Lovable Auth generate under
`src/integrations/`. Both tools skip the Lovable Emails files
(`src/routes/lovable/email/`, `src/routes/email/unsubscribe.ts`,
`src/lib/email-templates/`), companion apps (`expo/`, `mobile/`, `desktop/`),
`.lovable/` and agent tooling folders. The script reports ESLint errors only;
formatting is a warning, which `bunx eslint .` shows and `bunx eslint --fix .`
applies. Oxlint runs only after ESLint passes. When Lovable reports a `lint`
build error, that is this script failing after your last edit. The rules
belong to this project, so change one only when the user asks for a different
standard. Only Oxlint loads `tools/oxlint/`, `@cloudflare/oxlint-config`,
`@oxlint/plugins` and `oxlint-tsgolint`, so keep them even when a tool reports
them unused.

## Migrated application boundaries
- Keep content pages in TanStack routes and legacy views in `src/views`; the compatibility link layer preserves source navigation without introducing another router.
- Preserve external API paths with TanStack server handlers and keep privileged access inside `store.server.ts`; private order links require their access token and administration requires caller-scoped roles.
- Keep legacy identities server-controlled and link only an unambiguous verified email; original ownership must not be inferred from client metadata.
- Resolve store artwork from managed asset pointers through `src/config.ts`; this preserves the source filename catalog without raw media copies.
- Keep inactive source schemas without restoring missing UI; source capability preservation does not authorize new features.

## Admin dashboard and live catalog
- The database (catalog_games/packages/discounts, site_content, store_settings, promotional_banners) is the source of truth for the public catalog; `src/data/catalog.ts` only seeds it once and supplies per-game account/server fields. Why: admin edits must reach the public site.
- Admin writes go only through `/api/admin/store` and `/api/admin/media`, which call `requireAdmin`; the tables stay service-role only. Why: permissions enforced on the backend.
- Uploaded images live in the private `store-media` bucket and are served by `/api/media/$`. Why: public buckets are blocked in this workspace.

## AI product photos
- Product photos are generated once with `@lovable.dev/ai-gateway` (prompt in `src/lib/product-photo.ts`), stored in `store-media` and set as `catalog_games.image`; the original artwork keys stay in `src/data/catalog.ts`. Why: brand-safe imagery without logos or trademarked characters, reversible from the admin image picker.
