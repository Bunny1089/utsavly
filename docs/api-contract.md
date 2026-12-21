# API Contract: Utsavly (MERN Event Planning Studio)

This contract documents the Express + Mongoose REST API consumed by the React + TypeScript frontend.
All endpoints return JSON. Currency is INR (`₹`), and all resource IDs are MongoDB `ObjectId` strings.

---

## 1. Global Standards
- Base URL: `http://localhost:5000/api`
- Content-Type: `application/json`
- Standard Error Response:
  ```json
  {
    "error": "Validation Error | Bad Request | Not Found | Invalid ID | Internal Server Error",
    "message": "Error description message",
    "details": [{ "path": "field", "message": "Validation issue" }]
  }
  ```

---

## 2. Data Models

### Enums
- `EventType`: `"wedding"` | `"birthday"` | `"community"`

### Event Object
```json
{
  "id": "65f000000000000000000001",
  "type": "wedding",
  "title": "Aarav & Meera's Royal Sangeet & Vivah",
  "date": "2026-11-20",
  "city": "Jaipur",
  "guest_count": 350,
  "total_budget": 2500000,
  "theme": "Royal Rajasthani Heritage",
  "culture": "North Indian Hindu",
  "priorities": ["Gourmet Catering", "Photography"],
  "created_at": "2026-12-21T14:00:00.000Z",
  "updated_at": "2026-12-21T14:00:00.000Z"
}
```

### BudgetItem Object
```json
{
  "id": "65f000000000000000000010",
  "event_id": "65f000000000000000000001",
  "category": "Venue & Catering",
  "planned": 950000,
  "actual": 150000,
  "notes": "Advance paid",
  "percentage": 38.0
}
```

---

## 3. Implemented Endpoints

### 3.1 Health
- `GET /api/health` -> `200 OK`:
  ```json
  {
    "status": "ok",
    "service": "utsavly-mern-server",
    "database": "connected",
    "timestamp": "2026-12-21T14:00:00.000Z"
  }
  ```

### 3.2 Events
- `GET /api/events` -> `200 OK`: `Event[]` (sorted newest first)
- `POST /api/events` -> `201 Created`: Creates an `Event` (Zod-validated)
- `GET /api/events/:id` -> `200 OK`: Single `Event` (`400` on invalid `ObjectId`, `404` if not found)
- `PUT /api/events/:id` (`PATCH` also supported) -> `200 OK`: Partial or full `Event` update
- `DELETE /api/events/:id` -> `200 OK`: Deletes `Event` and cascades deletion of its `BudgetItem`s

### 3.3 Budget
- `GET /api/events/:id/budget` -> `200 OK`: Returns `BudgetOverview`:
  ```json
  {
    "event_id": "65f000000000000000000001",
    "total_budget": 2500000,
    "planned_total": 950000,
    "actual_total": 150000,
    "contingency_amount": 0,
    "contingency_percentage": 0,
    "is_overspend": false,
    "items": []
  }
  ```
- `POST /api/events/:id/budget` -> `201 Created`: Creates a `BudgetItem` for `:id`
- `POST /api/events/:id/budget/generate` -> `201 Created`: Replaces items with deterministic category splits summing to `total_budget`
- `PUT /api/budget/:id` (`PATCH` also supported) -> `200 OK`: Updates `category`, `planned`, `actual`, or `notes`
- `DELETE /api/budget/:id` -> `200 OK`: Deletes a `BudgetItem`

---

## 4. Unmigrated Optional Modules
The following legacy endpoints are **not** implemented in the Express backend; `frontend/src/services/api.ts` handles missing read endpoints gracefully:
- Timeline / Tasks (`/api/events/:id/tasks`, `/api/events/:id/timeline/*`, `/api/tasks/:id`)
- Vendors (`/api/events/:id/vendors`, `/api/vendors/:id`, `/api/vendors/:id/ai-questions`)
- Ideas (`/api/events/:id/ideas`, `/api/events/:id/ideas/generate`, `/api/ideas/:id`)
- Health Score & Copilot (`/api/events/:id/health`, `/api/events/:id/copilot`)
