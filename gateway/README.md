# NEOXZ Shared API Gateway

A separately deployable Node.js 22 service intended to centralize authenticated backend access for NEOXZ applications.

## Current scope

- Firebase ID-token verification, including revocation checks.
- Server-side Gemini API calls; the Gemini key is read only by the gateway process.
- Strict request validation and a 32 KB JSON body limit.
- Per-user in-memory rate limit (20 requests per minute per gateway instance).
- Explicit CORS origin allowlist.
- Liveness and readiness endpoints.

## Local setup

1. Install Node.js 22.
2. From this directory run `npm install`.
3. Configure `FIREBASE_PROJECT_ID`, `GEMINI_API_KEY`, and `NEOXZ_ALLOWED_ORIGINS`.
4. Provide Firebase Admin Application Default Credentials using a local development identity.
5. Run `npm test`, `npm run check`, then `npm start`.

Do not commit .env files or service-account JSON credentials.

## API

`POST /v1/ai/generate`

Headers: `Authorization: Bearer <Firebase ID token>`, `Content-Type: application/json`

Body: `{"prompt":"..."}`

Response: `{"text":"..."}`

## Cloud Run deployment

- Build from the `gateway/` directory.
- Set `FIREBASE_PROJECT_ID` as a non-secret environment variable.
- Store `GEMINI_API_KEY` in Google Secret Manager and expose it to the service as an environment variable.
- Attach a dedicated runtime service account with only the required Secret Manager access.
- Enable Firebase Admin token verification for the intended Firebase project.
- Set `NEOXZ_ALLOWED_ORIGINS` to exact production frontend origins.
- Require authenticated requests at the application layer; do not enable public invoker access unless an approved edge/authentication design requires it.
- Configure Cloud Run request concurrency, min/max instances, CPU/memory, and billing limits appropriate to the workload.

## Production limitations to resolve before broad adoption

The in-memory rate limiter is per instance and resets on restart; replace it with a shared store (for example, Memorystore/Redis) or enforce equivalent distributed quotas at the edge before relying on it for financial or abuse-sensitive workloads. Add structured audit events, tracing, provider timeout/retry policy, automated dependency scanning, and endpoint-specific authorization before exposing additional APIs. This initial gateway exposes only AI generation; it does not expose banking, transaction, balance, or payment operations.

## Security notes

- Never pass Gemini credentials to browser code or use Vite `define` to inject them.
- A Firebase-authenticated identity is not automatically authorized for every future resource. Add explicit role/resource checks before adding privileged routes.
- Readiness reports configuration presence, not a successful upstream Gemini or Firebase probe.
- No production deployment or compliance certification is implied by this source code.
