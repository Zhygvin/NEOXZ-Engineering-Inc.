# NEOXZ AI Gateway Migration — Contract and Blocker Assessment

## Scope

This document records the compatibility work required to move browser-side Gemini calls from `services/aiService.ts` to the authenticated shared gateway without removing existing product workflows.

## Caller map observed in `App.tsx`

| Existing function | UI consumer | Required server capability |
|---|---|---|
| `fastResponse(prompt)` | Neural Thinker / FAST | Text generation |
| `complexThink(prompt, imageBase64?)` | Neural Thinker / DEEP | Text + optional image input + model/thinking configuration |
| `generateSovereignImage(prompt, aspectRatio)` | Media Factory / IMAGE | Image generation + validated image response transport |
| `generateSovereignVideo(prompt, aspectRatio)` | Media Factory / VIDEO | Long-running video operation, status polling, secure result delivery |
| `analyzeWebResource(resourceInfo)` | Web Guardian | Schema-constrained JSON analysis |

The service module additionally exports `performSecurityScan`, `generateBreachDossier`, `discoverDigitalFootprint`, and `auditEntityAccountability`. These were not found as active UI call sites in the inspected `App.tsx`, but their exports are retained in the compatibility inventory until the complete repository call graph is reviewed.

## Blocking architecture issue: no Firebase client identity

The gateway requires a Firebase ID token and verifies it with Firebase Admin. The inspected frontend has no Firebase client SDK dependency, no Firebase initialization/auth module, and no token-producing authenticated session. Its login flow is a local UI state transition and biometric/badge mock flow; it does not establish a Firebase-authenticated principal.

Therefore the browser cannot yet call the gateway securely. Do not weaken the gateway by accepting unauthenticated requests or trusting a user ID supplied in JSON. Before caller migration, implement a real identity provider/session that issues Firebase ID tokens, or formally choose and implement another server-verifiable identity system. The current simulated login controls must not be represented as server-verified identity.

## Required endpoint contract expansion

Keep the current `POST /v1/ai/generate` text route backward-compatible. Add explicit, separately validated operations rather than a generic arbitrary Gemini passthrough:

- `POST /v1/ai/analyze`: bounded text and optional image input; fixed server-side model selection; structured JSON schema selected by a server-owned operation identifier.
- `POST /v1/media/images`: bounded prompt and allowlisted aspect ratio; image bytes returned through a controlled response or short-lived object URL.
- `POST /v1/media/videos`: create an authenticated job and return a job ID; poll a user-authorized job status; deliver completed media through short-lived signed storage URLs. Do not hold a single HTTP request open for the whole generation.
- Add server-owned operation schemas for Web Guardian and the other retained analysis exports. Do not accept arbitrary model names, arbitrary provider configuration, or caller-supplied response schemas.

## Security and correctness findings in the existing service

1. `generateSovereignVideo` currently appends the Gemini API key to the video download URL query string. This must be eliminated in the server migration; credentials must never be placed in browser URLs or returned to the client.
2. `performSecurityScan(content, type)` currently constructs a text-only prompt and does not attach image bytes when `type === 'IMAGE_BASE64'`. The migration must define and test real image handling rather than preserving a misleading image-scan label.
3. `discoverDigitalFootprint(email)` explicitly prompts the model to simulate a footprint scan. It must remain labeled as simulated AI output unless replaced by authorized, actual integrations; it must not be represented as discovery of real connected accounts.
4. `reportToAuthority` is a local simulation and derives a purported authority signature using a hardcoded string. It is not a real authority transmission or verifiable third-party signature. It is outside this Gemini gateway migration and should be separately relabeled/replaced before production claims.
5. The current Vite config injects `GEMINI_API_KEY` into `process.env.API_KEY` and `process.env.GEMINI_API_KEY`. Keep this finding open until all browser provider calls have been migrated and a production bundle scan proves no key is present. Rotate any key confirmed exposed in a published bundle.

## Required identity and authorization design

- Establish the authenticated session before enabling AI actions.
- Verify Firebase ID tokens server-side with revocation checking.
- Authorize each operation by server-side role/entitlement, not merely by possession of any valid token.
- Enforce per-user and per-operation quotas in a shared store or edge quota system before production; the current in-memory limiter is instance-local.
- Keep generated media job ownership bound to the authenticated UID; reject cross-user job lookups.
- Apply payload limits, MIME sniffing, image dimension/size caps, provider timeouts, safe error mapping, and audit events.
- Never accept banking balances, payment commands, transaction instructions, or privileged resource identifiers through these AI endpoints.

## CI and release gates

- Commit a reviewed, deterministic root `package-lock.json` and gateway `package-lock.json`; remove CI lockfile bootstrapping once lockfiles are committed.
- Run the frontend production build and gateway tests on every relevant pull request.
- Add contract tests for every migrated function and mock provider adapters in unit tests.
- Scan built frontend assets for secret patterns and verify the exact known test sentinel is absent.
- Run staging integration tests with dedicated test credentials before production configuration.
- Do not deploy or remove Vite key injection until the above gates pass.

## Current status

- Shared text gateway: implemented; unit/integration tests and Docker build passed in CI.
- Firebase client identity: **not implemented; blocks secure frontend migration**.
- Full endpoint coverage: not implemented.
- Frontend callers: not migrated.
- Browser key injection: still present; unresolved security finding.
- Deterministic lockfiles: not committed.
- Production deployment: not performed.
