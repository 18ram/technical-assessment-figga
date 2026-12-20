# DrawingDesk

DrawingDesk is a MERN engineering drawing management system for teams that need a clear view of drawing status, ownership, revision, priority, and deadlines. It includes a responsive React dashboard, a searchable drawing register with list and Kanban views, and a REST API backed by MongoDB.

## Features

- Dashboard statistics for total, in-progress, in-review, and overdue drawings.
- Create, view, edit, and delete engineering drawings.
- Drawing number, title, project, type, revision, assignee, priority, status, due date, and notes.
- Search by drawing number, title, project, or assignee; filter by type, status, priority, and overdue state.
- Switch between a drawing register and a Kanban board organized by status.
- MongoDB persistence through Mongoose, schema constraints, request validation, unique drawing numbers, and centralized API errors.
- Repeatable sample data that preserves existing records and automated API/validation tests.

## Screenshot

![DrawingDesk dashboard with sample engineering drawings](docs/images/dashboard.png)

## Architecture

```mermaid
flowchart LR
  Browser[React dashboard] -->|HTTP /api| API[Express REST API]
  Vite[Vite development server] -->|proxy /api| API
  API --> Validation[Request validation]
  API --> Model[Mongoose drawing model]
  Model --> Mongo[(MongoDB)]
```

The code is split into `frontend/` (React and Vite) and `backend/` (Express, Mongoose, API routes, and tests). The root npm workspace provides shared install, test, and production-build commands.

## Requirements

- Node.js **20.19 or newer** and npm.
- MongoDB running locally or a MongoDB connection string.

## Local development

1. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB database.
2. Install dependencies from the repository root:

   ```sh
   npm ci
   ```

3. Optionally add the sample drawings to the database (existing matching drawings are preserved):

   ```sh
   npm run seed --workspace backend
   ```

4. In separate terminals, start the API and frontend:

   ```sh
   npm run dev:api
   npm run dev:client
   ```

5. Open <http://127.0.0.1:5173>. Vite proxies `/api` requests to the API at <http://127.0.0.1:5000>.

The API requires `MONGODB_URI`; the Vite client can be run separately, but drawing requests need the API and database to be available. `.env` is ignored by Git.

## API

All endpoints are under `/api`. JSON errors use `{ "error": "..." }`. Request validation errors return `400`; duplicate drawing numbers return `409`; missing drawings return `404`.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/drawings` | List drawings; optional `search`, `status`, `type`, `priority`, `project`, and `overdue=true\|false` query filters |
| `GET` | `/api/drawings/stats` | Drawing totals by dashboard status and overdue count |
| `GET` | `/api/drawings/:id` | Read one drawing |
| `POST` | `/api/drawings` | Create a drawing |
| `PATCH` | `/api/drawings/:id` | Update one or more drawing fields |
| `DELETE` | `/api/drawings/:id` | Delete a drawing (returns `204`) |

Example create request:

```json
{
  "drawingNumber": "ARC-2041",
  "title": "Ground floor plan",
  "project": "Harbor Point Tower",
  "type": "Architectural",
  "revision": "C",
  "assignee": "Maya Chen",
  "priority": "High",
  "status": "In Review",
  "dueDate": "2027-01-18",
  "notes": "Coordinate lobby finishes with the interiors package."
}
```

Allowed types: `Architectural`, `Structural`, `Mechanical`, `Electrical`, `Civil`, `Other`. Allowed priorities: `Low`, `Medium`, `High`, `Urgent`. Allowed statuses: `Draft`, `In Progress`, `In Review`, `Approved`. Dates use `YYYY-MM-DD`.

## Tests and production build

Run the backend API and validation tests and build the frontend bundle:

```sh
npm test
npm run build
```

Verified locally: all 3 backend tests pass, the Vite production build completes, and `npm audit` reports no vulnerabilities.

Continuous integration runs both commands on pushes to `main`/`master` and pull requests.

## Code0 activity log

`CODE0-LOG.md` is a blank template for recording genuine Code0-assisted work. Only add an entry when an activity actually took place.

## Known limitations

- The application has no authentication or role-based access control; deploy only in a trusted environment.
- Drawing lists are not paginated, and file attachments/revision history are not implemented.
- API throttling uses an in-memory per-process store; multi-instance deployments should configure a shared rate-limit store.
- MongoDB and the API must be operated separately; this repository does not include deployment infrastructure.
