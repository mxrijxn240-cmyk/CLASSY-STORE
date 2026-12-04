/*
# Ensure the Car Art & Panels category exists

1. Data Change
- Ensures the existing `site_settings` row contains the fourth category with id `frame`.
- Adds the category only when it is missing; existing category settings and product data are preserved.
- Stores the current category name, description, label, and image path alongside the other database-backed categories.

2. Compatibility
- Keeps the existing `Frame` product category value because the products table already validates that value.
- The storefront and admin UI display the customer-facing name `Car Art & Panels` while products continue to save safely under `Frame`.

3. Security
- No tables, columns, RLS policies, authentication rules, or grants are changed.
- The existing site settings permissions continue to control who can edit category settings.
*/

UPDATE public.site_settings
SET content = jsonb_set(
  content,
  '{home,collections}',
  (
    CASE
      WHEN jsonb_typeof(content #> '{home,collections}') = 'array'
        THEN content #> '{home,collections}'
      ELSE '[]'::jsonb
    END
  ) || jsonb_build_array(
    jsonb_build_object(
      'id', 'frame',
      'title', 'Car Art & Panels',
      'label', 'Room & Office Decor',
      'subtitle', 'Clean automotive technical prints and race track wall pieces designed for modern rooms',
      'imageUrl', '/images/WhatsApp_Image_2026-11-04_at_7.03.42_PM_(1).jpeg'
    )
  ),
  true
), updated_at = now()
WHERE id = 'main'
  AND NOT EXISTS (
    SELECT 1
    FROM jsonb_array_elements(
      CASE
        WHEN jsonb_typeof(content #> '{home,collections}') = 'array'
          THEN content #> '{home,collections}'
        ELSE '[]'::jsonb
      END
    ) AS collection
    WHERE collection->>'id' = 'frame'
  );
