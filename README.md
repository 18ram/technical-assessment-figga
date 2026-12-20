# DrawingDesk

A small full-stack MERN application for tracking engineering drawings from assignment to issue. Designed for structural steel detailing and other drawing-based project workflows, where spreadsheet trackers can make ownership, deadlines and status difficult to follow.

## Features

- Create, view, edit and delete drawing records with a confirmed deletion.
- Dashboard totals for all drawings, active work, issued drawings and overdue deadlines.
- List and Kanban-style board views; search by drawing number, title, project, assignee or type.
- Filter by project, status and priority; assign work and track due dates.
- MongoDB persistence, unique drawing numbers, server-side validation and field-level error feedback.
- Responsive UI, keyboard-operable dialogs, loading and empty states, network-error handling, retry and success notifications.

## Architecture

```text
Browser (React + Vite)
  App / Modal / reusable components
             |
             | JSON over HTTP (/api/drawings)
             v
Node.js + Express
  Routes -> input validation -> model
             |
             v
Mongoose -> MongoDB (drawings collection)
             |
             v
Express response -> React state -> dashboard/list/board
```

| Layer | Technology | Role |
|---|---|---|
| UI | React, Vite, CSS, lucide-react | Form state, presentation, search/filter |
| API | Node.js, Express | REST routes and HTTP error handling |
| Database | MongoDB, Mongoose | Durable documents, schema and unique index |
| Tests | Node test runner, Supertest, mongodb-memory-server, Playwright Core | Unit/API integration and browser smoke workflows |

## Project structure

```text
DrawingDesk/
  client/
    index.html
    vite.config.js
    src/                 React components, API client, constants, styles
  server/
    src/
      app.js             Express application
      index.js           MongoDB connection and server startup
      models/            Drawing schema and unique index
      routes/            Drawing CRUD
      middleware/        Validation and centralized errors
      seed.js            Optional sample data
      demo.js            Temporary demo with real MongoDB
      sample.js          Example records
    test/                Validation and API integration tests
  docs/                  Demo script, interview guide, Code0 log, screenshots
  .github/workflows/     Build and test CI
  .vscode/               Code0 extension recommendation
  compose.yaml           Optional local MongoDB container
  .env.example          Environment configuration example
  package.json          Development commands
```

## Installation and execution

Prerequisites: Node.js 20.19+ (Node 22 recommended), npm, and Git. For persistent storage install MongoDB Community Server, use Docker Desktop or configure a MongoDB Atlas database. VS Code is needed for mandatory Code0 assessment activities.

Open a terminal inside the project root:

```bash
npm ci
```

### Option A: quick temporary demonstration (no MongoDB installation)

```bash
npm run build
npm run demo
```

Open http://localhost:5000. The demo starts a temporary, real MongoDB process and inserts sample records. The first run downloads a MongoDB binary (internet access required). All demo data is discarded on exit. Use Option B for persistence across restarts.

### Option B: normal development with persistent MongoDB

1. Start MongoDB. If you have Docker Desktop, run:

   ```bash
   docker compose up -d
   ```

   Alternatively, start a local MongoDB Community Server on port 27017, or use your own Atlas connection string and correctly configured database user/network access.

2. Copy the environment example:

   Windows PowerShell: `Copy-Item .env.example .env`

   macOS/Linux: `cp .env.example .env`

   Edit `.env` as needed; **never commit secrets**. Local defaults:

   ```dotenv
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/drawingdesk
   ```

3. Optionally populate the database with fictional drawings. Seed only inserts missing sample drawing numbers.

   ```bash
   npm run seed
   ```

4. Run frontend and backend together:

   ```bash
   npm run dev
   ```

   Frontend: http://localhost:5173. API health: http://localhost:5000/api/health.
   The Vite development proxy is configured for the default API port 5000. If you change the port, adjust client/vite.config.js as well.

5. To run the production build locally:

   ```bash
   npm run build
   npm start
   ```

   Open http://localhost:5000. Express serves both the compiled client and API, avoiding cross-origin configuration.

## Data and API

A drawing includes number (unique, uppercase), title, project, type, status, priority, assignee, dueDate, notes and automatically maintained createdAt/updatedAt timestamps. A due date is a date-only YYYY-MM-DD string, and an issued drawing is never marked overdue.

| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| GET | /api/health | Database connectivity | 200 |
| GET | /api/drawings | List drawings (most recently created first) | 200 |
| GET | /api/drawings/:id | Read one record | 200 |
| POST | /api/drawings | Create a record | 201 |
| PATCH | /api/drawings/:id | Update supplied fields | 200 |
| DELETE | /api/drawings/:id | Delete a record | 204 |

Example creation payload:

```json
{
  "number": "SD-115",
  "title": "Beam connection detail",
  "project": "Riverside Commercial",
  "type": "Shop drawing",
  "status": "To do",
  "priority": "High",
  "assignee": "Maya Rao",
  "dueDate": "2027-01-15",
  "notes": "Coordinate with structural drawings."
}
```

Validation rejects missing/blank required fields, invalid enumerations and dates, unexpected keys, non-string values and overlong input. Duplicate drawing numbers return 409; invalid request/ID returns 400; missing records return 404; unexpected server failures return 500 without internal stack traces.

## Screenshots and demonstration

See [demonstration steps](docs/DEMO.md).
Actual browser captures (generated by the smoke test):

![Drawing dashboard](docs/dashboard.png)

![Status board](docs/board.png)

![Create drawing dialog](docs/create-drawing.png)

![Mobile dashboard](docs/mobile.png)

These screenshots use fictional sample records.

## Testing

```bash
npm test
npm run build
```

**Verified results (20 December 2026):** 11/11 unit and API tests passed, the production build succeeded, and the browser smoke workflow passed against real temporary MongoDB.

The unit and API tests use a real isolated temporary MongoDB, with no dependency on the configured persistent database. The first run may download a MongoDB binary. The suite verifies validation, connection health, create/read/update/delete, unique drawing numbers, invalid IDs, missing records, rejected invalid updates and controlled API errors.

Optional browser smoke test:

```bash
npx playwright-core install chromium
npm run build
npm run test:browser
```

If using a preinstalled compatible Chromium binary, set CHROME_PATH to its executable before running the test. The browser smoke test exercises list/board, search/filter, create, reload, update, duplicate rejection, delete and mobile layout, and saves screenshots.

## Known limitations

- Local single-workspace tracker; no user authentication or role-based authorization. Do not expose the unauthenticated API with real/private data to the public internet.
- Client-side filtering assumes a modest dataset; production would need pagination, server-side search and access-controlled records.
- No attachment upload, notifications, audit history or collaborative real-time updates.
- Temporary demo mode intentionally resets data on exit; persistent mode retains data through MongoDB.
- No live public deployment is included. GitHub repository publication requires the candidate's authenticated GitHub account.

## Code0 usage experience — completion required

The starter implementation was created without access to the mandatory Code0 VS Code extension. This section must be completed with **3–5 genuine activities** before submitting the technical assessment. See [Code0 activity log](docs/CODE0-LOG.md) for specific suggested sessions, verification steps and the actual evidence template.

Extension: https://marketplace.visualstudio.com/items?itemName=frigga.code0

Do not claim activities not performed. Review the suggestions independently, run tests, and describe actual changes and results here.

## Candidate handoff

See [interview walkthrough](docs/EXPLAIN.md) and [demo script](docs/DEMO.md). Understand each implementation choice, perform the Code0 sessions, then publish and submit the repository.
