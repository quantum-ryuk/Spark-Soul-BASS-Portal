# SPARK-SOULS recruitment portal — go-live checklist

Do not open the portal to unrestricted public recruitment until these items are reviewed.

## Organisation and public claims

- [ ] Confirm the exact legal/operating identity behind SPARK-SOULS and the relationship to MOTHERS.
- [ ] Replace generic text with founder-approved wording and a real contact route.
- [ ] Do not claim accreditation, laboratory capability, active partnerships, completed discoveries or clinical capability unless independently true.
- [ ] Add a clear description of whether recruitment is volunteer, paid, project-funded or a mixture.

## Privacy and applicant information

- [ ] Publish a privacy notice naming the responsible data controller and contact route.
- [ ] Specify purposes for collecting applicant names, email addresses, experience, portfolio links and assessment answers.
- [ ] Set a retention period for accepted, unsuccessful and withdrawn applications.
- [ ] Define how applicants can request access, correction or deletion where applicable.
- [ ] Review applicable Indian data-protection requirements and the actual commencement provisions in force at launch.
- [ ] Do not collect patient-identifiable records, controlled-access genomic data or biological sample information through this recruitment portal.

## Security and reliability

- [ ] Use HTTPS on the production domain.
- [ ] Set a cryptographically random `JWT_SECRET` and `COOKIE_SECURE=true`.
- [ ] Change the founder password and enable MFA/passkey at the identity/hosting layer where supported.
- [ ] Verify the founder account is the only account with `FOUNDER_ADMIN`.
- [ ] Test candidate-to-candidate data isolation and server-side admin access denial.
- [ ] Configure email verification, password reset and transactional email before automating invitations.
- [ ] Configure scheduled, off-device backups and test a restore.
- [ ] Review logs to ensure no passwords or activation tokens are recorded.
- [ ] Run dependency and security scans before production deployment.

## Fair assessment and recruitment

- [ ] Pilot each assessment track with test candidates and qualified reviewers.
- [ ] Review questions for ambiguity, accessibility and unnecessary domain bias.
- [ ] Publish expected time, allowed resources, AI disclosure rules and any accommodation route.
- [ ] Train reviewers to score evidence rather than writing style, confidence or institution prestige.
- [ ] Ensure no automatic admission decision is made from the five objective questions alone.
- [ ] Have candidates explain or defend selected answers in an interview where needed.
- [ ] Define whether each role is paid, voluntary, internship-like, advisory or project-contracted before offering it.
- [ ] Sign contribution, confidentiality and IP agreements before proprietary research begins.

## Test run

- [ ] Create one founder test account.
- [ ] Submit one test application for each assessment track.
- [ ] Test draft saving, assessment submission and status display.
- [ ] Test interview, waitlist, not-selected and reassessment paths.
- [ ] Approve a test candidate and issue a BASS ID.
- [ ] Verify that the activation link expires and cannot be reused.
- [ ] Verify role and division assignment after activation.
- [ ] Test the backup and restore procedure.
