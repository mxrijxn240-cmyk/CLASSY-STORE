# Project memory

## Product intent & audience

- E-commerce storefront for diecast metal model cars (and wall-frame style product photos), prices in rupees — India-facing customers.
- Existing system includes: database, admin dashboard, authentication, checkout — all treated as fixed and out of scope for storefront UI work.
- Customer-facing storefront is a newer single-file section of the app; admin flows live at a separate existing route.

## Brand personality & voice

- Calm, earthy, botanical aesthetic; explicitly avoiding bright gradients, black-and-gold styling, and heavy animation.

## Visual design & UX direction

- Palette: sage `#545748` and forest charcoal `#2F3A32` backgrounds, ivory text, terracotta `#DB9F75` for prices/accents, thin walnut `#3E2411` borders. Navy blue was the previous card color and has been replaced.
- Product photos: uniform 4:5 aspect ratio, `object-fit: cover`, centered (cars not cropped at edges), consistent rounded corners, one photo per product (no duplicates). Wall-frame photos follow the same ratio/framing.
- Product cards: equal heights, clean grid — 4 per row desktop, 3 tablet, 2 on mobile (360–430px). Even spacing, no empty gap in the last row.
- Card content: photo, small uppercase category label (e.g. "METAL MODEL CAR - 1:64"), product name, rupee price, two buttons — "View Product" (outline) and "Add to Cart" (solid terracotta with dark text).
- No arrow icons on cards; minimal/no card animation; cards tappable and touch-friendly on mobile.

## Decisions, constraints & rationale

- Scope is strictly customer-facing UI: database, admin dashboard, auth, checkout, and product data must not change.
- Admin link removed from customer navigation and footer; still accessible via a conditional link shown only to logged-in admin users (null-safe check implemented).
- One null-safety fix was needed in the admin-link logic; type-check and production build pass.

## Open questions & assumptions

- Assumed "View Product" navigates to an existing product detail route; detail page styling hasn't been aligned with the new card palette yet.
- Mobile breakpoints chosen for 360–430px devices; behavior below/above that range is untested.
- Exact behavior when a customer without admin rights navigates directly to the admin route is assumed to be handled by existing auth.