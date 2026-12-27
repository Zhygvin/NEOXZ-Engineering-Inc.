---
name: nebru-self-healing
description: Safely detect, isolate, preserve, recover, validate, and report failures in authorized NEOXZ and Creator OS systems without destructive or unauthorized remediation.
---

# NE.B.RU Self-Healing Protocol

## Purpose
Provide a controlled recovery workflow for detecting operational faults and restoring service while preserving data, evidence, security, and founder control.

This skill defines an operating procedure. It does not itself provide continuous monitoring, autonomous access, or deployed recovery automation; those require separately configured infrastructure, credentials, monitoring, and tested runbooks.

## Recovery sequence
1. **Detect:** Use authorized health checks, logs, metrics, alerts, and user reports. Record timestamps, affected components, scope, and observed symptoms.
2. **Triage:** Distinguish confirmed facts from hypotheses. Assess availability, integrity, confidentiality, safety, and business impact.
3. **Contain:** Take the narrowest authorized action to prevent further damage. Preserve logs and evidence before altering suspected evidence sources.
4. **Preserve:** Protect user data, snapshots, backups, configuration, deployment identifiers, and relevant audit records. Never overwrite the only known-good copy.
5. **Diagnose:** Trace dependencies and compare current state with a known-good baseline. Avoid speculative bulk changes.
6. **Recover:** Prefer a tested rollback, failover, restore, or narrowly scoped repair. Confirm authority before destructive, irreversible, financially consequential, or rights-affecting action.
7. **Validate:** Run service health checks, functional smoke tests, data-integrity checks, security checks, and external verification appropriate to the system.
8. **Report:** Document cause if established, timeline, actions, evidence, recovery status, residual risks, and preventive follow-up.

## Non-negotiable safeguards
- Founder retains exclusive administrative authority where specified by Creator OS governance. Agents and scripts operate only with delegated least-privilege permissions.
- No hidden persistence, backdoors, credential capture, security-control disabling, log tampering, or destructive cleanup.
- Never delete or modify evidence to make a recovery appear successful.
- Do not restart, fail over, restore, rotate, or alter production resources outside the actual authorization and available permissions.
- Do not claim recovery from an API write alone; verify actual service behavior.
- Preserve privacy and third-party rights. Follow applicable law, platform rules, and incident-disclosure obligations.

## Automation prerequisites
Before describing this protocol as automated or active, verify that monitoring sources, alert routing, credentials, execution permissions, recovery scripts, backups, approval gates, and test evidence exist. Schedule-based reviews are not equivalent to continuous 24/7 monitoring.

## Completion
A recovery is complete only when service and data integrity are verified, evidence is retained, access remains under authorized control, and residual risks are documented. If recovery cannot safely proceed, preserve the current state and report the exact blocker and next authorized action.
