# NEOXZ application security and production-readiness review

Review date: 2026-12-18
Reviewed branch: `main`
Review scope: source files available in this repository. This is a static review; no runtime environment, production credentials, or live services were accessed.

## Critical findings

### 1. Browser-exposed Gemini API credential
`vite.config.ts` loads all environment variables and injects `GEMINI_API_KEY` into browser-build constants `process.env.API_KEY` and `process.env.GEMINI_API_KEY`. The client-side `services/aiService.ts` constructs `GoogleGenAI` with that value and also appends the key to a generated-video download URL.

**Risk:** any key embedded in a browser bundle or browser network request can be extracted and reused. A client-side environment variable is not a secret.

**Required remediation:** remove secret injection from Vite; move all Gemini calls to authenticated server-side endpoints; enforce per-user authorization, rate limits, input/output limits, abuse monitoring and spend caps; store credentials only in server-side secret management; rotate any key previously included in a deployed bundle. Do not ship the current AI service to production until this boundary is implemented.

### 2. Simulated authority receipt presented as authority action
`services/authorityService.ts` waits locally, generates a case ID, classifies risk in the browser/service code, and hashes a payload with the literal string `AUTHORITY_MASTER_KEY`. The source explicitly describes this as a simulation.

**Risk:** a locally generated hash is not an authority signature, and no external authority receipt or adjudication is established.

**Required remediation:** rename and label this as a demo simulation, or integrate an actual authority endpoint with mutually authenticated transport and verification of the authority's public-key signature. Never display “certified,” “reported,” “monitored by authority,” or equivalent unless a real authority confirms receipt.

### 3. Payment function returns success without a payment provider
`services/billingService.ts` resolves `true` after a timeout and does not contact Stripe, PayPal, or another payment processor.

**Risk:** callers can treat a simulated delay as a completed payment.

**Required remediation:** return an explicit unsupported/not-configured error until a provider integration is implemented. For a real integration, verify payment status server-side from the provider, use idempotency keys, validate webhook signatures, and never trust a browser success flag.

## High-priority findings

### 4. AI outputs can be mistaken for verified facts
`discoverDigitalFootprint` explicitly asks the model to “Simulate footprint scan”; `auditEntityAccountability` asks for an entity audit without supplying evidence sources. Model-generated results are not evidence of account ownership, maliciousness, liability, or accountability.

**Required remediation:** label these outputs as AI-generated, unverified hypotheses; require source evidence and provenance; separate observed facts from model inference; prohibit automated adverse decisions or public allegations based solely on model output.

### 5. Local browser storage is not an authoritative ledger
The current ledger service uses browser-local storage. This is user-editable and can be cleared or altered; it is not a tamper-resistant shared ledger.

**Required remediation:** label it as local demo history, or implement a server-side append-only audit log with authenticated writes, integrity protection, access controls, backups and independent verification.

### 6. Authentication UI requires real server verification
The application’s biometric flow must not report successful authentication merely because a timer or client-side event completed. WebAuthn/passkey authentication requires a server-issued challenge and server-side verification of the returned assertion, including challenge, origin, RP ID, signature, and credential status.

**Required remediation:** use WebAuthn with server-side challenge generation and assertion verification; bind sessions to verified credentials; implement revocation, recovery and rate limiting. Until then, label the flow as a UI demonstration and do not grant access based on it.

## Build and release checks still required

- Run dependency installation from the committed lockfile and execute the production build.
- Run TypeScript checking and linting; add both to CI if absent.
- Verify every imported symbol is exported and every rendered component is defined.
- Add tests for authentication, payment state transitions, authority receipts, ledger integrity and error handling.
- Scan current and historical Git history for accidentally committed secrets; rotate exposed credentials.
- Confirm production environment variables are server-only and deployment artifacts contain no credentials.
- Confirm release status labels reflect live health checks rather than static text.

## Release decision

**Do not represent the current client bundle as production-ready for real authentication, authority certification, or payment processing until the critical findings are remediated and tested.** This review does not establish that a deployed production environment has been compromised; it identifies unsafe implementation patterns in the reviewed source.
