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
- Product photos: uniform 4:5 aspect ratio, `object-fit: cover`, centered, consistent rounded corners. Wall-frame photos follow same ratio/framing. Multi-image galleries now exist alongside the single cover photo.
- Product cards: equal heights, 4 per row desktop, 3 tablet, 2 on mobile (360–430px); no gap in last row.
- Card content: photo, small uppercase category label (e.g. "METAL MODEL CAR - 1:64"), name, rupee price, "View Product" (outline) + "Add to Cart" (solid terracotta, dark text). No arrow icons, minimal/no animation, touch-friendly.
- Product page gallery: swipeable large image on touch with a small "1 / 3" style counter; thumbnail strip below for direct selection. Admin gallery uses small thumbnails with per-image remove and a "Cover" badge on the first.
- Home "Wall Display Frames" spotlight CTA is "Explore Collection", styled like the hero/hero-adjacent terracotta button, linking to the Categories page (both mobile and desktop). "Explore Wall Frames" removed.
- Mobile (360–430px) conventions now established: no horizontal scroll (content clipped, images constrained to column width), body text 15px, form/search inputs 16px (prevents iOS zoom), primary interactive elements (shop buttons, card buttons, filter tabs, quantity steppers, menu items, header icons) ≥48px tall; search box and cart rows compacted to avoid 360px overflow.
- Access denied state on `/admin`: explicit friendly message rendered for non-admins instead of a blank page.

## Decisions, constraints & rationale

- Scope is strictly customer-facing UI: database, auth, checkout, product data, and Products page design must not change. Desktop layout and admin/checkout untouched by mobile work.
- Multi-image support added with no schema change: products already store a `gallery_urls` array; images reuse the existing product image storage (same JPG/PNG/WebP, 5 MB rules). Admin editor has multi-select "Add photos", per-image remove; first image is the cover shown in shop/listings.
- Mobile optimization implemented as a single dedicated mobile block appended at the end of the stylesheet (section-scoped, not a rewrite of existing rules).
- Home spotlight CTA intentionally points to Categories on both mobile and desktop, matching the top button's behavior — section-specific wall-frames navigation removed by user request.
- Admin link hidden from all customers in nav and footer; visible only to logged-in admins via a null-safe conditional. Footer "Admin" link follows the same rule.
- Prior regression (fixed): admin-link visibility check ran only once on mount; fixed by mirroring the existing session/auth state listener so nav and footer links update reactively on sign-in/out.
- Route blocking was never added — `/admin` remains accessible to admins; gating is link-visibility + in-page denial message only.
- Type-check and production build pass after changes.

## Open questions & assumptions

- "View Product" assumed to navigate to an existing product detail route; detail page styling not yet aligned with the new card palette.
- Mobile optimization verified at 360–430px only; other breakpoints untested (but desktop explicitly untouched). Gallery swipe untested on non-touch desktop (no arrows — assumed counter + thumbnails suffice).
- Direct `/admin` navigation by non-admins shows an "Access denied" message; deeper authorization is assumed handled by the existing `admins.user_id` check and auth layer.
- Whether product cards/listings should ever show a second image on hover — not requested, not done.