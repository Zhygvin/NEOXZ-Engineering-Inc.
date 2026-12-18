# NEOXZ Engineering Standard

Status: proposed repository baseline. A documented rule is not considered enforced until an automated check exists.

## Source control and dependencies
- Keep source code and configuration in version control; generated build output is not source.
- Declare one package manager per repository and commit its lockfile. Use `npm ci` only when a valid npm lockfile is committed.
- Pin the Node.js major version in local development and CI.
- Review dependency updates for compatibility and known vulnerabilities; do not upgrade major SDK versions without migration tests.

## TypeScript and module boundaries
- Prefer TypeScript for new code. Use `unknown` at untrusted boundaries and validate before use; avoid `any` where practical.
- Keep UI, domain logic, persistence, and external-service adapters separate.
- Do not import server-only modules, credentials, or privileged SDK clients into browser entry points.
- Export stable interfaces and use explicit return types for public service functions where useful.

## Vite and secrets
- Every value compiled into a Vite client bundle is public, including values substituted through `define`.
- Never map `GEMINI_API_KEY`, `API_KEY`, service-account credentials, signing secrets, or privileged tokens into `process.env` in the client bundle.
- Provider API calls requiring a private key must execute in a trusted server-side function. The browser calls that function using authenticated requests.
- Do not store privileged provider keys in localStorage, sessionStorage, browser IndexedDB, or source files.
- Before removing existing client-side key injection, migrate all callers and validate the replacement backend; an unplanned removal may break application features.

## API and security
- Validate request payloads and enforce authentication and resource-level authorization server-side.
- Use provider-maintained token verification libraries where possible. Validate signature, issuer, audience, expiry, and relevant account state.
- Apply rate limits, request-size limits, timeouts, bounded retries, and idempotency to sensitive operations.
- Never log secrets, bearer tokens, passwords, session cookies, or full payment credentials.
- Keep secrets in the deployment platform's secret manager, not frontend environment variables.

## Data integrity and status
- Label fixture, sample, generated, and simulated data as such.
- Do not represent mock transactions, balances, settlements, integrations, or compliance outputs as verified production evidence.
- Health indicators must be based on observed checks and must not display hardcoded production percentages.

## Quality gates
Every pull request should run reproducible dependency installation, lint, type-check, tests, production build, and relevant security checks. A check that did not execute is not a pass. CI should report each stage separately.

## Repository-specific remediation observations
- Current `vite.config.ts` defines `process.env.API_KEY` and `process.env.GEMINI_API_KEY` from `GEMINI_API_KEY`; this can expose a real key in browser output if the value is set during a client build. Verify the deployed bundle and rotate any exposed key.
- Existing AI service modules instantiate `@google/genai` directly from browser-facing code. A secure migration requires a server-side API proxy and caller updates; do not merely delete Vite definitions.
- NEOXZ Banking System declares `@google/genai` version `0.2.1`, while sibling repositories declare 1.x ranges. Assess API compatibility and upgrade deliberately with tests.
- No committed `package-lock.json` was found in this repository at the inspected default-branch path. Choose and commit the canonical lockfile before enforcing `npm ci`.
