# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People in and around ЖК Aviator 2 in Astana who want to discover the café, check its menu and location, and decide whether to stop in. Returning customers may prepare a pickup request.

## Product Purpose

The café website helps nearby customers understand what the café offers, browse the menu, find the location, and prepare a clear order request. Success means customers can make an informed choice and café staff can understand the request. Staff confirm whether a request can be fulfilled.

## Positioning

A neighborhood café for coffee and a place to pause.

## Operating Context

- The café is in ЖК Aviator 2, Astana, at 13 Sarytogay Street.
- The room has 16 seats.
- Customers may visit in person or prepare a pickup request. WhatsApp is a possible handoff when the café's recipient is confirmed.
- The site supports Russian, Kazakh, and English.
- Pickup scheduling uses Asia/Almaty when a verified schedule is configured.

## Capabilities and Constraints

- The site has a homepage, a dedicated menu route, localized routes, product customization, a persistent basket, pickup scheduling, and a copyable order draft.
- A WhatsApp draft does not confirm an order. Café staff confirm requests in their reply.
- The demo catalogue, prices, pickup schedule, and ordering flow are examples. The demo does not send an order.
- Live prices, products, public hours, pickup availability, contact recipients, and testimonials must come from verified, owner-approved settings. Do not present demo information as live business data.
- The existing application is Angular and prerenders six localized home and menu routes. Keep its framework, localization, and working integrations.

## Brand Commitments

- The business name is Утенок coffee.
- Keep the yellow and charcoal brand colors and the sign-derived coffee cup mark.
- Do not use duckling artwork on the website.
- Keep the voice specific, friendly, and everyday.

## Evidence on Hand

- Business settings and address: `src/app/core/business.ts`.
- Demo catalogue and sample prices: `src/app/menu/demo-menu.data.ts`; these are not verified live menu data.
- User-provided café photos: `photos/cafe-interior.png` and `photos/cafe-wall.png`.
- AI-enhanced hero derivative: `photos/cafe-interior-ai-enhanced.png`; the original remains available. The website marks the hero as AI-enhanced.
- No verified public opening hours, WhatsApp recipient, approved testimonials, or live production catalogue are currently configured. The production profile does not yet enable a gallery.

## Product Principles

- Help nearby customers find the café and understand the menu without searching through unrelated content.
- Make product choices, prices, quantities, and the outcome of each interaction clear.
- Keep ordering low-friction on phones and preserve the customer's basket while they move between the menu and order.
- Be explicit about demo content and whether a request has actually been confirmed.
- Use verified business information and preserve the customer's chosen language.

## Accessibility & Inclusion

- Support keyboard access, visible focus, screen-reader feedback, reduced motion, and touch-friendly mobile controls.
- Target WCAG 2.2 AA.
