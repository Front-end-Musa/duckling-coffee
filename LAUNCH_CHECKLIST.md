# Утенок coffee launch checklist

## Owner sign-off and rehearsal

- [ ] Obtain written approvals for the business details, catalogue, hours, photographs, visual identity and recipient. Record the approver and revision outside the public files. Confirm three-language copy, allergens, image rights, privacy requirements and support responsibilities.
- [ ] Check every size, supplement, required selection, availability and price against the approved till list. Verify exceptions, preparation time, last pickup, closed days and local time.
- [ ] Run `npm ci`, `npm run test:unit`, `npm run check:i18n`, `npm run test:release`, `npm run build:demo`, `npm run test:e2e` and `npm run check:production`. Resolve blockers. The demo browser tests do not validate real catalogue content.
- [ ] Review the final local release on Chrome, Firefox, Android and physical iPhone Safari at narrow and wide sizes. Check keyboard, screen reader, zoom, safe areas, reduced motion, language restoration, product edits and storage failure. Repeat after deployment.
- [ ] Test a controlled draft with permission. Verify recipient, price-free options and notes, time selection, long-message copying and preserved basket. Confirm staff can acknowledge orders. Never send a test message without explicit authorisation.
- [ ] Check 2GIS directions, review tab and Instagram on phone and desktop. Resolve any redirects to an unrelated listing.
- [ ] Inspect the final public directory for sample content, incorrect contacts, private files, source maps, broken images or links and debug output. Verify approval before uploading anything.

## Domain and release

- [ ] Confirm the domain with the owner. Configure DNS and HTTPS, including certificate renewal. Redirect HTTP and alternate hosts to one HTTPS origin, preserving paths.
- [ ] Complete [owner requirements](CLIENT_REQUIREMENTS.md) and the approved profile in `src/app/menu/menu-config.production.ts`. Check the address, seating, Instagram, 2GIS and all approved images with the owner.
- [ ] Set `SITE_ORIGIN` to the complete public HTTPS origin without a path. Keep `ENABLE_INDEXING` unset for previews. Use `npm run build:demo` only for isolated previews. The demo always has an empty sitemap.
- [ ] For the public release only, set `ENABLE_INDEXING=true` in the production build environment and run `npm run build:production`. Deploy only `dist/production/browser/` at the domain root. Use the npm build command to generate the crawler files.
- [ ] Serve the individual directory indexes for `/`, `/kk/` and `/en/` with status 200. Redirect slashless variants to these paths. Return 404 for missing pages. Keep the CSR fallback and preview builds out of the index.

## Search and sharing

- [ ] Inspect page source without JavaScript. Check the title, description, language, self-canonical, reciprocal language links and visible address on each page. Confirm that only the live site uses `index,follow` and that the host sends no conflicting X-Robots-Tag.
- [ ] Verify that robots.txt allows crawling so crawlers can see the [noindex directive](https://developers.google.com/search/docs/crawling-indexing/block-indexing) on previews. Check that the live sitemap lists the three final HTTPS URLs.
- [ ] Validate the café data in the [Schema Markup Validator](https://validator.schema.org/) and [Rich Results Test](https://search.google.com/test/rich-results). Only add business details confirmed by the owner.
- [ ] Verify the domain property in [Google Search Console](https://search.google.com/search-console) using DNS. Submit sitemap.xml, inspect each URL, test the live pages and request indexing. Review the Page indexing report and selected canonicals after crawling.
- [ ] Check social.png loads publicly at 1200 × 630. Inspect each language URL in the [Sharing Debugger](https://developers.facebook.com/tools/debug/) and a private WhatsApp preview. Check the image, title, description and destination. Refresh cached previews after updates.
- [ ] Have the owner add the canonical website URL to their 2GIS listing, Google Business Profile and Instagram bio. Follow each link on mobile and check the displayed name and address.

## Post-launch and rollback

- [ ] Inspect the live response headers on all locales. Verify the production host allows indexing and Pages aliases and previews are excluded. Check the custom 404 and font loading. Keep the demo off the production host.
- [ ] Measure Lighthouse mobile and desktop on HTTPS. Aim for 95+ in all four categories, LCP below 2.5 seconds, CLS below 0.1 and field INP below 200 ms when measurable. Investigate the earlier slow interaction in [QA](QA.md).
- [ ] Record the deployed revision, release time, approvals, rollback artifact and support contact. If checkout, recipient or prices are wrong, restore the last approved release or take the affected release offline. Recheck all three pages, ordering and headers.
- [ ] Complete [handover](HANDOVER.md). Schedule the next review of hours, catalogue, access and renewals.
