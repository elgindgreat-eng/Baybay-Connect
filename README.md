# BAYBAY GO

**City Government of Baybay**  
**Our City. Our Home. Our Future.**

A premium 3D smart-city digital government web app and PWA for **Baybay City, Leyte, Philippines**. It brings city e-services, community reporting, transport, tourism, emergency information, governance, and staff dashboards into one mobile-first gateway.

> **Demonstration build.** The app uses clearly labeled sample data and stores demo records in the browser. It is **not** an official service of the City Government of Baybay. In a real emergency, call 911. City-specific hotline entries are non-dialable demo placeholders.

---

## 1. Quick start

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # type-check + production bundle in dist/
npm run preview   # preview the production build
npm run lint      # oxlint
```

No environment variables are required for the demo. Copy `.env.example` to `.env` only when connecting a Supabase project or a custom tile provider.

---

## 2. Accounts and data

All sample accounts and sample records were removed. The app starts with one account and empty records.

| Role | Email | Password | Scope |
| --- | --- | --- | --- |
| System Admin | `admin@baybaycity.gov.ph` | `Baybayadmin2026` | Full city dashboard, communications, users, exports |

The demo verification code is **`123456`**. New residents can register from the Sign In page.

Signed out, anyone can browse public information, services, maps, reports, and public tracking timelines. Personal application details stay hidden unless the applicant or authorized staff signs in. Use **Reset data** in the sidebar footer (or mobile menu) to clear local records and restore the default account.

---

## 3. What is included

- **Dashboard** — exact welcome message “Maayong Adlaw, Baybaynon!”, live weather for Baybay via Open-Meteo with a labeled sample fallback, alerts, announcements, quick services, transport, events, reports, and a prominent emergency CTA.
- **14 e-services** — service catalog, detail pages, 3-step online request flow (details, appointment, documents, review), tracking, and saved services.
- **Report to Baybay** — issue categories, photo/video upload, GPS or map pin, address and barangay, unique `RPT-…` reference, timeline tracking, upvotes, and a public city map.
- **Public transportation** — jeepney, tricycle, bus, and van routes; terminals; route maps; fares; travel times; search; advisories.
- **Discover Baybay** — 10 destinations across beaches, nature, heritage, food, culture, and local finds; interactive map; destination pages; events.
- **Emergency & public safety** — 911 CTA, demo alerts, evacuation centers with map, hotlines, preparedness guides, FAQs, and a clearly labeled demo emergency-report modal.
- **Governance & transparency** — announcements, executive actions, notices, bids, budgets, projects, city council updates, consultations, downloadable documents, and search.
- **Account & roles** — local registration, login/logout, email + mobile demo verification, forgot password, profile, notification preferences, saved services, application/report history, browser notifications.
- **Admin dashboard** — KPIs, charts, priority queue, department performance, interactive map, report/application review, announcements, alerts, transport advisories, user management, CSV export, and role/department-scoped views.
- **Experience** — 3D glassmorphism UI, React Three Fiber smart-city hero, animated splash, page transitions, dark/light mode, mobile bottom navigation, install prompt, PWA manifest/service worker, responsive layouts, and reduced-motion support.
- **Backend architecture** — production PostgreSQL/Supabase schema, RLS policies, secure staff RPCs, private storage policies, and a typed client adapter.

---

## 4. Architecture

### Frontend

React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · Framer Motion · React Three Fiber / Three.js · MapLibre GL · lucide-react · React Router · `@supabase/supabase-js`.

Routes are lazy-loaded so the initial bundle stays small. The Three.js scene and MapLibre map load in separate chunks; the home alert map waits until it nears the viewport.

```text
src/
  App.tsx                  Routes, splash screen, 404
  main.tsx                 React root, production service-worker registration
  context/AppContext.tsx   Local demo state, auth, role scoping, notifications
  data/                    Typed sample data (departments, services, reports, etc.)
  lib/utils.ts             Formatting, refs, uploads, CSV/download helpers
  lib/supabase.ts          Production Supabase adapter (typed API layer)
  components/              Layout, UI kit, CityMap, SmartCityScene
  pages/                   All route pages
public/
  manifest.json, sw.js     PWA metadata and offline shell
  icons, images/           Generated local icons and demo imagery
supabase/
  schema.sql               Tables, RLS, RPCs, storage policies, realtime
```

### Demo state (active by default)

The demo is local-first. `AppContext` keeps state in `localStorage` under `bc_v1_*` keys (`users`, `session`, `theme`, `applications`, `reports`, `announcements`, `alerts`, `notifications`, `voted`, `advisories`). Uploaded files are read as data URLs in the browser; demo files are not sent anywhere. Role scoping is enforced in the demo context for staff updates.

### Production backend (schema + adapter)

`supabase/schema.sql` is a complete Supabase/PostgreSQL schema. `src/lib/supabase.ts` is the typed adapter that maps it to the app’s data types. **The demo UI does not call Supabase live yet** because no project credentials are configured; the adapter is ready for integration.

To deploy the backend:

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor (or add it as a migration with the Supabase CLI).
3. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (public anon key only; never a service-role key in a `VITE_*` variable).
4. Create staff users through Supabase Auth, then grant roles with:
   ```sql
   select public.admin_update_user('<auth-user-uuid>', 'system_admin', 'mayor', true);
   ```
5. Replace the local mutations in `AppContext` (login, applications, reports, staff updates, notifications, saved services) with the matching `baybayApi` calls. Route guards and UI can stay the same.

#### Database summary

| Area | Tables |
| --- | --- |
| Identity & access | `profiles`, `departments`, `saved_services` |
| Services | `services`, `applications` |
| Community reports | `reports`, `report_upvotes`, `public_report_tracking` view |
| Emergency | `emergency_alerts`, `evacuation_centers`, `hotlines` |
| Communications | `announcements`, `transport_advisories`, `notifications` |
| Public content | `government_documents`, `projects`, `destinations`, `transport_routes`, `terminals`, `city_events` |

Security model:

- **RLS everywhere.** Residents read/update only their own profile, applications, reports, saved services, and notifications. Staff reads are scoped to their department; system admins manage citywide content.
- **Server-controlled workflow.** New applications and reports are prepared by `BEFORE INSERT` triggers that generate the reference number, snapshot service/profile data, assign the routing department, force `Submitted` status, and create the first timeline entry. Staff workflow changes happen only through `update_application_status()` and `update_report_status()` RPCs, which check role/department scope, append the timeline, and write a notification.
- **Sensitive columns locked.** Clients can update only safe profile columns. Role, department, and active-status changes use `admin_update_user()` by a system admin.
- **Private data stays private.** Public tracking uses `get_public_tracking()` (timeline and status only). The public report map reads `public_report_tracking`, which excludes reporter name, contact, account ID, and media. Application private details are never publicly readable.
- **Private storage.** Buckets `application-documents` (5 MB limit) and `report-media` (8 MB limit) are private. Files must live under `<auth.uid()>/…`; staff can review files through RLS.
- **Realtime.** `notifications`, `reports`, `applications`, `emergency_alerts`, `announcements`, and `transport_advisories` are added to the `supabase_realtime` publication.

The schema seeds the nine departments. The 14 service definitions and public content collections are in `src/data/*` for the demo; copy them into the matching tables (or a seed script) for production.

### Maps, weather, notifications

- **Maps:** MapLibre GL with keyless OpenStreetMap raster tiles and attribution. Dark mode applies a canvas filter. For production traffic, use a commercial or self-hosted tile service via `VITE_MAP_TILE_URL` and `VITE_MAP_ATTRIBUTION` (OpenStreetMap’s public tile servers have a usage policy and are not meant for heavy production load). Do not put a tile API key in the committed bundle if your provider offers a domain-restricted browser key.
- **Weather:** live Open-Meteo request for Baybay City coordinates; if the request fails, the UI labels the data as sample weather.
- **Notifications:** demo in-app notifications plus browser Notification API prompts (local only). True Web Push (VAPID keys, push subscriptions, a Supabase Edge Function or server worker) is not wired. The production `notifications` table, Realtime publication, and `subscribeToNotifications()` adapter are ready for an Edge Function to deliver push messages.
- **Emergency reports:** the emergency modal logs a demo record tied to the browser. In production, emergency reporting must route to official dispatch procedures; this database is not an emergency dispatch system.

---

## 5. PWA and deployment

- `public/manifest.json` and `public/sw.js` provide install metadata, an offline navigation fallback, and image/asset caching. The service worker registers only in production builds (`import.meta.env.PROD`) and requires HTTPS.
- `vercel.json` adds SPA rewrites, no-cache headers for `sw.js`, the correct manifest content type, and immutable caching for hashed assets.
- Deploy the Vite build to Vercel or any static host with SPA fallback. Set environment variables in the host dashboard, not in committed files.
- To verify PWA installability, serve the production build over HTTPS/localhost with `npm run preview` and check the browser Application panel. The preview proxy used during development blocked manifest requests, so install prompts were not verified there.

Recommended production additions: a real Supabase project, Web Push delivery, official city content review workflow, uptime monitoring, backups, and accessibility/penetration testing.

---

## 6. Privacy and the Data Privacy Act of 2012

This design follows the principles of the Philippine Data Privacy Act of 2012 (RA 10173):

- **Lawful basis and transparency:** demo vs official information is labeled; the app states that it is not an official city service.
- **Data minimization:** public tracking and the public report map exclude contact details and private application answers; the public report view omits reporter identity and media.
- **Access control:** Supabase RLS, least-privilege roles, department scoping, locked sensitive columns, and private storage buckets.
- **Storage limitation and security:** production uploads have limits; private buckets and signed URLs replace public file links. Add a documented retention schedule and encrypted backups before go-live.
- **User rights:** profile editing, saved data, reset-demo controls, and account deactivation support access, correction, and erasure requests. Add a formal privacy notice, consent capture for sensitive documents, and a designated Data Protection Officer before production use.

**Do not enter real personal, medical, or financial documents into the demo.** Demo data lives in your browser’s local storage.

---

## 7. Accessibility and performance notes

- Semantic headings, labels, focus styles, skip link, ARIA labels on icon buttons, keyboard-dismissable modals/menus, and reduced-motion CSS are included.
- Mobile-first bottom navigation with a desktop sidebar; light/dark themes with persisted preference.
- Route-level code splitting, deferred home map, lazy 3D scene boundary with CSS fallback, local WebP imagery, and system-safe font fallback.
- Charts use text/table alternatives in the markup; the 3D scene is decorative and backed by readable hero content.

## 8. Known limitations

- Demo data and authentication are local to one browser; nothing syncs across devices.
- Supabase is modeled and adapter code exists, but the demo context is not wired to it.
- Web Push, SMS, email delivery, payments, and official document e-signatures are not integrated.
- Locally generated demo images are illustrative, not photographs of the actual places.
- City-specific hotline entries are non-dialable placeholders; only national emergency numbers should be used in a real emergency.
- No automated test suite is included. Browser checks were run manually during development on the core flows.

---

## 9. Credits

- Map data © OpenStreetMap contributors.
- Weather data by Open-Meteo (CC BY 4.0).
- Fonts: Sora and Plus Jakarta Sans via Google Fonts.
- Icons: lucide-react. Imagery and app icons: generated locally for this demo.
- Built for Baybay City, Leyte — **Our City. Our Home. Our Future.**
