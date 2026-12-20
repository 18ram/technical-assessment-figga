# Interview explanation guide

## 30-second introduction
DrawingDesk addresses the difficulty of tracking engineering drawings in spreadsheets or messages. Each drawing has a project, priority, assignee, due date and workflow status. I can manage it in a searchable list or a board. React renders the interface, Express handles HTTP requests in Node, and Mongoose validates and persists documents in MongoDB.

## Walk through one create request
1. Form input is React state in Modal.jsx; submission prevents default browser reload.
2. api.js sends a JSON POST request to /api/drawings.
3. Express's JSON middleware parses the request; the route passes the object to validateDrawing.
4. Validation checks required fields, types, enum values, maximum lengths, date validity, and rejects unknown keys. Numbers are uppercased.
5. Drawing.create inserts a MongoDB document via Mongoose. A unique index stops duplicate drawing numbers even under concurrent requests.
6. Server returns 201 and the saved record. UI adds that record to state and recalculates totals. A duplicate returns 409; the form remains open with an error message.

## Key questions
- **Why MongoDB?** Drawing records are naturally documents with a consistent schema and optional notes/assignee. Mongoose adds schema constraints on top of MongoDB.
- **What is REST?** Resource-based HTTP endpoints: GET reads, POST creates, PATCH partially updates, DELETE removes. The resource is a drawing.
- **Why PATCH instead of PUT?** The caller can change one or more fields without providing every field again.
- **Why validate server-side as well as browser-side?** Requests can bypass browser validation. The server is the trust boundary; the database index is a final uniqueness guarantee.
- **What is React state?** Data and UI values that trigger a re-render when updated. Drawing records and search inputs are state; visible rows and counts are derived values.
- **Why use a date string?** A due date is a calendar day, not a timestamp. YYYY-MM-DD strings sort chronologically and avoid timezone conversion errors. Creation/update times are true timestamps.
- **How are errors handled?** API responses carry controlled status codes and optional per-field messages. Fetch helper converts failed HTTP/network responses to Errors; dialogs display these without losing input. No DB errors are exposed to clients.
- **How are tests isolated?** The suite starts a disposable real MongoDB process, clears data before each API test and shuts it down afterward. It does not touch production data.
- **What is intentionally missing?** Multi-user authentication, permissions, attachments, audit logs and server-side pagination. This is a local single-workspace assessment prototype, not production multi-user software.
- **How would you scale it?** Add authentication and ownership, pagination and indexed server-side filters, audit events, validation and rate limits, deployment monitoring and more accessibility tests.

## Before the interview
Open the code and follow a request from the form through the route and model. Try modifying a field, adding a regression test, and explaining each Git commit you actually make. Complete the mandatory Code0 sessions rather than reading this guide as a substitute.
