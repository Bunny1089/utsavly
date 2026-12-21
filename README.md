# Utsavly — MERN Event Planning Studio

**Utsavly** is a full-stack MERN (**MongoDB + Express + React + Node.js**) web application for planning Indian celebrations (**Weddings**, **Birthdays**, and **Community Festivals**).

---

## Tech Stack

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS + Recharts + Lucide Icons
- **Backend:** Node.js + Express.js + Zod (request validation)
- **Database:** MongoDB (MongoDB Atlas or local MongoDB) + Mongoose ODM

---

## Implemented Features

- **Event Management (CRUD):**
  - Create, list, view, update, and delete events (`wedding`, `birthday`, `community`) with MongoDB `ObjectId` identifiers.
  - Cascade deletion of associated budget items when an event is deleted.
  - Frontend Setup Wizard (`WizardModal`) and Event Switcher (`Header`) wired to the Express API.
- **Budget Management (CRUD + Aggregation):**
  - Create, read, update, and delete budget items linked to an `Event` via `event_id` (`ObjectId` ref).
  - Live `BudgetOverview` aggregation (`planned_total`, `actual_total`, `contingency_amount`, `contingency_percentage`, `is_overspend`, and per-item `percentage`).
  - Deterministic `Auto-Balance` budget split (`POST /api/events/:id/budget/generate`) and interactive `BudgetView` + `WhatIfSimulator` in the frontend.
- **Validation & Error Handling:**
  - Zod schema validation for event and budget payloads.
  - `ObjectId` format validation (`400 Bad Request`), missing resource handling (`404 Not Found`), and centralised error middleware.
- **Health Check:**
  - `GET /api/health` reporting Express service status and live Mongoose connection state.

---

## Architecture

```text
mern utsavly/
├── server/
│   ├── config/
│   │   └── db.js                  # Mongoose MongoDB connection helper
│   ├── controllers/
│   │   ├── eventController.js     # Event CRUD + cascade budget cleanup
│   │   └── budgetController.js    # Budget CRUD, overview aggregation & auto-balance
│   ├── middleware/
│   │   ├── errorHandler.js        # Centralised Zod, Mongoose & ApiError handler
│   │   └── notFound.js            # 404 route handler
│   ├── models/
│   │   ├── Event.js               # Mongoose Event schema
│   │   └── BudgetItem.js          # Mongoose BudgetItem schema (ref: Event)
│   ├── routes/
│   │   ├── eventRoutes.js         # /api/events routes
│   │   └── budgetRoutes.js        # /api/budget routes
│   ├── validators/
│   │   ├── eventValidator.js      # Zod schemas for Event payloads
│   │   └── budgetValidator.js     # Zod schemas for BudgetItem payloads
│   ├── package.json
│   └── server.js                  # Express app setup and server entrypoint
├── frontend/
│   ├── src/
│   │   ├── components/            # React UI views (Dashboard, Budget, Wizard, etc.)
│   │   ├── services/api.ts        # Typed fetch client for Express API
│   │   ├── types/index.ts         # TypeScript interfaces (string ObjectIds)
│   │   └── tests/unit.test.ts     # Vitest unit tests
│   └── package.json
├── .env.example                   # Environment variable template
└── README.md
```

---

## REST API Endpoints

### Health
- `GET /api/health` — Returns service health and MongoDB connection state (`connected`, `disconnected`, etc.).

### Events
- `GET /api/events` — List all events (sorted newest first).
- `POST /api/events` — Create a new event (Zod-validated).
- `GET /api/events/:id` — Retrieve a single event by `ObjectId`.
- `PUT /api/events/:id` (`PATCH /api/events/:id` also supported) — Update an event.
- `DELETE /api/events/:id` — Delete an event and its associated budget items.

### Budget
- `GET /api/events/:id/budget` — Get `BudgetOverview` and all `BudgetItem`s for an event.
- `POST /api/events/:id/budget` — Create a budget item for an event.
- `POST /api/events/:id/budget/generate` — Generate deterministic category splits summing to `total_budget`.
- `PUT /api/budget/:id` (`PATCH /api/budget/:id` also supported) — Update a budget item.
- `DELETE /api/budget/:id` — Delete a budget item.

---

## Installation & Setup

### Prerequisites
- Node.js (v20+ recommended) & npm
- A MongoDB Atlas cluster URI or a local MongoDB instance

### 1. Configure Environment Variables
Copy `.env.example` to `server/.env` and set your MongoDB connection string:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/utsavly
CLIENT_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173
```

Optionally, create `frontend/.env` if your backend runs on a non-default URL:

```env
VITE_API_URL=http://localhost:5000
```

### 2. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../frontend
npm install
```

---

## Running the Application

Start the Express backend and Vite frontend in separate terminals:

```bash
# Terminal 1: Backend (http://localhost:5000)
cd server
npm run dev
```

```bash
# Terminal 2: Frontend (http://localhost:5173)
cd frontend
npm run dev
```

Visit `http://localhost:5173` in your browser.

---

## Running Tests & Checks

```bash
# Backend integration & persistence tests (Express + Mongoose + MongoMemoryServer)
cd server
npm test

# Frontend unit & component tests (Vitest)
cd ../frontend
npm test

# Frontend linter (oxlint)
npm run lint

# Frontend production build (TypeScript + Vite)
npm run build
```

---

## Known Limitations & Unmigrated Modules

- **Unmigrated Optional Modules:** Timeline/Tasks, Vendors, Ideas, Health Score, and Planner Copilot endpoints from the original Python backend are not migrated to Express/MongoDB yet. Read operations in `frontend/src/services/api.ts` return safe empty/fallback states so the UI does not crash, while write actions in those tabs throw a descriptive error.

---

## Feature Status

| Module | Status | Notes |
|---|---|---|
| **Event CRUD** | Implemented (MERN) | Create, read, update (`PUT /api/events/:id`), delete (`DELETE /api/events/:id` with cascade budget cleanup), and Event Switcher persisted in MongoDB Atlas. |
| **Budget CRUD & Overview** | Implemented (MERN) | Create (`POST /api/events/:id/budget`), edit (`PUT /api/budget/:id`), delete (`DELETE /api/budget/:id`), live totals, overspend detection, `Auto-Balance`, and `WhatIfSimulator`. |
| **Validation & Health** | Implemented (MERN) | Zod request validation, `ObjectId` format checks, centralised error handling, and `GET /api/health`. |
| **Timeline** | UI-Only (Unmigrated) | Renders empty Kanban/List state; `/api/events/:id/tasks` returns `404` (handled gracefully as `[]`). |
| **Vendors** | UI-Only (Unmigrated) | Renders empty directory; `/api/events/:id/vendors` returns `404` (handled gracefully as `[]`). |
| **Ideas** | UI-Only (Unmigrated) | Renders empty ideas view; `/api/events/:id/ideas` returns `404` (handled gracefully as `[]`). |
| **Planner Copilot** | Fallback Only | Slide-over UI accepts prompts and returns a static fallback message; backend endpoint is not migrated. |
| **Run Sheet** | Placeholder | Static placeholder card linking back to Milestone Timeline. |

---

## End-to-End Browser QA Results

Verified in Playwright Chromium against the running Express + MongoDB Atlas backend (`http://localhost:5000`) and React Vite frontend:

- **Health Check (`/api/health`):** Returned `200 OK` with `status: "ok"` and `database: "connected"` (MongoDB Atlas).
- **Event CRUD:** Created `"Utsavly Assessment Demo"` via the Setup Wizard, verified Edit modal prefill, updated event details, and verified deletion with confirmation on a test event.
- **Budget CRUD:** Added multiple budget items (`Venue & Catering`, `Floral & Decor`), edited actual spend, deleted a budget item with inline confirmation, and verified live Planned/Actual totals recalculation.
- **Persistence:** Reloaded the browser after mutations and confirmed events and budget items persisted in MongoDB Atlas.
- **Errors Observed:** `0` uncaught JavaScript page errors; expected `404 Not Found` console responses on unmigrated optional endpoints (`/tasks`, `/vendors`, `/ideas`, `/health`), handled gracefully by the frontend without crashing.

---

## Application Screenshots

All browser screenshots are stored in `docs/screenshots/`:

- [01-dashboard.png](docs/screenshots/01-dashboard.png) — Main dashboard view
- [02-event-details.png](docs/screenshots/02-event-details.png) — Created event details on dashboard
- [03-edit-event.png](docs/screenshots/03-edit-event.png) — Event edit modal (`Edit Celebration`)
- [04-budget-items.png](docs/screenshots/04-budget-items.png) — Budget page with multiple items
- [05-budget-total.png](docs/screenshots/05-budget-total.png) — Budget totals and allocation cards
- [06-crud-controls.png](docs/screenshots/06-crud-controls.png) — Event & budget CRUD controls with inline delete confirmation
- [07-budget-item-deleted.png](docs/screenshots/07-budget-item-deleted.png) — Budget state after deleting an item
- [08-event-deleted.png](docs/screenshots/08-event-deleted.png) — Post-deletion state after removing a test event
- [09-new-event-form.png](docs/screenshots/09-new-event-form.png) — Setup Wizard filled with `Utsavly Assessment Demo`
- [10-demo-event-dashboard.png](docs/screenshots/10-demo-event-dashboard.png) — Dashboard after creating `Utsavly Assessment Demo`
- [11-budget-management.png](docs/screenshots/11-budget-management.png) — Budget management with `Venue & Catering` and `Floral & Decor`
- [12-timeline.png](docs/screenshots/12-timeline.png) — Milestone Timeline (UI-only / unmigrated)
- [13-vendors.png](docs/screenshots/13-vendors.png) — Vendor Directory (UI-only / unmigrated)
- [14-ideas.png](docs/screenshots/14-ideas.png) — Personalized Ideas (UI-only / unmigrated)
- [15-copilot.png](docs/screenshots/15-copilot.png) — Planner Copilot slide-over (fallback)
- [16-run-sheet.png](docs/screenshots/16-run-sheet.png) — Day-of Run Sheet (placeholder)
