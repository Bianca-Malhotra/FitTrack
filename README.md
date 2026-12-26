# FitTrack

FitTrack is a fitness and wellness tracker with a React + TypeScript frontend and a Java Spring Boot API backed by PostgreSQL. The optional Gemini-powered AI Coach falls back to local deterministic guidance when Gemini is not enabled.

## Project layout

- `frontend/` - React, TypeScript, Vite, Tailwind CSS, and React Query.
- `fittrack-api/` - Spring Boot REST API, Spring Security/JWT, JPA, and PostgreSQL.
- `docker-compose.yml` - local PostgreSQL and backend services.
- `.env.example` - safe variable names and empty placeholders; copy it to a local `.env`.

## Requirements

- Node.js 20.19+ (or a current supported LTS) and npm.
- JDK 25 for local backend development (the Maven Wrapper is included).
- Docker Engine with Docker Compose v2 for the containerized local setup.

## Configure environment

From the project root, copy the example and fill in the required local values:

```powershell
Copy-Item .env.example .env
```

Set `DB_PASSWORD` and `JWT_SECRET` in `.env`. Generate a fresh JWT secret locally instead of reusing a sample value:

```powershell
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$bytes = New-Object byte[] 48
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
$rng.Dispose()
```

Paste the generated output into the local `.env` as `JWT_SECRET`. Keep `.env` private and never commit it. The backend requires a JWT secret of at least 32 UTF-8 bytes and fails startup if it is missing or too short.

Available settings:

| Variable | Required | Default / purpose |
|---|---|---|
| `DB_PASSWORD` | Yes for Compose; normally required by PostgreSQL | Database password. |
| `JWT_SECRET` | Yes | Random signing key; at least 32 UTF-8 bytes. |
| `DB_URL` | No | `jdbc:postgresql://localhost:5432/fittrack`; Compose sets its internal database URL. |
| `DB_USERNAME` | No | `postgres`. |
| `SPRING_PROFILES_ACTIVE` | No | Compose defaults to `local`. Use `prod` only with a pre-provisioned schema; add `gemini` to enable Gemini. |
| `PORT` | No | Backend port, `8080`. |
| `CORS_ALLOWED_ORIGINS` | No | Browser origins allowed to call the API; local default is `http://localhost:5173`. Set the exact deployed frontend origin in production. |
| `GEMINI_API_KEY` | No | Omit for local deterministic AI Coach fallback. Required with the `gemini` profile. |
| `GEMINI_MODEL` | No | `gemini-2.0-flash`. |
| `VITE_API_BASE_URL` | No | Frontend build-time API URL; local default is `http://localhost:8080`. |

Spring AI chat is disabled by default so the application can start without Gemini credentials. To enable Gemini in Compose, set `SPRING_PROFILES_ACTIVE=local,gemini` and provide `GEMINI_API_KEY`.

## Database setup

### Docker Compose (recommended for local use)

Docker Compose reads `.env` from the project root. Start the database and backend:

```powershell
docker compose up --build
```

The database and API ports are bound to localhost only. Compose waits for PostgreSQL's health check before starting the API and stores database files in the named `fittrack_pgdata` volume. Stopping the services does not remove that volume.

### Existing PostgreSQL instance

Create a database named `fittrack`, then set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` in the shell or your local environment manager before starting the backend. Do not put credentials in source files or command history.

The normal local profile retains Hibernate schema update behavior for the existing project. The `prod` profile switches Hibernate to schema validation; the project does not currently include a database migration tool or production schema bootstrap. Provision and review the schema before using that profile. No startup migration should be used to replace a backup or schema review.

## Install and run

### Frontend

```powershell
Set-Location frontend
npm ci
$env:VITE_API_BASE_URL = "http://localhost:8080"
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). For a production frontend build, set `VITE_API_BASE_URL` to the deployed API URL before running `npm run build`; Vite embeds this value at build time.

### Backend without Compose

Set the required backend variables in the current shell or a local environment manager, then run:

```powershell
Set-Location fittrack-api
.\mvnw.cmd spring-boot:run
```

The API listens on port `8080` by default. Direct Maven launches do not automatically read the root `.env`; configure the variables in the process environment first.

## Test and build

From `frontend/`:

```powershell
npm run build
npm run lint
```

From `fittrack-api/`:

```powershell
.\mvnw.cmd test
.\mvnw.cmd clean package
```

Backend tests use an isolated in-memory H2 database and a generated test-only JWT key. They do not read or modify the local PostgreSQL database. The production/runtime datasource remains PostgreSQL.

## Deployment preparation

1. Build the frontend with the correct `VITE_API_BASE_URL`.
2. Provide `DB_PASSWORD`, a strong `JWT_SECRET`, and `CORS_ALLOWED_ORIGINS` through the deployment platform's secret/environment manager; do not upload `.env`.
3. Use `SPRING_PROFILES_ACTIVE=prod` after provisioning a schema compatible with the JPA entities. The profile validates, rather than automatically changing, the schema.
4. If Gemini is needed, set `GEMINI_API_KEY` and activate `prod,gemini`; otherwise leave the API disabled and use the deterministic coach fallback.
5. Terminate HTTPS at the deployment ingress/reverse proxy and keep PostgreSQL private to the application network. Configure backups and restore testing before storing production data.

The Compose file is intended for local development/demo use. It does not configure TLS termination, production monitoring, database backup policy, or a schema migration workflow. Production readiness depends on those deployment-specific controls.
