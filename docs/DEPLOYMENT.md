# Local Run and Deployment Notes

## Supported local demonstration setup

The submitted project is configured for a local demonstration with Vite, one Express backend and a local MySQL Server. This document does not claim that a hosted deployment has been completed.

### Requirements

- Node.js 22 or newer and npm.
- MySQL Server 8.0.x.
- MySQL Workbench recommended for inspecting the DBMS scripts.

### Configure environment

1. Copy `.env.example` to `.env`.
2. Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_NAME` for your local MySQL instance.
3. Keep `DB_NAME=campspace_db` for the supplied scripts.
4. The Express server defaults to port `5000`; Vite defaults to `5173`.
5. Never put database credentials in `VITE_` variables, because those values are exposed to browser code.

### Start the application

Start MySQL Server, then run:

```bash
npm install
npm run dev:all
```

This runs the Vite frontend and the Express/MySQL backend together. The backend creates the database and application tables from `server/schema.sql` when it starts.

To start services separately, use:

```bash
npm run server
```

and:

```bash
npm run dev
```

Verify `http://localhost:5000/api/health` returns a successful response. The Workspace Task Manager is available at `/api/workspace-tasks`; Focus routes are mounted at `/api/focus`.

### Local quality commands

```bash
npm run build
```

The integrated project does not currently define an npm test or lint script. Do not report automated test/lint results unless those checks have been added and run.

## Hosting limitations

`vercel.json` and `public/_redirects` provide single-page-app route fallbacks only; they do not deploy the Express/MySQL backend. Before hosting, configure a remotely reachable database, deploy the Express service separately, set `VITE_API_URL` for the frontend and update the backend CORS allowlist. Keep database credentials on the server.

## Security

- Never include `.env` in a submission archive or repository.
- Do not expose MySQL credentials through variables prefixed with `VITE_`.
- Use a dedicated database account with only the privileges the application needs in any shared environment.
- The code runner executes commands on the machine running the server. It is intended for localhost demonstrations only and must not be exposed publicly without a proper sandbox.
- The current browser email header is a prototype user identifier, not secure authentication.
