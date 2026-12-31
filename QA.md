# Утенок coffee QA report

## Scope and result

The production build passed for the demo catalogue. Angular prerendered Russian, Kazakh and English at /, /kk/ and /en/. The 30 unit tests passed, including the four checks also run by check:i18n. The Playwright suite passed in headless Firefox 155 on Linux. Chrome and Chromium could not launch in this environment. WebKit was missing. No physical devices or Safari sessions were available.

| Check | Evidence |
| --- | --- |
| Responsive layout | All three languages at 320, 375, 390, 430, 768, 1024, 1440 and 1920 CSS pixels. No header collisions or horizontal overflow detected in the tested elements with a 1px rounding tolerance. Screenshots reviewed at all eight widths in Russian and at 320px in Kazakh and English. |
| Navigation and input | Section fragments, desktop language links, compact language selector, English reload, mobile menu, touch taps, empty category, coffee filtering, keyboard product opening, Escape, focus return and gallery arrow keys passed. Gallery swipe used synthetic touch events. |
| Basket | A 400 ml cappuccino with oat milk, vanilla and an extra shot cost 4 600 ₸ for two in the demo and 6 900 ₸ for three. Reload restored the selections and product note. Editing, clearing with confirmation and merging two quick adds passed. Unit tests include corrupted storage, unavailable products, differing configurations and repricing. |
| Pickup and drafts | Checked specific-time validation, earliest pickup, edited item and order notes, name, price exclusion, copy fallback and absence of a live WhatsApp link. Message and scheduling unit tests include all locales and exceptional hours. No external message sent. |
| Accessibility | Zero automated violations in ten axe scans covering the three desktop locales, mobile home, two product layouts, basket, pickup, review and viewer. Rules used WCAG A and AA tags through 2.2. Manual assistive technology checks remain open. |
| SEO | Checked prerendered titles, descriptions, language, canonical paths, alternates, Open Graph, icons, heading, image alt attributes, structured business data, robots and sitemap. Demo remains noindex,nofollow with no public origin configured. |
| External links | Directions, reviews and Instagram URLs match configuration. External requests could not verify the destinations. |

## Fixes

- Corrected dialog click handling that cancelled radio changes. Kept the close control on the mobile sheet and separated the product action bar from scrolling options to prevent obscured controls.
- Matched accessible language and basket names to their visible text, enlarged radio targets, adjusted form font sizes for iOS and improved focus recovery after editing.
- Aligned product price rows across wrapped translations and constrained basket thumbnails.
- Added responsive AVIF and WebP candidates for hero, menu and gallery. Kept high priority on the prerendered hero and lazy loading on subsequent photos. Added the extended Cyrillic preload for Kazakh. Existing self-hosted variable fonts use swap.
- Deferred the basket panel until requested or an item exists. No runtime dependencies added. Playwright and axe-core are development-only.

## Measurements

| Asset | Before | After |
| --- | ---: | ---: |
| Initial JavaScript, raw | 357,056 B | 345,798 B |
| Global CSS, raw | 19,900 B | 20,693 B |
| Hero, 390px at DPR 1 | 177,888 B | 15,461 B |
| Hero, 1440px at DPR 1 | 177,888 B | 36,100 B |

The additional basket chunk is 20,547 B raw. The Angular initial transfer estimate was 98.80 kB including CSS, slightly above the original 98.62 kB. The main byte saving comes from photography. High-density devices may select larger candidates.

Firefox loaded production files through Playwright route interception with normal motion, a 900px viewport height and DPR 1. Each run used a fresh context. There was no real network, mobile CPU simulation or hosting layer. The LCP element was the hero image.

| Width | LCP samples in ms, first pass | LCP samples in ms, repeat | Median across six |
| --- | --- | --- | --- |
| 390 | 345, 103, 109 | 304, 85, 82 | 106 ms |
| 1440 | 89, 71, 84 | 86, 88, 82 | 85 ms |

One 390px run recorded a 464 ms interaction event during concurrent testing. Other first-pass maxima were 40–56 ms. All six repeat runs recorded maxima of 40–56 ms. The script samples Event Timing during product and drawer interactions. These values do not establish field INP. Firefox did not expose layout-shift entries, so CLS is unknown. Lighthouse was unavailable. All four 95+ score targets and deployed Core Web Vitals remain unverified.

## Reproduce

Run from the repository root on Node 26 with browser downloads available.

```sh
npm ci
npx playwright install firefox chromium webkit
npm run test:unit
npm run check:i18n
npm run build
npm run test:e2e
npm run test:perf
```

Select one engine with `npm run test:e2e -- firefox`. Use `npm run test:e2e -- chrome` for installed Google Chrome. Missing engines fail explicitly. Screenshots are saved in test-results/. The browser tests intercept requests to serve the local build and block external traffic.

## Before launch

1. Run Lighthouse mobile and desktop on the deployed HTTPS origin. Check compression, caching, redirects, image candidate selection at DPR 2 and 3, and the slow interaction on a mid-range phone. Measure CLS and INP with real traffic when available.
2. Verify Chrome, Android and physical iPhone Safari. Check short landscape viewports, native selects, safe areas, keyboard obstruction, swipe, zoom, modal scrolling and return focus. Repeat with VoiceOver or NVDA.
3. Open the configured 2GIS listing, review tab and Instagram profile on phones. Confirm the business identity. With owner approval, test the native WhatsApp draft and clipboard on a controlled recipient. Keep staff pricing and confirmation by reply.
4. Follow LAUNCH.md for the approved catalogue, imagery, pickup hours, phone, domain, sitemap and indexing. Keep demo deployments excluded from indexing.
