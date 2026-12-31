# Утенок coffee

## Development

- Use Node 26 and npm. Run `npm ci`, then `npm start` for local development.
- Run `npm run build` for a local demo. Use `npm run check:production` to check compilation separately from approval. Only `npm run build:production` creates the verified live folder at `dist/production/browser`. Never publish without explicit authorisation. Check that index.html includes product names and that the CLI reports three prerendered routes.
- Check keyboard navigation, narrow screens, all three languages, filters, dialogs, empty basket, quantity changes and WhatsApp draft before launch. Never submit a test order to a real recipient.

## Architecture

- Keep standalone Angular components strict, OnPush and feature scoped. Use signals for state and computed values for derived data. Avoid browser globals during prerender.
- src/app/app.ts owns navigation, footer and root routing. Use fragments for sections. Home owns hero, gallery and local business sections. Menu owns filtering and product details. Basket owns order state, totals and draft creation. Shared holds reusable presentation primitives.
- Keep shared business settings in core/business.ts, live profile and catalogue in menu/menu-config.production.ts and demo products in menu/demo-menu.data.ts. Use stable IDs and integer tenge prices. Add translations in src/app/i18n/{ru,kk,en}.ts with matching keys and placeholders. Use kk for Kazakh and KZ for its visible switch label. Run npm run check:i18n after translation changes. The basket stores versioned selection IDs and counts in localStorage. Keep free-text notes in sessionStorage only. Reprice from MenuRepository on restore and omit prices from copied and WhatsApp drafts. Run `npm run test:unit` for basket and configuration coverage.
- Use native dialogs with explicit close controls, descriptive labels and visible keyboard focus. Keep the charcoal background, yellow actions, duck mark, rounded photography and generous spacing. Change theme variables in src/styles.css. Store shared graphics and demo assets in public. Keep approved live photographs in the top-level photos directory.
- The offline build uses CSS and inline SVG. When registry access is available, verify Angular's stable release and integrate Tailwind and Lucide Angular through the stylesheet and shared icon boundary.

## Launch checklist

The source prototype was unavailable. Replace generated images and duck artwork with approved originals. Confirm the menu, prices, translations, address, hours, 2GIS destination and brand copy. Update metadata in src/index.html and the hero wordmark when adapting the site. Set profile.whatsapp to the verified international number using digits only after checking all products. Until configured, the basket offers a copyable draft. WhatsApp opens a draft and cannot confirm fulfillment.

## Takeaway preorders

Angular selects the profile by file replacement. Keep demo and production flags separate. Use src/app/menu/menu-config.production.ts for the verified catalogue and owner-approved settings. See README.md for build settings.

- Set profile.whatsapp to international digits only. Set whatsappConfirmed to true after the owner confirms that exact number.
- Set pickupSchedule with weekly hours (Sunday through Saturday), exceptions keyed by YYYY-MM-DD, preparationMinutes and intervalMinutes. Each day takes an opening and closing HH:mm pair or null for closed. Date overrides take priority. Use 24:00 for end of day.
- The scheduler uses Asia/Almaty and offers seven calendar days. Preparation starts at opening or the current time, whichever comes later. The closing time is excluded.
- Keep customer names and order notes in memory. The WhatsApp draft omits prices. For encoded links above 2,000 characters, copy the full draft and paste it into the chat. Opening WhatsApp preserves the basket. Café staff confirm the order in their reply.

## Café content

Use src/app/core/business.ts for the address, social links and seats. Configure live contacts, hours and gallery in the production profile. Set openingHours only to confirmed public hours in ru, kk and en. Set phoneConfirmed and whatsappConfirmed separately. Directions link directly to the configured 2GIS listing.

Use photos/ for approved web files and supply translated alt text directly on gallery entries in display order. Only approved photos appear when USE_DEMO_MENU is false. Store approved testimonials in their original language with author and locale. Keep rating null unless an approved, current value with a validUntil ISO timestamp can be maintained.

## Browser QA

Build first, then run `npm run test:e2e -- firefox` for the demo flow. Run `npm run test:e2e` for all Playwright engines and `npm run test:perf` for local Firefox timing samples. See QA.md for setup, scope and browser limitations. The browser suite intentionally depends on the demo catalogue.

After replacing an existing demo source, regenerate its variants with `bash scripts/images.sh` using ImageMagick with AVIF and WebP support. Keep widths in src/app/menu/menu-config.ts in sync with the generated files. New filenames use the original source until configured.
