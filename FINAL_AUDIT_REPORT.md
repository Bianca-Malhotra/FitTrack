# FitTrack Final Audit Report

**Audit scope:** Read-only source review of the FitTrack React + TypeScript frontend and Spring Boot backend, plus the requested build, lint, and test commands. No application source or configuration was intentionally changed.

**Evidence note:** Findings marked *verified* come from source inspection or commands run during this audit. Reports from prior phases are historical evidence only and were not treated as freshly reproduced behavior.

## Executive summary

- **Demo readiness: Conditional.** The frontend production build succeeds. A working PostgreSQL instance and valid backend environment variables are needed; a live demo was not started or exercised in this audit.
- **Production readiness: Not ready.** The JWT signing key has a predictable code default if `JWT_SECRET` is omitted, the Docker image uses Java 21 while Maven requires Java 25, and Hibernate is configured to update the schema automatically.
- **Dependency CVEs: Not assessed.** The requested verification commands do not scan advisories. No CVE scan or dependency changes were made as part of this read-only audit.

## Module status

| Module | Status | Findings |
|---|---|---|
| Project structure and phase reports | PASS (inspection) | Separate `frontend/` and `fittrack-api/` projects are present. Phase 2, 3, and 4 reports were reviewed: [Phase 2](./PHASE_2_REPORT.md), [Phase 3](./PHASE_3_REPORT.md), and [Phase 4](./PHASE_4_FINAL_REPORT.md). Their prior live checks were not repeated. |
| Authentication, JWT, protected routes | FAIL for production security | Frontend protected pages check for a stored token and backend endpoints require authentication, with auth routes public. However, the application and JWT service both provide a known signing-key fallback when `JWT_SECRET` is absent: [application.properties](./fittrack-api/src/main/resources/application.properties#L13), [JwtService.java](./fittrack-api/src/main/java/com/fittrack/security/JwtService.java#L30). Browser tokens are stored in `localStorage`: [api.ts](./frontend/src/services/api.ts#L80). |
| Profile and Dashboard | PASS (static review; runtime not tested) | Profile updates use the authenticated `/me` endpoint and invalidate the profile cache. Dashboard aggregates profile, goals, metrics, nutrition, and meal data. This audit did not exercise the UI against a running backend. |
| Goals and Daily Metrics | PARTIAL | Saving metrics updates an existing user/date record and the entity declares a user/date unique constraint. Goal save reuses the first existing goal, but the goals table has no user uniqueness constraint, so concurrent first-time saves could create duplicates: [GoalService.java](./fittrack-api/src/main/java/com/fittrack/service/GoalService.java#L25), [Goal.java](./fittrack-api/src/main/java/com/fittrack/entity/Goal.java#L8). This concurrency scenario was not tested. |
| Nutrition and Meal Tracking | PARTIAL | Meal create/list/get and nutrition summary are implemented. Editing and deleting meals are not exposed by the backend: [MealController.java](./fittrack-api/src/main/java/com/fittrack/controller/MealController.java#L19). |
| Progress, Insights, Consistency | PARTIAL | The Progress screen computes weekly metrics, averages, and consistency from logged data. ESLint reports one hook-dependency warning in this screen (see test results). No runtime data scenarios were exercised. |
| AI Coach and no-credential fallback | PASS (static review; runtime not tested) | The service catches LLM errors and returns a deterministic personalized fallback: [AICoachService.java](./fittrack-api/src/main/java/com/fittrack/service/ai/AICoachService.java#L267). Gemini credentials are optional in configuration. The fallback was not invoked against a running backend in this audit. |
| Frontend/backend API and React Query | PASS (static review) | The shared API client attaches bearer tokens, refreshes once after a 401, and retries once. Profile, goal, metric, and goal-progress cache keys are invalidated at their relevant save points. API/network behavior was not exercised end-to-end. |
| PostgreSQL and data integrity | PARTIAL | User email, profile owner, and daily metric user/date uniqueness are declared. `spring.jpa.hibernate.ddl-auto=update` is enabled: [application.properties](./fittrack-api/src/main/resources/application.properties#L7). It can mutate the production schema at application startup and should not substitute for reviewed schema migrations. Goal uniqueness is also not enforced (see above). |
| Docker/deployment | FAIL | The Docker build/runtime images use Java 21, but the Maven project specifies Java 25: [Dockerfile](./fittrack-api/Dockerfile#L1), [pom.xml](./fittrack-api/pom.xml#L43). The Docker image build was not run; this version mismatch is expected to prevent compilation. Compose uses `depends_on` without a PostgreSQL health check, so backend startup can race database readiness: [docker-compose.yml](./docker-compose.yml#L15). |

## Critical and material findings

1. **Critical - predictable JWT signing key if configuration is omitted.** `JWT_SECRET` has a fallback value in [application.properties](./fittrack-api/src/main/resources/application.properties#L13) and is repeated in [JwtService.java](./fittrack-api/src/main/java/com/fittrack/security/JwtService.java#L30). If deployed without the environment variable, tokens can be signed using a publicly known key. Compose requires `JWT_SECRET`, but direct application launches do not.
2. **High - Docker Java version mismatch.** [pom.xml](./fittrack-api/pom.xml#L43) requires Java 25; both stages in [Dockerfile](./fittrack-api/Dockerfile#L1) use Java 21. Docker build was not executed, so the failure is inferred from the configured versions rather than reproduced.
3. **High - automatic production schema changes.** [application.properties](./fittrack-api/src/main/resources/application.properties#L7) sets Hibernate `ddl-auto=update`. Production schema evolution should be handled by explicit migrations and a deliberate validation policy.
4. **Medium - possible duplicate per-user goals under concurrent creation.** [GoalService.java](./fittrack-api/src/main/java/com/fittrack/service/GoalService.java#L25) performs a read-then-insert, while [Goal.java](./fittrack-api/src/main/java/com/fittrack/entity/Goal.java#L8) declares no unique constraint on `user_id`. The race is source-derived and was not reproduced.
5. **Product gap - meal edit/delete are absent.** The backend exposes POST and GET methods only in [MealController.java](./fittrack-api/src/main/java/com/fittrack/controller/MealController.java#L19).
6. **Production security consideration - bearer and refresh tokens are in browser `localStorage`.** This exposes them to same-origin script execution if an XSS issue is introduced. No XSS was demonstrated in this audit.

## Verification results

| Command | Result | Details |
|---|---|---|
| `npm run build` in `frontend/` | PASS | TypeScript and Vite production build completed. Vite emitted a non-fatal warning that the minified JavaScript chunk exceeds 500 kB. |
| `npm run lint` in `frontend/` | PASS with warning | 0 errors, 1 warning: [Progress.tsx](./frontend/src/pages/Progress.tsx#L68) recreates `targets` each render, changing the dependency of a `useMemo` at line 236. |
| `.\mvnw.cmd test` in `fittrack-api/` | BLOCKED / FAIL | Compilation proceeded, but all 4 tests errored while loading the Spring context because PostgreSQL requested password authentication and `DB_PASSWORD` was not supplied. Surefire recorded 3 errors in `ProfileServiceTest` and 1 in `FittrackApiApplicationTests`; there were 0 assertion failures. Database-backed behavior is therefore unverified by this run. |

The Maven result is an environment/configuration block, not evidence that the affected application assertions failed. No live API, browser UI, Docker build, or database migration was run.

## Environment variables

Names and requirements observed in [application.properties](./fittrack-api/src/main/resources/application.properties), [docker-compose.yml](./docker-compose.yml), and [.env.example](./.env.example):

| Variable | Requirement / purpose |
|---|---|
| `DB_PASSWORD` | Required by Docker Compose and needed for the configured PostgreSQL instance; not supplied to the Maven test run. |
| `JWT_SECRET` | Required by Docker Compose. Set a strong random secret for every non-local deployment; do not rely on the source default. |
| `DB_URL` | Optional override; defaults to `jdbc:postgresql://localhost:5432/fittrack` for direct backend launch. Compose supplies the service URL. |
| `DB_USERNAME` | Optional override; defaults to `postgres`. |
| `PORT` | Optional backend port; defaults to `8080`. |
| `CORS_ALLOWED_ORIGINS` | Optional comma-separated allowed origins; defaults to `http://localhost:5173`. |
| `GEMINI_API_KEY` | Optional; without it or when the LLM is unavailable, the code is intended to use the deterministic coach fallback. |
| `GEMINI_MODEL` | Optional model override; defaults to `gemini-2.0-flash`. |
| `VITE_API_BASE_URL` | Optional frontend build-time API base URL; defaults to `http://localhost:8080`. |

No actual API keys, passwords, or configured secret values were included in this report.

## Demo and production readiness

- **Demo:** Frontend build verified. A complete demo remains conditional on a reachable PostgreSQL database and valid backend configuration. The backend tests could not validate the database-backed app because no database password was provided.
- **Production:** Not ready until the JWT default is removed or fails closed, the Docker Java version is aligned with Maven, and database schema migrations/production persistence policies are defined. Also evaluate token storage/XSS protections, Compose readiness health checks, and whether meal edit/delete are required.
- **Not verified:** Live login/refresh, cross-user authorization in a running database, AI fallback invocation, Docker image build, deployment TLS/secret injection, backup/restore, and actual CVE status.
