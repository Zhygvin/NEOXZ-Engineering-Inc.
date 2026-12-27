# NEOXZ Application Security Review — CISA-Aligned

**Review date:** 2026-12-27  
**Scope:** Source-code inspection of the default branches of `NEOXZ-Engineering-Inc.` and `NEOXZ-BANK`. This is a static source review, not a penetration test, production verification, or certification.

## Executive summary

The reviewed code contains security and trust-boundary risks that should be resolved before either application is represented as production-secure or used for regulated financial workflows.

## Findings

### AS-01 — Client-side AI API key boundary
**Severity:** High if a live credential is bundled into browser-delivered code.  
**Evidence:** `NEOXZ-Engineering-Inc./services/aiService.ts` constructs `GoogleGenAI` in frontend application code using `process.env.API_KEY`. `NEOXZ-BANK/services/geminiService.ts` does the same. The engineering app's `index.html` uses a browser import map for `@google/genai`.

**Risk:** Any secret made available to browser JavaScript can be extracted by a user. Build-time environment substitution does not make a secret confidential.

**Required remediation:**
1. Move all privileged Gemini calls behind a server-side API or serverless function.
2. Keep provider credentials only in server-side secret storage; never prefix them with public-client environment conventions.
3. Add authentication, authorization, per-user quotas, rate limiting, request-size limits, and abuse monitoring to the server endpoint.
4. Rotate any credential that may previously have been exposed in a browser build, source map, log, or public repository.
5. Add CI secret scanning and a release gate that rejects committed credentials.

### AS-02 — Simulated authority receipt and hard-coded signing material
**Severity:** Critical trust-integrity defect; not evidence of an actual credential compromise.  
**Evidence:** `NEOXZ-Engineering-Inc./services/authorityService.ts` explicitly simulates authority transmission and derives `authoritySignature` from a SHA-256 hash containing the literal `AUTHORITY_MASTER_KEY`.

**Risk:** The function can create an object that appears to be an authority receipt without contacting or obtaining a signature from any real authority. A hash with a public hard-coded string is not a digital signature and does not establish non-repudiation.

**Required remediation:**
1. Rename the feature and UI to clearly state “local simulation” until a real authorized integration exists.
2. Do not display “reported,” “received,” “certified,” or “authority-signed” unless confirmed by the actual authority endpoint and cryptographic verification.
3. For a real integration, use an authority-controlled signing key and a documented protocol; verify signatures against a trusted public key and retain the original receipt.
4. Keep simulation records separate from production evidence and audit trails.

### AS-03 — Browser-local ledger presented as immutable
**Severity:** High for audit or financial reliance.  
**Evidence:** `NEOXZ-Engineering-Inc./services/ledgerService.ts` persists the chain in browser `localStorage`, and its own code exposes `resetLedger()`. Hashes are calculated in the same client environment that controls the stored data.

**Risk:** A user or script controlling the browser can edit or delete local records and recompute hashes. This is not tamper-resistant centralized audit storage, durable backup, or a financial ledger.

**Required remediation:**
1. Label this feature “local integrity demo” unless backed by a trusted service.
2. Move authoritative records to an access-controlled server-side datastore.
3. Use append-only or write-once retention controls, authenticated event provenance, server timestamps, key-managed signatures, and independent audit access.
4. Implement tested backups, retention policy, restore procedures, and tamper-evident monitoring.
5. Restrict destructive reset operations to a separately authorized administrative workflow with audit logging.

### AS-04 — Third-party runtime scripts and import map
**Severity:** Medium; deployment configuration must be assessed.  
**Evidence:** `NEOXZ-Engineering-Inc./index.html` loads Tailwind from `cdn.tailwindcss.com`, Google Fonts, and browser import-map dependencies from `esm.sh`.

**Risk:** Runtime dependence on third-party origins expands the software supply-chain and content-injection surface. No Content Security Policy or Subresource Integrity controls were visible in the reviewed HTML.

**Required remediation:**
1. Prefer pinned, locally built production assets over runtime CDN compilation.
2. Establish an explicit Content Security Policy based on the actual application dependencies; begin in report-only mode, then enforce after testing.
3. Add integrity verification where supported and pin dependency versions.
4. Review dependency provenance, update cadence, and vulnerability alerts.

### AS-05 — AI-generated security assessments are not independent security scans
**Severity:** High if relied upon as a security control.  
**Evidence:** `performSecurityScan()` and `analyzeWebResource()` in `services/aiService.ts` send supplied content to a generative model and parse its response as a threat verdict.

**Risk:** Model output is probabilistic and can be incomplete or manipulated by prompt injection. It is not a substitute for deterministic static analysis, dependency scanning, malware analysis, authenticated vulnerability scanning, or human incident response.

**Required remediation:**
1. Label outputs as AI-assisted triage, not verified scan results or proof of safety.
2. Treat analyzed content and model output as untrusted input.
3. Add deterministic scanners and independent validation; preserve evidence and tool/version metadata.
4. Require human review for critical findings and consequential enforcement actions.

## CISA-aligned engineering controls

- Maintain an inventory of production assets, data flows, identities, dependencies, secrets, and external service providers.
- Prioritize exploited vulnerabilities using CISA KEV where applicable, alongside severity, exposure, exploitability, and business impact.
- Establish secure defaults, least privilege, phishing-resistant MFA for privileged accounts, managed secrets, and auditable change control.
- Add CI gates for secret detection, dependency/SCA scanning, SAST, build reproducibility, and release approvals.
- Define incident severity, containment authority, evidence preservation, communications, recovery, and post-incident review.
- Test backup restoration and disaster recovery; do not treat a successful backup job as proof of recoverability.
- Publish a coordinated vulnerability disclosure contact and intake process.
- Measure remediation time, KEV exposure, MFA coverage, secret-scanning coverage, backup-restore success, and incident exercise outcomes.

## Release gate

Do not describe the reviewed applications as CISA-certified, independently audited, production-secure, or suitable for regulated banking based on this review. Before a production release, resolve AS-01 through AS-03, validate the actual deployment configuration, run automated security tests, and obtain an independent review appropriate to the data and financial risk.

## Scope and limitations

This review inspected source files available in the connected GitHub repositories. It did not inspect live hosting, production environment variables, deployed bundles, Cloudflare settings, DNS, identity-provider configuration, database policies, logs, backups, or external API permissions. No live exploit test was performed. Findings describe the reviewed code and must be revalidated against the deployed version.

CISA guidance is used as a technical reference. CISA is a U.S. agency; this document does not determine legal compliance in the Philippines. Applicable Philippine requirements must be assessed separately.
