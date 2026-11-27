diff --git a/root/Mugawer/README.md b/root/Mugawer/README.md
create file mode 100644
index 0000000..0000000
--- a/dev/null
+++ b/root/Mugawer/README.md
copilot:whole-file-v1
@@ -1,0 +1,201 @@
+# Mugawer (مُجاور)
+
+Mugawer is an Egyptian neighborhood recycling marketplace. It connects households and businesses with recyclable waste collectors and recycling factories, with live material prices, neighborhood pickup clustering, transparent rewards, and role-specific dashboards.
+
+- **Public website:** marketing, services, citizen registration, and business discovery
+- **Citizen app:** `/b/*` - sell waste, browse listings and offers, manage deals, wallet, chat, and account settings
+- **Business app:** `/c/*` - restaurant and shop requests, branches, subscriptions, reports, wallet, and account management
+- **Backend:** Express REST API, SQLite persistence, sessions, CSRF/rate-limit protection, idempotency, caching, and a double-entry money ledger
+
+## Architecture Map
+
+```mermaid
+flowchart TB
+    Browser["Browser<br/>Arabic / English<br/>Light / Dark"] --> App["React 19 SPA"]
+
+    subgraph Frontend["Frontend - src/"]
+        App --> Router["App.tsx<br/>Public / Citizen / Business routing"]
+        Router --> Public["pages/<br/>Public marketing site"]
+        Router --> Citizen["citizen/<br/>CitizenAuthContext + CitizenApp"]
+        Router --> Business["business/<br/>BusinessContext + BusinessApp"]
+        Public --> Shared["components, context, services, lib, data"]
+        Citizen --> CitizenAPI["citizen/api.ts"]
+        Business --> BusinessAPI["business/api.ts"]
+    end
+
+    CitizenAPI --> API["Express API"]
+    BusinessAPI --> API
+    Shared --> API
+
+    subgraph Backend["Backend - server.ts + server/"]
+        API --> Auth["Auth and sessions"]
+        API --> CitizenRoutes["Citizen and marketplace routes"]
+        API --> BusinessModule["modules/business/routes.ts"]
+        API --> Middleware["middleware/<br/>security, rate limit, CSRF, logging, idempotency"]
+        Auth --> DB["SQLite database"]
+        CitizenRoutes --> DB
+        BusinessModule --> DB
+        CitizenRoutes --> Ledger["ledger.ts<br/>Wallet and transactions"]
+        BusinessModule --> Ledger
+        Ledger --> DB
+    end
+
+    DB --> SQLite[("data/mugawer.sqlite")]
+    API --> Gemini["Gemini API<br/>GEMINI_API_KEY"]
+```
+
+### Request Flow
+
+```mermaid
+sequenceDiagram
+    participant U as Browser
+    participant R as React / AppContext
+    participant E as Express API
+    participant M as Middleware
+    participant S as Services / Modules
+    participant D as SQLite
+
+    U->>R: Navigate or submit an action
+    R->>E: Fetch /api or /api/v1/business
+    E->>M: Security, CSRF, auth, timeout, rate limit
+    M->>S: Dispatch to citizen routes or business module
+    S->>D: Read or write data
+    D-->>S: Result
+    S-->>R: JSON response
+    R-->>U: Update UI
+```
+
+## Repository Layout
+
+```text
+.
+├── src/
+│   ├── App.tsx                 # Top-level routing and providers
+│   ├── pages/                  # Public pages
+│   ├── citizen/                # Citizen app, pages, state, and API client
+│   ├── business/               # Business app, pages, state, and API client
+│   ├── components/             # Shared UI components
+│   ├── context/                # Global language, theme, and navigation state
+│   ├── services/               # Frontend integrations
+│   ├── lib/                    # Shared client-side rules and utilities
+│   ├── config/                 # Frontend domain configuration
+│   └── data/                   # Static and localization data
+├── server.ts                   # Express app, API routes, Vite/static hosting
+├── server/
+│   ├── db.ts                   # SQLite schema and database access
+│   ├── ledger.ts               # Financial ledger operations
+│   ├── cache.ts                # TTL cache
+│   ├── config/                 # Backend configuration
+│   ├── middleware/             # Security, auth, logging, limits, and idempotency
+│   ├── modules/business/       # Restaurant and shop API module
+│   └── *.test.ts               # Security, ledger, scale, and business tests
+├── scripts/
+│   ├── db-seed.ts              # Seed local database
+│   ├── db-backup.ts            # Back up SQLite database
+│   └── ledger-check.ts         # Validate ledger balances
+├── docs/                       # Requirements, design, engineering, and workflows
+├── data/                       # Local SQLite database and backups
+├── public/                     # Public static assets
+├── vite.config.ts              # React and Tailwind build configuration
+└── package.json                # Dependencies and project commands
+```
+
+## Technology Stack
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
+## Local Development
+
+### Prerequisites
+
+- Node.js 22 or later
+- Bun or npm
+- A terminal with TypeScript execution support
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
+The server listens on `http://localhost:3000` by default. Set `PORT` to change the port.
+
+For an npm-based setup:
+
+```bash
+npm install
+npm run db:seed
+npm run dev
+```
+
+### Environment
+
+| Variable | Purpose |
+| --- | --- |
+| `GEMINI_API_KEY` | Enables Gemini API calls |
+| `APP_URL` | Public app URL used for self-referential links and callbacks |
+| `PORT` | Express listening port; defaults to `3000` |
+| `NODE_ENV` | `development` or `production` |
+| `MUGAWER_DB_PATH` | Optional custom SQLite database path |
+| `CSP_FRAME_ANCESTORS` | Optional CSP frame-ancestor configuration |
+| `DISABLE_HMR` | Disables Vite file watching/HMR in AI Studio environments |
+
+## Available Commands
+
+| Command | Purpose |
+| --- | --- |
+| `bun run dev` | Start Express with Vite middleware |
+| `bun run build` | Build the React app into `dist/` |
+| `bun run preview` | Preview the Vite build |
+| `bun run start` | Start the server with Node |
+| `bun run lint` | Run the TypeScript type checker |
+| `bun run db:seed` | Seed or refresh the SQLite database |
+| `bun run db:backup` | Create a database backup |
+| `bun run ledger:check` | Check ledger integrity |
+| `bun test server/*.test.ts` | Run the server test suite |
+
+## Data and Persistence
+
+SQLite is the default data store. The database location is `data/mugawer.sqlite`, unless `MUGAWER_DB_PATH` is set. Backups are stored in `data/backups/`.
+
+The server owns schema setup and seed behavior through `server/db.ts` and `server/seed.ts`. The ledger maintains wallet and transaction records for citizen and business workflows.
+
+> Avoid committing real user data or production database files. Use seeded or anonymized data in development and backups.
+
+## API Areas
+
+The main API is grouped around:
+
+- Authentication: registration, login, logout, session, CSRF, and username checks
+- Citizen operations: profile, sell requests, listings, cart, chats, deals, wallet, points, and account deletion
+- Catalog and marketplace: recyclable materials, offers, listings, and suggestions
+- Business operations: `/api/v1/business/*`
+- Health: `/api/health`
+
+Business routes cover registration and login, dashboard, waste requests and estimates, subscription plans, coupons, referrals, analytics, reports and CSV export, branches, wallet, account settings, and support.
+
+## Product Documentation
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
