# Утенок coffee design and QA report

[Before and after screenshots](docs/ux/README.md) · [Design system and photography brief](DESIGN.md)

## Baseline

I exercised a local optimised build of the original checkout. The public Vercel URL could not be retrieved through the web tool. These are observations from browser testing and heuristic inspection. No customers were interviewed. External destinations were checked as links only.

| Observation and cause | Change | Usability principle |
| --- | --- | --- |
| The card opened drink options. Its plus button called a separate function that supplied the first size. After choosing a 400 ml oat cappuccino for 1,800 ₸, pressing plus added a separate 300 ml drink at 1,200 ₸. | Image, name and Choose open the same sheet for configurable items. Variable prices have a starting-price label. | Consistency, error prevention |
| A short-lived check mark replaced the plus icon. The card then lost its indication that the item had been added. | A simple add turns into a stepper for the unmodified line. An announcement, count and total reflect changes. The mobile bar includes the newly added name. | Visibility of status, recognition |
| Eight filters appeared for four products because all category definitions were rendered. Tea, lemonades, shakes and desserts led to an empty state. | Only groups with an available item appear. Four controls remain, including All. A single group needs no filters. | Efficiency, error prevention |
| The full catalogue interrupted discovery. Five navigation links included a gallery repeating the hero and a reviews section with no reviews. | Three links, one static hero, two supporting images, three featured items and a contact section. The review link remains available without testimonials. | Minimalism, real-world language |
| The menu lived at a fragment. Filtering existed only in a component signal and the language service built home URLs. | Six prerendered pages, locale-aware menu URLs, legacy menu redirects and per-history-entry category state. Native dialog close returns to the underlying page. | Control and freedom, efficiency |
| Quantity controls were 40 px and the original mobile cards used a small plus-only action. | At least 44 px stepper buttons and labelled actions beside the photo. Native radios include tappable labels, selection colour and a live price. | Recognition, accessible help |
| Configurator editing, basket persistence, pickup validation and copy fallback already worked in the original Firefox run. | Retained repricing, editable lines, clear confirmation, scheduled pickup, copy fallback and price-free previews. Demo notices identify the limits at the decision point. | Recovery, help |

The original Chromium suite timed out opening a product in a combined flow. This did not establish a universal two-tap bug. I found no evidence of nested buttons or a global invisible overlay. The dedicated mobile test caught a separate regression in the redesign. A backdrop assignment returned false to Angular on pointer down and blocked WebKit clicks. A void handler now records the target and lets native activation proceed.

## Verification

The demo output has home and menu pages for ru, kk and en. The Russian home HTML includes cappuccino, iced latte and croissant. The menu also contains Americano. The earlier three-route count covered only the homepages.

- 32 unit tests passed. The five localisation checks also passed separately. Four release guard tests passed.
- Playwright used a local request handler with external traffic blocked. Chromium 153, WebKit 26.6 and Firefox 155 exercised navigation, all visible filters, localisation, keyboard focus, native dialogs, product configuration, one-tap simple additions, quantity changes, removal, reload, editing, pickup and a copyable message. Automated axe checks cover applicable WCAG A and AA rules through 2.2.
- The viewport matrix covers 320 × 568, 360 × 800, 375 × 812, 390 × 844, 393 × 852, 430 × 932, 768 × 1024, 1024 × 768, 1440 × 900 and 1920 × 1080. The homepage was checked in all languages across this matrix. Menu and sheet geometry was checked in Russian across the matrix. Locale switches were also tested on the menu.
- The additional Playwright iPhone 12 profile uses a 390 × 844 screen, a 390 × 664 content viewport and DPR 3. Chromium and WebKit checked the 1,800 ₸ oat drink, 1,000 ₸ croissant, 2,800 ₸ basket and price-free draft.
- The WebKit runtime on this Linux host needed temporary Ubuntu libraries. Its older ICU data used UTC+6 for Astana. The scheduler probes a known date after [Kazakhstan’s March 2024 change](https://www.gov.kz/org/kostanai-denisov-arshaly/press/news/details/716314?lang=en) and uses UTC+5 on stale data. Current databases continue to use Asia/Almaty. With a fixed clock of 14:52 UTC both mobile engines offered 20:15 local time on January 1, 2027.
- The production compilation and demo isolation check passed. The release build refused missing approvals and configuration. There is no verified live folder. Nothing was published or sent.

## Local performance

Optimised demo, Chromium, three runs per width at DPR 1 with local files, normal motion and no network throttling. The compressed initial bundle estimate was 99.19 kB. The observations cover the homepage, opening a featured item, changing size, adding and opening the basket.

| Width | Median homepage LCP | Maximum initial layout shift sum | Slowest observed interaction event |
| --- | --- | --- | --- |
| 390 px | 144 ms | 0.0043 | 48 ms |
| 1440 px | 112 ms | 0.0207 | 88 ms |

These short lab runs cannot predict field INP or full-session CLS. Measure real visitors and a throttled production origin when available.

## Reproduce

Use Node 26, run npm ci, and install Playwright engines and their host dependencies. WEBKIT_PATH optionally points to a compatible WebKit executable.

```sh
npm run test:unit
npm run check:i18n
npm run test:release
npm run build
npm run test:e2e
node scripts/phone.mjs
node scripts/capture.mjs
npm run test:perf -- chromium
npm run check:production
```

## Before launch

Verify the original duck artwork, hero, interior, bar and product images. Confirm translated menu data, prices, options, brand wording, seats, address, social and map destinations, opening hours, pickup rules and WhatsApp digits. Configure the approved domain and indexing only for an authorised launch. Testimonials and a current rating are optional.

Physical iOS Safari, Android, virtual keyboards, real safe areas, VoiceOver and live network performance need device checks. Automated accessibility checks cannot establish full WCAG compliance. No live WhatsApp handoff or order was attempted.
