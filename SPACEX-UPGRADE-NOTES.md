# SPACEX website upgrade notes

This project has been rebranded from Danmalan to SPACEX in the visible interface and homepage direction.

## Included in this upgrade
- Cinematic hero using the supplied rocket booster landing image (`public/images/spacex-rocket-landing.webp`).
- SPACEX wordmark styling guided by the supplied logo reference (original text treatment, not the official SpaceX logo).
- Black, charcoal, white and metallic-silver visual theme.
- Updated navigation labels for vehicles, electric vehicles, motorcycles and trucks.
- Homepage mobility category entry points.
- Updated basic site metadata, package name and customer-facing brand references.
- Existing Supabase, API routes, admin, enquiries, viewing and vehicle data architecture retained.

## Important items still requiring owner confirmation
1. Existing database vehicle prices are stored as Nigerian-naira amounts (the seed data includes values such as 68,000,000). They have NOT been silently relabelled as USD. Supply the NGN-per-USD conversion rate you want to use, or provide the correct USD price for each vehicle, before the currency migration and every pricing surface are updated.
2. The supplied source project contains a pre-existing dealership phone number, address and contact details. Confirm the SPACEX contact details before publishing them.
3. Motorcycles and trucks can be represented by the existing flexible `body_type` field, but actual inventory records and suitable images must be added through the admin dashboard. The category landing links are design entry points; they do not fabricate inventory.
4. `spacexauto.ng` DNS and Vercel domain configuration must be completed in the relevant hosting accounts.

## Safety / brand clarity
SPACEX is treated here as an independent automotive brand. The site does not claim affiliation with SpaceX, Inc. or use its official logo asset.
