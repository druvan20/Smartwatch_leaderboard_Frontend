# Smartwatch Leaderboard Platform — Angular 20 Frontend

Angular 20 standalone UI for the Smartwatch Leaderboard platform (HU SPARK assignment).

## Stack

- Angular 20 (standalone components)
- TypeScript, RxJS, Angular Router, Reactive Forms
- NgRx Store (auth/session state)
- Angular Material + custom design tokens
- Karma + Jasmine unit tests
- Mock API (`mock-api/server.cjs` + `json-server.json`)

## Prerequisites

- Node.js 20+
- npm 10+

## Setup & Run

```bash
npm install
npm run mock-api   # Terminal 1 — http://localhost:8080
npm run mock-api:verify   # optional — confirms the correct server is up
npm start          # Terminal 2 — http://localhost:3000
```

**Moving to another PC or merging into the course zip?** See [SETUP_NEW_MACHINE.md](./SETUP_NEW_MACHINE.md).

### Troubleshooting “Unable to load tasks”

If **My Tasks** or **Challenges** show errors and the toast says the API route was not found:

1. **Only one process** may use port `8080`. Plain `json-server` does **not** implement `/user/:id/task-progress` or `/task` — you need the **custom** server.
2. Stop whatever is on 8080 (Windows):

   ```bash
   netstat -ano | findstr :8080
   taskkill /PID <pid> /F
   ```

3. Start the correct API:

   ```bash
   npm run mock-api
   ```

   You must see: `Mock API listening on http://localhost:8080` (not `JSON Server started`).

4. Verify:

   ```bash
   npm run mock-api:verify
   ```

| Service   | URL                      |
|-----------|--------------------------|
| Frontend  | http://localhost:3000    |
| Mock API  | http://localhost:8080    |

## Test Credentials

| Role  | Email                     | Password     |
|-------|---------------------------|--------------|
| Admin | alex.smith1@example.com   | Password@123 |
| User  | jane.wilson2@example.com  | Password@123 |

## Milestone 1 Features

- App shell with role-aware navbar
- Health check (`GET /health`) at `/health`
- Auth: register, login, logout with session stored in `localStorage`
- `X-Session-Id` attached via HTTP interceptor on protected calls
- Global error interceptor (toast notifications)
- `AuthGuard` + `RoleGuard` with `/unauthorized` page
- Admin task list preview at `/admin/tasks`


## Testing

Unit tests use **Karma + Jasmine** (Angular default), not Jest:

```bash
npm test              # single run (ChromeHeadless)
npm run test:watch    # watch mode
npm run test:coverage # coverage report + thresholds in karma.conf.js
```

Coverage thresholds (`karma.conf.js`): **≥ 75%** for statements, lines, functions, and branches.

## Project Structure

```
src/app/
  core/           # services, guards, interceptors, NgRx auth state, models
  features/       # page-level smart components (auth, health, dashboard, tasks)
  shared/         # presentational components (navbar, auth-layout, chips, badges)
src/environments/ # apiBaseUrl per environment
mock-api/         # custom Express/json-server auth + health routes
json-server.json  # seed data
```

## API Integration (Mock)

Base URL: `environment.apiBaseUrl` → `http://localhost:8080`

| Method | Endpoint           | Description                          |
|--------|--------------------|--------------------------------------|
| GET    | `/health`          | `{ status: "UP", timestamp }`        |
| POST   | `/auth/register`   | Create user (ROLE_USER)              |
| POST   | `/auth/login`      | Returns `sessionId`, `user`          |
| POST   | `/auth/logout`     | Clears server session (send header)  |
| GET    | `/tasks`           | Protected — requires `X-Session-Id`  |

### Session flow

1. `POST /auth/login` → response includes `sessionId`
2. Frontend saves session to `localStorage` (`sw_session`, `sw_user`)
3. NgRx auth state updated
4. All protected requests include header: `X-Session-Id: <sessionId>`
5. `POST /auth/logout` + clear `localStorage` → redirect `/login`

### Example login (curl)

```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"alex.smith1@example.com\",\"password\":\"Password@123\"}"
```

## Environment Config

`src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080',
};
```

Production uses `environment.prod.ts` (update `apiBaseUrl` to your Spring Boot host when available).

## Route Access Matrix

| Route                    | Access        |
|--------------------------|---------------|
| `/login`, `/register`    | Public        |
| `/health`                | Public        |
| `/dashboard`, `/tasks`, `/challenges`, `/leaderboard` | Authenticated |
| `/admin/*`               | ROLE_ADMIN    |
| `/unauthorized`          | Public        |
