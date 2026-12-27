# NEOXZ Infrastructure Security Baseline — CISA-Aligned

**Status:** Baseline adopted for engineering planning; technical enforcement is staged pending system inventory and validated deployment context.
**Owner:** NEOXZ Founder / authorized maintainers
**Reference:** CISA (https://www.cisa.gov), including Secure by Design, Cybersecurity Performance Goals, Known Exploited Vulnerabilities (KEV), vulnerability management, coordinated vulnerability disclosure, incident response, and recovery.
**Jurisdiction note:** CISA guidance is used as a technical reference. Applicability of U.S. policy and Philippine law must be assessed separately.

## Mandatory engineering directives

1. **Secure by Design:** Security and privacy requirements are part of design, implementation, review, and release—not deferred to production.
2. **Identity and access:** Enforce least privilege, MFA for privileged accounts, separate production credentials, short-lived tokens where supported, and periodic access review. Never commit credentials, private keys, session cookies, or tokens.
3. **Asset and dependency inventory:** Maintain authoritative inventories for domains/registrars, nameservers, DNS zones and records, DNSSEC, certificates/TLS, hosting, deployment sources, repositories, CI/CD, APIs, data stores, and third-party dependencies.
4. **Vulnerability management:** Scan code and dependencies using available supported tooling. Prioritize CISA KEV-listed vulnerabilities and actively exploited issues; remediate by risk and exposure. Record exceptions, owners, and expiry dates.
5. **Change management:** Use reviewed changes, protected branches where available, reproducible builds, CI checks, minimal permissions, and rollback plans. Do not make destructive production or DNS changes without verified target, backup/rollback, and scoped authorization.
6. **Monitoring and logging:** Enable security-relevant audit logs and alerts where supported. Protect logs from unauthorized modification and avoid collecting unnecessary sensitive data.
7. **Incident response:** Maintain procedures for triage, containment, evidence preservation, credential rotation, notification assessment, eradication, recovery, and post-incident lessons.
8. **Backup and recovery:** Keep access-controlled, versioned backups of critical configuration and data; periodically test restoration and document recovery objectives.
9. **AI-agent safety:** Agents operate only within explicit scopes, use least privilege, validate inputs and outputs, log material actions, and require human approval for irreversible, financial, privilege-changing, or production-impacting actions.
10. **Coordinated vulnerability disclosure:** Provide a clear reporting channel, acknowledge reports, triage and remediate responsibly, and coordinate disclosure without retaliatory action against good-faith authorized research.
11. **IP and provenance:** Maintain ownership/provenance records, access controls for proprietary assets, and documented approvals for third-party code and data.
12. **Release gates:** No production release where critical/high-risk findings remain unreviewed; require documented risk acceptance with accountable owner and expiry where a fix is deferred.

## Infrastructure verification checklist

- [ ] Registrar and account security confirmed
- [ ] Authoritative nameservers and DNS zone reconciled
- [ ] DNSSEC state verified against registrar and zone
- [ ] DNS records reviewed for stale, duplicate, or unintended exposure
- [ ] TLS certificates and HTTPS enforcement verified
- [ ] Hosting account, origin exposure, and access controls reviewed
- [ ] Canonical deployment repository, branch, build, and deploy pipeline confirmed
- [ ] Secret scanning and dependency scanning enabled
- [ ] Branch protection / review gates configured where supported
- [ ] Logs, alerting, backups, and restoration test verified
- [ ] Incident-response contacts and recovery runbook documented
- [ ] Production changes validated and rollback tested

## Execution boundary

This policy document does not itself configure cloud, DNS, registrar, hosting, CI/CD, or runtime controls. Technical enforcement must be performed against the verified production assets and least-privilege connected accounts. Report controls as **implemented** only after configuration and validation evidence exists.

## Reference links

- CISA: https://www.cisa.gov
- Secure by Design: https://www.cisa.gov/securebydesign
- Known Exploited Vulnerabilities Catalog: https://www.cisa.gov/known-exploited-vulnerabilities-catalog
- Cybersecurity Performance Goals: https://www.cisa.gov/cybersecurity-performance-goals
- CISA Resources and Tools: https://www.cisa.gov/resources-tools
