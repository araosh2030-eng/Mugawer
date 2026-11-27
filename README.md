diff --git a/root/Mugawer/README.md b/root/Mugawer/README.md
create file mode 100644
index 0000000..0000000
--- a/dev/null
+++ b/root/Mugawer/README.md
copilot:whole-file-v1
@@ -1,0 +1,248 @@
+# Mugawer (مُجاور)
+
+Mugawer is an Egyptian neighborhood recycling marketplace that connects citizens,
+businesses, collectors, and recycling factories. It combines live material
+pricing, pickup coordination, transparent wallet rewards, and role-specific
+dashboards.
+
+- **Public website:** services, recycling information, citizen registration, and business discovery
+- **Citizen app:** sell waste, browse offers, manage deals, chat, track wallet balance, and update account details
+- **Business app:** create disposal requests, manage branches and subscriptions, review reports, and handle wallet activity
+- **Backend:** Express REST API, SQLite persistence, signed sessions, security middleware, caching, idempotency, and a double-entry ledger
+
+## Architecture
+
+Mugawer uses a lightweight monolithic architecture: React is served by the same
+Node/Bun process as the Express API. This keeps local setup simple while
+preserving clear boundaries between public, citizen, business, and infrastructure
+concerns.
+
+```text
+Mugawer
+├── Browser / Presentation
+│   ├── Public website
+│   ├── Citizen application (/b/*)
+│   └── Business application (/c/*)
+│
+├── Application Shell
+│   ├── React routing and providers
+│   ├── Authentication contexts
+│   ├── Shared UI and domain components
+│   └── API clients
+│
+├── Express API
+│   ├── Authentication and session routes
+│   ├── Citizen and marketplace routes
+│   ├── Business module routes
+│   ├── Security and reliability middleware
+│   └── Gemini integration
+│
+├── Domain Services
+│   ├── Database access
+│   ├── Wallet and ledger operations
+│   ├── Pricing and points rules
+│   ├── Validation and pagination
+│   └── Cache and HTTP clients
+│
+└── Persistence
+    ├── SQLite database
+    ├── Database backups
+    └── Static assets
+```
+
+```mermaid
+flowchart LR
+    B["Browser"] --> A["React 19 SPA"]
+    A --> P["Public pages"]
+    A --> C["Citizen app"]
+    A --> R["Business app"]
+    P --> API["Express API"]
+    C --> API
+    R --> API
+    API --> MW["Security middleware"]
+    MW --> D["Domain routes and services"]
+    D --> DB[("SQLite")]
+    D --> AI["Gemini API"]
+```
+
+### Request flow
+
+1. React pages and app shells call the frontend API clients.
+2. Express applies security, CSRF, authentication, timeout, rate-limit, and idempotency middleware.
+3. Citizen routes or the business module validate and process the request.
+4. Domain services read or write SQLite and perform financial/point calculations.
+5. JSON responses update React context and the active screen.
+
+## Repository layout
+
+```text
+.
+├── src/                         # React application
+│   ├── App.tsx                  # Root providers and route composition
+│   ├── main.tsx                 # Browser entry point
+│   ├── pages/                   # Public website pages
+│   ├── citizen/                 # Citizen app shell, pages, state, and API client
+│   ├── business/                # Business app shell, pages, state, and API client
+│   ├── components/              # Shared UI components
+│   ├── context/                 # Global application state
+│   ├── config/                  # Business plans and recyclable catalog
+│   ├── data/                    # Demo data and translations
+│   ├── lib/                     # Client-side rules and utilities
+│   ├── services/                # Browser integrations
+│   ├── utils/                   # Calculations and client tests
+│   └── assets/                  # Source images
+├── server.ts                    # Express app and API composition
+├── server/
+│   ├── db.ts                    # SQLite connection and schema
+│   ├── seed.ts                  # Seed and reset behavior
+│   ├── ledger.ts                # Double-entry wallet ledger
+│   ├── cache.ts                 # TTL cache
+│   ├── pagination.ts            # Shared pagination helpers
+│   ├── httpClient.ts            # Server HTTP integration
+│   ├── config/
+│   │   └── rateLimits.ts        # Route-specific limits
+│   ├── middleware/
+│   │   ├── security.ts          # Headers and CSRF protection
+│   │   ├── rateLimit.ts         # Request rate limiting
+│   │   ├── idempotency.ts       # Idempotent write handling
+│   │   └── requestLogger.ts     # Request logging
+│   └── modules/
+│       └── business/
+│           ├── routes.ts        # Business HTTP routes
+│           ├── service.ts       # Business use cases
+│           ├── queries.ts       # Database queries
+│           └── validation.ts    # Business input validation
+├── scripts/
+│   ├── db-seed.ts               # Seed local SQLite data
+│   ├── db-backup.ts             # Back up SQLite data
+│   └── ledger-check.ts          # Verify ledger integrity
+├── docs/                        # Product, design, requirements, and engineering docs
+├── data/
+│   ├── mugawer.sqlite           # Local SQLite database
+│   └── backups/                 # Timestamped database backups
+├── public/                      # Public static files and images
+├── .env.example                 # Environment variable template
+├── vite.config.ts               # Vite and Tailwind configuration
+├── tsconfig.json                # TypeScript configuration
+└── package.json                 # Dependencies and project commands
+```
+
+### Frontend boundaries
+
+- `src/pages` owns the public marketing and discovery experience.
+- `src/citizen` owns citizen routes, authentication state, pages, and API calls.
+- `src/business` owns business routes, authentication state, pages, and API calls.
+- `src/components`, `src/context`, `src/lib`, and `src/config` contain cross-role UI and domain behavior.
+
+### Backend boundaries
+
+- `server.ts` creates the Express app, registers routes, and serves Vite in development or static output in production.
+- `server/middleware` protects and observes HTTP requests.
+- `server/modules/business` follows a routes, service, validation, and queries structure.
+- `server/db.ts` owns schema setup and database access.
+- `server/ledger.ts` owns wallet credits, debits, and transaction integrity.
+
+## Technology stack
+
+| Area | Technology |
+| --- | --- |
+| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |
+| Animation | Motion, GSAP, Lenis |
+| Backend | Node.js / Bun-compatible TypeScript, Express 4 |
+| Database | SQLite via `node:sqlite` |
+| Authentication | Password hashing, signed session tokens, secure cookies |
+| APIs | REST under `/api` and `/api/v1/business` |
+| Maps and QR | Leaflet, Geolocation API, QRCode, jsQR |
+| AI integration | Google Gemini API |
+
+## Local development
+
+### Prerequisites
+
+- Node.js 22 or later
+- Bun or npm
+- TypeScript execution support
+
+### Setup
+
+```bash
+git clone https://github.com/araosh2030-eng/Mugawer.git
+cd Mugawer
+bun install
+cp .env.example .env
+bun run db:seed
+bun run dev
+```
+
+The application listens on `http://localhost:3000` by default. Set `PORT` to
+change it.
+
+For npm:
+
+```bash
+npm install
+npm run db:seed
+npm run dev
+```
+
+### Environment variables
+
+| Variable | Purpose |
+| --- | --- |
+| `GEMINI_API_KEY` | Enables Gemini API calls |
+| `APP_URL` | Public application URL |
+| `PORT` | Express port; defaults to `3000` |
+| `NODE_ENV` | `development` or `production` |
+| `MUGAWER_DB_PATH` | Custom SQLite database path |
+| `CSP_FRAME_ANCESTORS` | CSP frame-ancestor configuration |
+| `DISABLE_HMR` | Disables Vite HMR in compatible environments |
+
+## Commands
+
+| Command | Purpose |
+| --- | --- |
+| `bun run dev` | Start Express with Vite middleware |
+| `bun run build` | Build the React app into `dist/` |
+| `bun run preview` | Preview the Vite build |
+| `bun run start` | Start the production server |
+| `bun run lint` | Run the TypeScript type checker |
+| `bun run db:seed` | Seed or refresh SQLite |
+| `bun run db:backup` | Create a timestamped backup |
+| `bun run ledger:check` | Check ledger integrity |
+| `bun test server/*.test.ts` | Run server tests |
+
+## Data and persistence
+
+SQLite is the default store. Its location is `data/mugawer.sqlite`, unless
+`MUGAWER_DB_PATH` is set. Timestamped backups are written under
+`data/backups/`.
+
+The server owns schema setup and seed behavior through `server/db.ts` and
+`server/seed.ts`. The ledger maintains wallet and transaction records for citizen
+and business workflows.
+
+> Do not commit real user data or production database files. Use seeded or
+> anonymized data for local development.
+
+## API areas
+
+- Authentication: registration, login, logout, sessions, CSRF, and username checks
+- Citizen operations: profile, sell requests, listings, cart, chat, deals, wallet, points, and account deletion
+- Catalog and marketplace: recyclable materials, offers, listings, and suggestions
+- Business operations: dashboard, disposal requests, subscriptions, branches, coupons, referrals, reports, wallet, and support
+- Health: `/api/health`
+
+Business APIs are grouped under `/api/v1/business/*`; citizen and shared APIs are
+registered under `/api`.
+
+## Product documentation
+
+- [Project overview](docs/01-project-overview.md)
+- [Brand and design](docs/02-brand-and-design.md)
+- [Roles, workflows, and data](docs/03-roles-workflows-data.md)
+- [Requirements and capstone scope](docs/04-requirements-and-capstone.md)
+- [Interview insights](docs/05-interview-insights.md)
+- [Website structure and user flows](docs/06-website-structure-sitemap-user-flow.md)
+- [Design specification](docs/DESIGN.md)
+- [Engineering specification](docs/ENGINEERING.md)
+- [Design rules](docs/design-rules.md)
