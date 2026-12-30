# Google AI Studio handoff prompt

Use this prompt when opening or importing this codebase in Google AI Studio Build Mode. The codebase is the source of truth; extend it rather than replacing the architecture.

---

You are extending the existing SPARK-SOULS BASS Recruitment Portal.

First inspect the full repository, README, database schema, API routes, assessment question definitions, UI routes and styles. Do not regenerate the project from scratch.

The existing application has:
- Public SPARK-SOULS website.
- Candidate account and application creation.
- Universal reasoning and track-specific specialist assessments.
- Assessment draft saving and submission.
- Candidate status dashboard.
- Founder-only admin console.
- Human review, admission decision and role/division/project assignment.
- Random unique 4-4 BASS identity code.
- Separate one-time activation token, stored hashed and expiring.
- Local SQLite MVP backend.

Your first task is to audit, test and improve the existing implementation without changing working routes or database semantics unnecessarily.

Critical invariants:
1. BASS ID is an identity reference, never a password or authentication secret.
2. Only FOUNDER_ADMIN can access administrative API routes; never rely on hidden frontend controls.
3. Candidate data is private to the candidate and founder.
4. No applicant can grant themselves a role or membership status.
5. No AI-detection score may be treated as proof of cheating.
6. No automatic admission decision is made from objective question scoring.
7. The public website must not invent staff, research outputs, partner institutions, accreditation, clinical services or scientific achievements.
8. Do not label exploratory computational findings as clinical evidence.
9. Keep activation tokens out of logs and store only token hashes.
10. Use migrations and backwards-compatible changes when modifying the database.

Before implementing any new module, report the files and database tables it will affect. After changes, run build, API tests, permission tests, validation tests and mobile layout checks. Keep the application responsive and preserve the current visual identity.

Do not add paid services, cloud APIs or external dependencies without explaining the free/local alternative and the practical limits.
