# Project memory

## Product intent & audience

- E-commerce storefront for diecast metal model cars (and wall-frame style product photos), prices in rupees — India-facing customers.
- Database, admin dashboard, authentication, checkout are fixed and out of scope for storefront UI work.
- Customer-facing storefront is a newer single-file section; admin flows live at a separate existing `/admin` route (`AdminPage`).
- Admin authorization is based on a per-user `admins.user_id` record (not a role flag on the user).

## Brand personality & voice

- Calm, earthy, botanical aesthetic; explicitly avoiding bright gradients, black-and-gold styling, and heavy animation.

## Visual design & UX direction

- Palette: sage `#545748` and forest charcoal `#2F3A32` backgrounds, ivory text, terracotta `#DB9F75` for prices/accents, thin walnut `#3E2411` borders. Navy blue was the previous card color, replaced.
- Product photos: uniform 4:5 aspect ratio, `object-fit: cover`, centered, consistent rounded corners, one photo per product. Wall-frame photos follow same ratio/framing.
- Product cards: equal heights, 4 per row desktop, 3 tablet, 2 on mobile (360–430px); no gap in last row.
- Card content: photo, small uppercase category label (e.g. "METAL MODEL CAR - 1:64"), name, rupee price, "View Product" (outline) + "Add to Cart" (solid terracotta, dark text). No arrow icons, minimal/no animation, touch-friendly.
- Access denied state on `/admin`: explicit friendly message rendered for non-admins instead of a blank page.

## Decisions, constraints & rationale

- Scope is strictly customer-facing UI: database, auth, checkout, product data, and Products page design must not change.
- Admin link hidden from all customers in nav and footer; visible only to logged-in admins via a null-safe conditional.
- Footer now contains an "Admin" link next to the Support link, opening `/admin`. It follows the same admin-visibility rule (hidden from customers, shown to logged-in admins).
- Prior regression (fixed): the admin-link visibility check ran only once on mount, so it could go stale after sign-in/out; fixed by mirroring the existing session/auth state listener so the link updates reactively — this listener now also covers the footer link.
- Route blocking was never added — `/admin` remains accessible to admins; gating is link-visibility + in-page denial message only.
- Type-check and production build pass after changes.

## Open questions & assumptions

- "View Product" assumed to navigate to an existing product detail route; detail page styling not yet aligned with the new card palette.
- Mobile behavior tested only for 360–430px; other breakpoints untested.
- Direct `/admin` navigation by non-admins shows an "Access denied" message; deeper authorization is assumed handled by the existing `admins.user_id` check and auth layer.