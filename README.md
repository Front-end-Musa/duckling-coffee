# Утенок coffee

Static Angular 22 storefront for a café in Astana. Russian, Kazakh and English pages are prerendered at `/`, `/kk/` and `/en/`. The matching order pages are `/menu`, `/kk/menu` and `/en/menu`. See [the redesign and QA report](QA.md). The browser builds a price-free takeaway draft. Staff quote the price and confirm the order in WhatsApp. There is no backend, payment integration, analytics service or admin dashboard.

**Delivery status** — The demo is configured. The production profile intentionally starts empty. [Owner inputs](CLIENT_REQUIREMENTS.md) and [launch checks](LAUNCH_CHECKLIST.md) are required before release.

## Install and develop

Use Node 26 and npm with the committed lockfile. Run commands from the repository root.

```sh
npm ci
npm start
```

Open the local URL printed by Angular. Development uses the demo profile. Use fictional data. Language and basket selections persist in local storage, item notes stay in session storage, and the pickup name and order comment stay in memory. No draft is sent by the demo. Copying places it on the device clipboard. External links open third-party services.

## Build and verify

| Command | Result |
| --- | --- |
| `npm run build` or `npm run build:demo` | Optimised demo in `dist/utenok/browser`. Preview and copy only. HTML and Cloudflare headers prohibit indexing, even if indexing was requested. |
| `npm run check:production` | Reports release blockers, compiles the production code with indexing disabled, checks the output and discards it. Success here means the technical checks passed. Review any reported blockers. |
| `npm run build:production` | Validates approved inputs and release settings. Only a successful build creates `dist/production/browser`. Missing inputs cause a nonzero exit and no release folder. |
| `npm run test:unit` | Product configuration, basket, scheduling, messages and localisation. |
| `npm run check:i18n` | Localisation subset including demo text. |
| `npm run test:release` | Guard tests for incomplete approvals, invalid hours, product data and photo paths. |

For browser tests build the demo first. Install the browsers locally with `npx playwright install firefox chromium webkit`. Run `npm run test:e2e` or select one with `npm run test:e2e -- firefox`. Run `npm run test:perf` for local Firefox timing samples. See [QA](QA.md) for test limitations. Never use the demo suite to place a live order.

## Configure a release

1. Check shared details in `src/app/core/business.ts`. Review fixed brand references in the manifest, icons, 404 page, share image and translated SEO descriptions. If a verified destination changes, update its validation and browser assertions too.
2. Enter approved public data in `src/app/menu/menu-config.production.ts`. Angular replaces `menu-config.ts` for production. Keep the production module directly importable by Node with type-only imports. Use the types in `src/app/core/profile.ts`, `menu.models.ts` and `src/app/preorder/schedule.ts`. Keep notices null and demo flags false. Leave the optional phone empty unless confirmed.
3. Supply names, descriptions, category names, size labels, options, ingredients, allergens, hours and image descriptions in ru, kk and en. Use stable unique IDs and slugs, integer tenge and a separate price for each size. Configure selectable milk, syrup and shots in customization. Verify pricing with the owner. Never derive live prices or allergen statements from sample entries.
4. Set pickupSchedule.weekly to seven entries starting Sunday. Use a 24-hour pair per open day or null when closed. Use YYYY-MM-DD keys for exceptions. Set preparationMinutes and intervalMinutes. Public openingHours is translated text and must agree with the schedule. Times use Asia/Almaty.
5. Put approved, optimised WebP or AVIF files in a project-root `photos/` directory. Use paths such as `photos/filename.webp` with ASCII letters, digits, underscores or hyphens. The build copies only referenced files. The first gallery image is the hero. Use square crops for products. The live profile uses original optimised files. The responsive variants under public are demo-only. Keep private originals and approval records outside the site.
6. Record approvals and set the corresponding flags. Confirm the WhatsApp recipient using international digits without a plus sign. Set SITE_ORIGIN in the build environment to the owner's canonical HTTPS origin without a path, query or fragment. Set ENABLE_INDEXING to the literal string `true` only for an authorised release. The wrapper reads environment variables directly. No API token is required.
7. Run the tests, `npm run check:production` and `npm run build:production`. Inspect the release locally before any upload. Use the npm wrappers for delivery. Bare Angular CLI builds skip the release checks, photo copying, headers and crawler files.

## Cloudflare Pages

Prepared for [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) from a local build. **Uploading publishes files. Obtain explicit approval first.** Keep demos local unless separate preview hosting is authorised. Noindex does not restrict access.

- Use the café's account. Choose Direct Upload for a manual release. If the team prefers Git deployments, decide before creating the project and configure the production command and output directory from the table above. Keep preview deployments disabled or isolated from live settings.
- Upload only the contents of the verified browser directory, including `_headers` and top-level `404.html`. Never upload the project root, all of dist, temporary build folders or the demo as the live site. No server functions or SPA rewrite are required.
- The build generates [Pages headers](https://developers.cloudflare.com/pages/configuration/headers/) including security headers and noindex on Pages hostnames. Keep [directory indexes and missing-page handling](https://developers.cloudflare.com/pages/configuration/serving-pages/) intact.
- After approval, bind the owner's domain, validate HTTPS and redirect aliases to the canonical origin. Verify real responses against the [launch checklist](LAUNCH_CHECKLIST.md). Retain the previous approved artifact for rollback.

## Delivery documents

[Owner setup](CLIENT_SETUP.md) · [Requirements](CLIENT_REQUIREMENTS.md) · [Handover](HANDOVER.md) · [Russian sales demo](DEMO_SCRIPT.md) · [Engineering conventions](AGENTS.md)
