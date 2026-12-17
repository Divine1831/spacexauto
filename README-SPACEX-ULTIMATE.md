# SPACEX AUTO — upgraded project

This project is an additive upgrade of the supplied Next.js App Router / TypeScript / Supabase application. Existing vehicle catalogue, customer authentication, admin authentication, vehicle APIs, financing, enquiries, and current pages have been retained.

## New work included

- SPACEX Estates public catalogue at `/estates`.
- Individual property pages at `/estates/[slug]`.
- Property inspection request workflow with pending status; a request is not a confirmed appointment.
- Admin property manager at `/admin/estates` (uses the existing admin session).
- SPACEX Invest project-information page at `/invest` with clear risk and verification language.
- SPACEX AI interface at `/ai` and server-side assistant endpoint at `/api/assistant`.
- New homepage department links, desktop/mobile navigation entries, and footer links.
- Additive Supabase migration for properties and property inspections.
- `.env.example` with server-only secrets separated from public configuration.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and fill in the existing Supabase URL and anon key.
3. Set `SUPABASE_SERVICE_ROLE_KEY` only in the server/hosting environment. Never expose it with a `NEXT_PUBLIC_` prefix.
4. Change `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and `CUSTOMER_SESSION_SECRET` to long random secrets before production.
5. In Supabase SQL Editor, apply `supabase/migrations/20261214_estates.sql`.
6. Deploy/restart the app after setting environment variables.
7. Sign in through `/admin`, then open **Estates Manager** or visit `/admin/estates` to create verified property listings. A listing is public only when **Publish listing** is enabled.

## SPACEX AI setup

Set `OPENAI_API_KEY` in the hosting environment. Optionally set `OPENAI_MODEL`. The key is used only by the server route. If it is absent, the UI reports that the assistant is not configured; it does not simulate a live AI response.

The assistant uses the vehicle inventory snapshot when available. It does not have a verified property-data integration and should direct property questions to the Estates catalogue/team.

## Property data and images

Do not seed fake properties. Add only listings you are authorized to publish and have verified. Property image URLs are accepted only when they use HTTPS. Use an image host allowed by `next.config.ts` or extend `remotePatterns` deliberately for the storage provider you actually use. Do not publish private property addresses or documents without permission.

## Important limitations / integrations still requiring configuration

- The supplied ZIP did not contain the separately referenced `Beyond Limits_ SpaceX Mobility.webp` hero asset, so the existing hero visual system was preserved.
- Maps, geocoding, live FX rates, email delivery, payment processing, and virtual 360 tours are not activated by this change. They require provider selection, credentials, data, and additional verification.
- SPACEX Invest is informational only. No real-money investment or securities transactions are implemented.
- Admin property CRUD and inspection requests require the Supabase service-role key on the server because the migration deliberately grants no public write/read policy for private inspection requests.
- The current app's existing authentication implementation and original admin login configuration were preserved. Change default credentials and session secrets before production.

## Commands

- `npm run dev` — local development
- `npm run typecheck` — TypeScript check
- `npm run lint` — ESLint
- `npm run build` — production build

Apply and test the SQL migration in a non-production environment before production deployment. Back up the existing Supabase database before schema changes.
