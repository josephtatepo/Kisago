# Residelly

## Overview

Residelly is positioned as the home base for African diaspora families managing estates back home (Cameroon, Congo, Haiti, and beyond). The public site (landing + `/features`) communicates this positioning and lists the upcoming family-workspace features (deed vault, family land map, shared to-dos with AI advice, verified notary directory, family tree, mobile PWA, etc.) as "Coming soon".

The only end-to-end product surface live today is the **Curated Investments** marketplace — a vetted off-market property listings flow (browse, view detail with embedded Google Map, list a property with auto-geocoding, send an inquiry). The family-workspace features are marketing-only placeholders for now; no auth, family groups, or workspace data exist yet.

The application is a full-stack TypeScript project with a React frontend and Express backend, backed by a PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend

- **Framework**: React 18 with TypeScript, using Vite as the build tool and dev server
- **Routing**: Wouter (lightweight client-side router). Public pages: Home (`/`), Features (`/features`, lists what's available now and what's coming soon), Curated Investments listing (`/properties` — URL kept for SEO; navbar label is "Curated Investments"), Property Detail (`/property/:id`), Create Property (`/properties/new`)
- **State Management**: TanStack React Query for server state (data fetching, caching, mutations)
- **UI Components**: shadcn/ui component library (new-york style) built on Radix UI primitives with Tailwind CSS v4
- **Styling**: Tailwind CSS with CSS variables for theming, custom fonts (Plus Jakarta Sans, Inter) loaded from Google Fonts
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend

- **Framework**: Express.js running on Node.js with TypeScript (compiled via tsx)
- **API Structure**: RESTful JSON API under `/api/` prefix with these endpoints:
  - `GET /api/config` — returns runtime client config (e.g. Google Maps API key)
  - `GET /api/properties` — list properties with optional `country` and `search` query filters
  - `GET /api/properties/latest` — get 6 most recent properties
  - `GET /api/properties/:id` — get single property by ID
  - `GET /api/properties/:id/similar` — get similar properties (same country)
  - `POST /api/properties` — create a new property listing (validated with Zod)
  - `POST /api/inquiries` — submit a property inquiry (validated with Zod)
- **Storage Pattern**: Interface-based storage layer (`IStorage`) with a `DatabaseStorage` implementation, making it easy to swap implementations
- **Dev Mode**: Vite dev server is integrated as middleware for HMR during development
- **Production**: Client is built to `dist/public`, server is bundled with esbuild to `dist/index.cjs`

### Database

- **Database**: PostgreSQL (required, connection via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-validation integration
- **Schema** (in `shared/schema.ts`):
  - `properties` table: id, title, description, location, country, type, sizeSqm, priceEur, availableDate, photos (text array), features (text array), lat, lng, publisherName
  - `inquiries` table: id, propertyId, fullName, email, message
- **Migrations**: Managed via `drizzle-kit push` command (`npm run db:push`)
- **Seeding**: `server/seed.ts` contains sample property data for initial database population

### Build System

- **Development**: `npm run dev` starts the Express server with Vite middleware for HMR
- **Production Build**: `npm run build` runs a custom build script that builds the client with Vite and bundles the server with esbuild
- **Key bundling strategy**: Server dependencies are selectively bundled (allowlisted) to reduce cold start times, while others are kept external

### Shared Code

The `shared/` directory contains the database schema and TypeScript types that are used by both frontend and backend, ensuring type safety across the full stack.

## External Dependencies

### Required Services
- **PostgreSQL Database**: Required. Connection string must be provided via `DATABASE_URL` environment variable. Uses `pg` (node-postgres) driver with connection pooling.
- **Session Store**: `connect-pg-simple` is included for PostgreSQL-backed session storage

### Google Maps Integration
- **`@react-google-maps/api`**: React wrapper for the Google Maps JavaScript API. Used for two purposes:
  - Property detail pages embed an interactive map (`client/src/components/property-map.tsx`) with a marker at the property's `lat`/`lng`. The map section is hidden when coordinates are missing.
  - The property creation page (`/properties/new`, `client/src/pages/create-property.tsx`) lets users either type an address (debounced auto-geocoding via the Google Maps Geocoder) or click the map to drop/move a pin, which sets the form's `lat`/`lng`.
- **Client config bootstrap**: The Maps API key is read by the server from the `GOOGLE_MAPS_API_KEY` env secret and exposed via `GET /api/config` so the client can pass it to `useJsApiLoader`. When the key is missing, a friendly placeholder is shown instead of the map.
- **Required APIs on the key**: Maps JavaScript API and Geocoding API. Restrict the key to your Replit dev URL and your published deployment URL.

### GitHub Integration
- **@octokit/rest**: GitHub API client integrated via Replit's connector system (`server/github.ts`). Uses Replit-specific environment variables (`REPLIT_CONNECTORS_HOSTNAME`, `REPL_IDENTITY`) for authentication token management.

### Key NPM Packages
- **drizzle-orm** + **drizzle-kit**: Database ORM and migration tooling
- **zod** + **drizzle-zod**: Schema validation
- **@tanstack/react-query**: Async data fetching and caching
- **wouter**: Client-side routing
- **shadcn/ui** (Radix UI + Tailwind): Component library
- **express**: HTTP server framework
- **vite**: Frontend build tool and dev server

### Replit-Specific Plugins
- `@replit/vite-plugin-runtime-error-modal`: Runtime error overlay in development
- `@replit/vite-plugin-cartographer`: Development tooling (dev only)
- `@replit/vite-plugin-dev-banner`: Development banner (dev only)
- Custom `vite-plugin-meta-images`: Updates OpenGraph meta tags with correct deployment URL