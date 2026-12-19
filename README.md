# Triage Desk

Triage Desk is a local, single-user issue tracker for small projects. It gives a tester one place to record what went wrong, prioritize it, and see what has been resolved.

## Walkthrough

1. Create an issue with a descriptive title, observed behavior and priority.
2. Search by title or description and filter by status.
3. Edit the issue, change its status to **Resolved**, and save. Reload to check persistence.
4. Delete an issue only after confirming; **Keep issue** cancels the action.

![Triage Desk desktop with sample issues](docs/desktop.png)

[Mobile screenshot](docs/mobile.png)

## Stack and design

- **React + Vite** for the form, list, search, filters and status counts.
- **Node.js + Express** for the JSON API, validation and consistent HTTP responses.
- **MongoDB + Mongoose** for persistent issue records and schema constraints.
- **Node test runner + Playwright** for API/database and browser checks.

```text
React form and list → fetch('/api/issues') → Express routes
                                           → input validation → Mongoose → MongoDB
```

`client/main.jsx` handles display and state; `client/api.js` handles HTTP and maps errors. `server/issues.js` implements CRUD, `server/validation.js` returns field feedback, and `server/model.js` defines persistent data. The server only saves whitelisted fields. React shows success and updates the list only after the API accepts a write.

## Run locally

Prerequisites: Node.js 22.12+ with npm, and a MongoDB instance. Use an existing local MongoDB service or follow the [official MongoDB Docker guide](https://www.mongodb.com/docs/manual/administration/install-community-docker/). The sample URI targets a local database.

```sh
npm ci
cp .env.example .env
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed. Edit `MONGODB_URI` in `.env` to match your database. Open **http://localhost:5173** (or the URL Vite prints). To serve the built frontend and API together, run `npm run build && npm start` and open **http://localhost:3001**. Do not commit `.env`.

For a quick, disposable demo without configuring a database, run `npm run demo` and open **http://localhost:3301**. This starts a temporary MongoDB instance (first run may download the binary); demo records are discarded when you stop it.

## API

| Method and path | Behavior |
| --- | --- |
| GET /api/health | 200 when connected to MongoDB, otherwise 503 |
| GET /api/issues | 200 and issue list, newest created first |
| POST /api/issues | 201 and created issue |
| PUT /api/issues/:id | 200 and updated issue |
| DELETE /api/issues/:id | 204 after deletion |

POST and PUT take `title` (3–100 characters), `description` (3–1000 characters), `status` (`Open`, `In progress`, `Resolved`), and `priority` (`Low`, `Medium`, `High`). The API returns 400 for invalid fields or IDs, 404 for a missing record or API route, and 413 for an oversized payload. The browser retains unsaved text if saving fails.

## Tests

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

Both suites start isolated MongoDB instances and never drop or write to the database in `.env`. The first run can download a MongoDB binary; if your platform cannot fetch it, use a compatible local executable via `MONGOMS_SYSTEM_BINARY`. Browser tests use a temporary application server on port 3301. See [test coverage and demo notes](docs/verification.md).

## AI development experience: Code0

I used the Code0 VS Code extension to review Triage Desk's architecture and test setup at commit `1d8f0bd`. OpenAI Dot helped implement and run the automated tests; Code0 was used for the three code-review activities below, not to generate the implementation.

| Activity | What Code0 showed | Independent verification and outcome |
| --- | --- | --- |
| Review the browser-test setup (Graph → Modules) | The `scripts` module depends on `server`. | [`scripts/browser-server.js`](scripts/browser-server.js) imports the actual Express app and starts it with a disposable MongoDB instance. This confirmed that the successful browser workflow tests exercised the app's real API (the separate recovery test deliberately simulated an error). |
| Review issue-router wiring (Graph → Files) | `app.js` depends on `issues.js`, which depends on `validation.js` and `model.js`. | I checked the imports in [`app.js`](server/app.js) and [`issues.js`](server/issues.js), and confirmed that the router is mounted at `/api/issues`. This identified the files involved in an issue request. |
| Trace validation before persistence (Functions → Triage API Server) | The feature map included the app, issue router, validation, and model files. | I checked the create route and the [invalid-priority test](test/api.test.js). The test verified that Express returns HTTP 400 and the issue list stays empty. The feature view reported one route, so I used source and tests instead of treating the map as a complete endpoint list. |

[Code0 verification notes](docs/code0-checks.md)

## Limitations

This is a local single-user demo, bound to localhost by default. It has no authentication, roles, audit history or server-side pagination. Filtering is client-side, so it is intended for small issue lists. A public GitHub repository shares source code, not a live app or its database.
