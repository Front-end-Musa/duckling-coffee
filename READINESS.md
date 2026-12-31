# Commercial readiness · Утенок coffee

**Decision** — Ready for a private demonstration and technical handover. Public launch is blocked. No deployment, registration, purchase, account creation or business contact occurred.

| Local verification | Result |
| --- | --- |
| Application unit tests | 31 passed. The separate localisation run repeated five of those tests. |
| Release guard tests | Four passed. Covered invalid hours and dates, missing approvals, sample products, fractional prices and unsafe photo paths. |
| Demo build | Passed. Three prerendered languages, local asset and fragment checks, language metadata, noindex HTML and headers, empty sitemap and no WhatsApp destination. Indexing remained disabled when requested via the environment. |
| Demo browser flow | Passed in Playwright Firefox 155. Checked all eight widths and three languages, edits, pickup, preview, copy fallback and accessibility scans. |
| Production compiler | Passed for the unpopulated production profile. Three routes, 355.10 kB initial raw output. Scans found no known sample product identifiers, sample copy or demo images in the temporary output. The check discarded the files. |
| Commercial release | Blocked as intended with exit code 1. No deployable production folder was generated. |
| Source hygiene | No hardcoded credentials, placeholder telephone numbers or application debug logs found in the inspected sources. The build checks common credential and debug patterns. These checks cannot guarantee detection of every secret. |

## Remaining work

1. Obtain the [owner's inputs and approvals](CLIENT_REQUIREMENTS.md), including the catalogue, verified WhatsApp recipient, confirmed opening and pickup schedule, approved photography, brand assets and domain. Review the three translations with native speakers.
2. Load the approved data, verify the actual order configuration and compare the final prices with the café's till. The successful release path with owner data has yet to be tested.
3. Follow the [launch checklist](LAUNCH_CHECKLIST.md). Confirm the final external destinations on devices. Live 2GIS and Instagram pages could not be verified from this environment. The site and tests use the supplied directions and Instagram links. The reviews URL is derived from the 2GIS listing ID.
4. Obtain explicit approval before any publication, live message, purchase or account setup. Check real hosting headers, redirects, HTTPS, indexing, sitemap, social previews, Android Chrome and iPhone Safari. Lighthouse scores, field INP and CLS are still unverified. See the [earlier browser audit](QA.md) for the measurement method.

The demo uses local browser storage for convenience. Use fictional inputs, clear the basket, close the demo tab and clear any copied draft after presenting. The application has no form submission endpoint. A public host could still record access logs.
