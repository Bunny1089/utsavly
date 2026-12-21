# Utsavly — MERN Event Planning Studio

[![CI](https://github.com/Bunny1089/utsavly/actions/workflows/ci.yml/badge.svg)](https://github.com/Bunny1089/utsavly/actions/workflows/ci.yml)

**Utsavly** is a full-stack event planning application designed for Indian celebrations, including weddings, birthdays and community festivals. It provides event management and budget tracking through a React frontend, Express REST API and MongoDB database.

**Live Demo:** [https://utsavly-sand.vercel.app](https://utsavly-sand.vercel.app) *(see [Known Limitations](#known-limitations) regarding the deployed backend version)*

### What I built for this assessment

- **Express REST API (`server/`):** Modular Express 4 backend with `helmet`, `express-rate-limit`, CORS, `GET /api/health`, paginated `GET /api/events`, and full CRUD routes for Events, Budget Items, and Tasks.
- **Mongoose Models & Cascade Cleanup:** `Event`, `BudgetItem`, and `Task` schemas with `ObjectId` references (`event_id`), JSON `id` transforms, and cascade deletion of child budget items and tasks when an event is deleted.
- **Zod Validation & Error Handling:** Strict Zod schemas (rejecting negative/non-numeric money fields, invalid dates, and bad `ObjectId`s) with centralised `{ error: { message, details? } }` responses.
- **Tasks (Timeline) Module:** End-to-end backend (`GET`/`POST /api/events/:id/tasks`, `PUT`/`PATCH`/`DELETE /api/tasks/:id`) and frontend `TimelineView` Kanban/List UI with `todo` / `in_progress` / `done` status transitions.
- **Testing & CI:** MongoDB Memory Server backend integration suite (`server/verify_mern.mjs`), Vitest + React Testing Library frontend tests, zero-warning `oxlint` setup, and `.github/workflows/ci.yml` for Node 20.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Implemented Features](#implemented-features)
- [Application Architecture](#application-architecture)
- [REST API](#rest-api)
- [Installation and Setup](#installation-and-setup)
- [Running the Application](#running-the-application)
- [Testing and Verification](#testing-and-verification)
- [Feature Status](#feature-status)
- [Code0-Assisted Development](#code0-assisted-development)
- [Browser QA Results](#browser-qa-results)
- [Screenshots](#screenshots)
- [Known Limitations](#known-limitations)

---

## Overview

Utsavly helps users organize celebrations by managing event details and tracking planned versus actual expenses.

The current MERN implementation focuses on two primary functional modules:

1. **Event Management:** Create, view, update and delete celebration events.
2. **Budget Management:** Manage expense categories, track spending and view budget summaries.

The application uses MongoDB for persistent data storage and communicates through a RESTful Express API.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS |
| Charts and Icons | Recharts, Lucide Icons |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas / Local MongoDB |
| ODM | Mongoose |
| Validation | Zod |
| Testing | Vitest, React Testing Library, MongoDB Memory Server |
| Development Tools | VS Code, Code0 |

---

## Implemented Features

### 1. Event Management — CRUD

- Create wedding, birthday and community festival events.
- Retrieve individual events and list all events.
- Update existing event information.
- Delete events with confirmation.
- Use MongoDB ObjectId identifiers.
- Automatically delete associated budget items when an event is deleted.
- Create events through the Setup Wizard.
- Switch between events using the Event Switcher.

### 2. Budget Management — CRUD and Overview

- Add budget items associated with an event.
- Edit planned and actual spending.
- Delete individual budget items.
- Retrieve budget information for an event.
- Calculate planned and actual totals.
- Display contingency and overspending information.
- Generate deterministic budget category allocations using Auto-Balance.
- Provide an interactive Budget View and What-If Simulator.

### 3. Validation and Error Handling

- Zod validation for event and budget request payloads.
- MongoDB ObjectId format validation.
- Appropriate HTTP responses for invalid and missing resources.
- Centralized Express error-handling middleware.
- Separate handling for validation, database and routing errors.

### 4. Database Persistence

- MongoDB Atlas or local MongoDB connection.
- Mongoose schemas and models.
- Event-to-budget-item relationships using ObjectId references.
- Persistent records across browser refreshes and backend restarts.

### 5. Health Check

`GET /api/health` reports the Express service status and MongoDB connection state.

---

## Application Architecture

The project follows a modular backend architecture with separate routes, controllers, models, validators and middleware.

```text
utsavly/
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── eventController.js
│   │   └── budgetController.js
│   │
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── notFound.js
│   │
│   ├── models/
│   │   ├── Event.js
│   │   └── BudgetItem.js
│   │
│   ├── routes/
│   │   ├── eventRoutes.js
│   │   └── budgetRoutes.js
│   │
│   ├── validators/
│   │   ├── eventValidator.js
│   │   └── budgetValidator.js
│   │
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── tests/
│   │   │   ├── unit.test.ts
│   │   │   └── crud.test.tsx
│   │   └── types/
│   │       └── index.ts
│   │
│   └── package.json
│
├── docs/
│   ├── screenshots/
│   └── code0-evidence/
│
├── .env.example
└── README.md
```

### Backend Request Flow

```text
React Frontend
      |
      v
Typed API Client
      |
      v
Express Routes
      |
      v
Zod Validation
      |
      v
Controllers
      |
      v
Mongoose Models
      |
      v
MongoDB Database
      |
      v
JSON Response
```

### Database Relationships

- An Event can have multiple BudgetItems.
- Each BudgetItem references its parent Event through `event_id`.
- Deleting an Event also removes its associated BudgetItems.

---

## REST API

Base URL:

```text
http://localhost:5000/api
```

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check Express and MongoDB status |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/events` | Retrieve all events |
| POST | `/events` | Create an event |
| GET | `/events/:id` | Retrieve one event |
| PUT | `/events/:id` | Update an event |
| PATCH | `/events/:id` | Partially update an event |
| DELETE | `/events/:id` | Delete an event and associated budget items |

### Budget

| Method | Endpoint | Description |
|---|---|---|
| GET | `/events/:id/budget` | Retrieve budget overview and items |
| POST | `/events/:id/budget` | Create a budget item |
| POST | `/events/:id/budget/generate` | Generate budget allocations |
| PUT | `/budget/:id` | Update a budget item |
| PATCH | `/budget/:id` | Partially update a budget item |
| DELETE | `/budget/:id` | Delete a budget item |

### Example Health Response

```json
{
  "status": "ok",
  "database": "connected"
}
```

---

## Installation and Setup

### Prerequisites

- Node.js 20 or later recommended.
- npm.
- MongoDB Atlas account or local MongoDB installation.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/Bunny1089/utsavly.git
cd utsavly
```

### 2. Configure Backend Environment

Create a `.env` file inside the `server` directory.

Copy the template:

```bash
cp .env.example server/.env
```

Configure the variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/utsavly
CLIENT_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173
```

For MongoDB Atlas, replace the local MongoDB URI with your own connection string.

**Important:** Never commit your `.env` file or expose database credentials.

### 3. Install Dependencies

Backend:

```bash
cd server
npm install
```

Frontend:

```bash
cd ../frontend
npm install
```

---

## Running the Application

Run the backend and frontend in separate terminals.

### Terminal 1 — Express Backend

```bash
cd server
npm run dev
```

Backend:

```text
http://localhost:5000
```

### Terminal 2 — React Frontend

```bash
cd frontend
npm run dev
```

Frontend:

```text
http://localhost:5173
```

Open the frontend URL in your browser.

---

## Testing and Verification

The project includes backend integration tests and frontend unit/component tests.

### Backend Tests

```bash
cd server
npm test
```

The backend verification suite covers:

- Health endpoint.
- Event creation, retrieval, updating and deletion.
- Budget item creation, retrieval, updating and deletion.
- MongoDB persistence across server restarts.
- Invalid ObjectId handling.
- Missing resource handling.
- Zod validation.
- Unknown route handling.

The backend verification uses MongoDB Memory Server for isolated database testing.

### Frontend Tests

```bash
cd frontend
npm test
```

Frontend tests cover unit and component-level behaviour.

### Lint

```bash
npm run lint
```

### Production Build

```bash
npm run build
```

### Latest Recorded Verification Results

| Check | Result |
|---|---|
| Backend tests (`cd server && npm test`) | Passed (10 verification groups in `verify_mern.mjs`) |
| Backend lint (`cd server && npm run lint`) | Passed (`node --check`, 0 syntax errors) |
| Frontend tests (`cd frontend && npm test`) | 8/8 passed (3 test files: `unit.test.ts`, `crud.test.tsx`, `timeline.test.tsx`) |
| Frontend lint (`cd frontend && npm run lint`) | 0 errors, 0 warnings (`oxlint`) |
| TypeScript + Vite build (`cd frontend && npm run build`) | Passed (`tsc -b && vite build`) |
| Screenshot links | 16/16 verified |
| Browser QA | Core Event and Budget workflows passed |

These are the recorded results from the assessment verification run.

---

## Feature Status

The following table distinguishes the implemented MERN functionality from modules that have not yet been migrated.

| Module | Status | Details |
|---|---|---|
| Event Management | Implemented | Full Event CRUD with pagination (`GET /api/events?page=&limit=`) using Express and MongoDB |
| Budget Management | Implemented | Budget CRUD, overview, allocation, and `Auto-Balance` functionality |
| Timeline / Tasks | Implemented | Full Task CRUD (`todo` / `in_progress` / `done`) using Express and MongoDB with cascade delete |
| Validation | Implemented | Zod schemas (including strict money checks) and ObjectId validation |
| Error Handling | Implemented | Centralized Express middleware returning `{ error: { message, details? } }` |
| Hardening & Health Check | Implemented | `helmet`, `express-rate-limit`, and `/api/health` connection status |
| Vendors | Planned | Explicit Coming Soon UI state; backend endpoints not yet migrated |
| Ideas | Planned | Explicit Coming Soon UI state; backend endpoints not yet migrated |
| Planner Copilot | Planned | Explicit Coming Soon UI state; backend endpoints not yet migrated |
| Health Score | Planned | Explicit Coming Soon UI state; backend endpoints not yet migrated |
| Run Sheet | Planned | Explicit Coming Soon UI state |

---

## Code0-Assisted Development

### Entry 1
- **Task:** TODO: fill in honestly
- **Prompt given to Code0:** TODO: fill in honestly
- **What Code0 suggested:** TODO: fill in honestly
- **What I independently verified:** TODO: fill in honestly
- **What I changed or rejected:** TODO: fill in honestly
- **Final outcome:** TODO: fill in honestly

### Entry 2
- **Task:** TODO: fill in honestly
- **Prompt given to Code0:** TODO: fill in honestly
- **What Code0 suggested:** TODO: fill in honestly
- **What I independently verified:** TODO: fill in honestly
- **What I changed or rejected:** TODO: fill in honestly
- **Final outcome:** TODO: fill in honestly

### Entry 3
- **Task:** TODO: fill in honestly
- **Prompt given to Code0:** TODO: fill in honestly
- **What Code0 suggested:** TODO: fill in honestly
- **What I independently verified:** TODO: fill in honestly
- **What I changed or rejected:** TODO: fill in honestly
- **Final outcome:** TODO: fill in honestly

### Entry 4
- **Task:** TODO: fill in honestly
- **Prompt given to Code0:** TODO: fill in honestly
- **What Code0 suggested:** TODO: fill in honestly
- **What I independently verified:** TODO: fill in honestly
- **What I changed or rejected:** TODO: fill in honestly
- **Final outcome:** TODO: fill in honestly

---

## Browser QA Results

The application was tested using Playwright Chromium against the React frontend and Express backend connected to MongoDB Atlas.

### Verified Workflows

- Connected successfully to MongoDB Atlas.
- Checked the backend health endpoint.
- Created a demo event using the Setup Wizard.
- Verified the event dashboard and Event Switcher.
- Opened the event edit modal and checked its prefilled values.
- Added multiple budget items.
- Edited actual spending values.
- Deleted a budget item.
- Verified budget totals recalculated.
- Refreshed the browser and confirmed persisted records remained available.

### Observed Results

- Zero uncaught JavaScript page errors during the reported walkthrough.
- Core Event and Budget workflows completed successfully.
- Unmigrated optional modules returned expected 404 responses and used frontend fallback behaviour.

---

## Application Screenshots

Screenshots from the browser QA walkthrough are available in `docs/screenshots/`.

| Screenshot | Description |
|---|---|
| [01 — Dashboard](docs/screenshots/01-dashboard.png) | Main application dashboard |
| [02 — Event Details](docs/screenshots/02-event-details.png) | Created event details |
| [03 — Edit Event](docs/screenshots/03-edit-event.png) | Event editing modal |
| [04 — Budget Items](docs/screenshots/04-budget-items.png) | Budget items |
| [05 — Budget Totals](docs/screenshots/05-budget-total.png) | Budget overview |
| [06 — CRUD Controls](docs/screenshots/06-crud-controls.png) | Event and budget CRUD controls |
| [07 — Budget Deletion](docs/screenshots/07-budget-item-deleted.png) | Budget after deletion |
| [08 — Event Deletion](docs/screenshots/08-event-deleted.png) | Event deletion result |
| [09 — New Event Form](docs/screenshots/09-new-event-form.png) | Setup Wizard |
| [10 — Demo Dashboard](docs/screenshots/10-demo-event-dashboard.png) | Demo event dashboard |
| [11 — Budget Management](docs/screenshots/11-budget-management.png) | Budget management view |
| [12 — Timeline](docs/screenshots/12-timeline.png) | Timeline interface |
| [13 — Vendors](docs/screenshots/13-vendors.png) | Vendor interface |
| [14 — Ideas](docs/screenshots/14-ideas.png) | Ideas interface |
| [15 — Copilot](docs/screenshots/15-copilot.png) | Planner Copilot fallback |
| [16 — Run Sheet](docs/screenshots/16-run-sheet.png) | Run Sheet placeholder |

---

## Known Limitations

- **Planned Modules:** Vendors, Ideas, Health Score, Planner Copilot, and Run Sheet are not yet migrated to Express and MongoDB and display an explicit **Coming Soon** state in the UI.
- **Deployed Live Demo Backend:** The Vercel deployment at `https://utsavly-sand.vercel.app` (`200 OK`) currently points to `https://utsavly-plan-events-with-precision.onrender.com` (`200 {"status":"ok"}`), which is an older deployment that does not yet include the latest Express/Mongoose endpoints (Tasks module, pagination, and unified error responses) present in this repository.

---

## Project Information

**Project:** Utsavly — MERN Event Planning Studio  
**Repository:** [github.com/Bunny1089/utsavly](https://github.com/Bunny1089/utsavly)  
**Primary Stack:** MongoDB, Express.js, React, Node.js  
**Focus:** Full-stack development, REST API integration, database modelling, validation and testing.

