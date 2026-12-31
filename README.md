# SPARK-SOULS BASS Recruitment Portal

A runnable first release of the SPARK-SOULS public website and BASS application/admission lifecycle. It is designed as a zero-software-licence-cost local MVP that can be tested on Windows 11 before a public deployment is configured.

## Included in this release

- Public SPARK-SOULS website describing the initiative and its intended research direction without inventing achievements, staff or partnerships.
- Candidate application and account creation.
- Server-side assessment draft saving and restoration.
- Universal reasoning questions, a specialist assessment selected by discipline, and an applied research challenge.
- Candidate sign-in and private application-status dashboard.
- Founder-only admin console with applicant search, status filters, assessment review, notes, scoring, interviews, waitlist and admission decisions.
- Founder assignment of role, research division and optional project.
- Random unique BASS IDs in `XXXX-XXXX` format.
- Separate one-time activation link, stored as a hash and expiring after seven days. The BASS ID itself is never an authentication credential.
- Manual acceptance-email draft/copy workflow; no paid email service or domain is required for local testing.
- Audit log for important actions.
- Local SQLite database and database backup script.

## Important product boundaries

- This is an MVP foundation, not an accredited assessment, professional certification, clinical system or established research institute.
- The assessment is a structured selection exercise. It is not an IQ test and is not represented as AI-proof. It uses an open-resource disclosure and human review.
- There is no automated pass/fail admission decision. The founder makes the final decision.
- The first version does not send email automatically. The founder copies the acceptance email draft and sends it using a separate email account after verifying the applicant controls the supplied address out-of-band. Email verification is not integrated in this MVP.
- Research projects, datasets, AI workbench and community discussions are not falsely presented as operational features in this release; they are planned modules.
- Before public recruitment, configure HTTPS, production secrets, email verification/delivery, privacy notice and retention policy, backups, access review and an external security test.

## Requirements

- Windows 11
- Node.js 20.19+ or 22 LTS
- npm
- Internet connection for the initial package installation

Check versions in PowerShell:

```powershell
node -v
npm -v
```

## 1. Extract and configure

Open PowerShell in this project folder.

```powershell
Copy-Item .env.example .env
```

Edit `.env`. Set a cryptographically random JWT secret (at least 32 characters), your founder email and a unique founder password. The server will refuse to start with an empty or short JWT secret.

Example local configuration (replace every placeholder; do not keep example values):

```env
PORT=4000
APP_ORIGIN=http://localhost:5173
NODE_ENV=development
COOKIE_SECURE=false
DATABASE_PATH=./data/spark-souls.sqlite
JWT_SECRET=PASTE_A_RANDOM_SECRET_GENERATED_BELOW
FOUNDER_EMAIL=your-private-founder-email@example.com
FOUNDER_PASSWORD=use-a-unique-password-of-at-least-12-characters
FOUNDER_NAME=SPARK-SOULS Founder
```

Generate a cryptographically random secret with Node.js:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Do not reuse a password or commit the secret to GitHub.

## 2. Install dependencies

```powershell
npm install
```

`better-sqlite3` includes a native Node module. If installation fails, use a supported Node 22 LTS build and retry. Do not install a random prebuilt binary from an unknown website.

## 3. Create your founder account

```powershell
npm run admin:create
```

The script creates the founder account using values in `.env`. It does not create a public admin-registration route. Keep the founder password private and enable device-level security on the workstation.

## 4. Start the application

```powershell
npm run dev
```

Open:

- Public website: http://localhost:5173
- Candidate/member login: http://localhost:5173/login
- Founder console: http://localhost:5173/admin
- API health: http://localhost:4000/api/health

Sign in to the founder console using the credentials from `.env`.

## 5. Test the recruitment lifecycle

1. Open the public website and select **Apply to join**.
2. Create a test applicant account using an email address you control and a unique password.
3. Complete the application form.
4. Complete the universal, specialist and applied challenge sections.
5. Sign out and sign in to the founder account.
6. Open **Applications** in the founder console and review the submitted answers.
7. Enter review notes/score, choose the member role, division and optional project.
8. Select **Approve & issue BASS ID**.
9. Copy the generated BASS ID and one-time activation link from the decision result.
10. Verify the applicant controls the supplied email address out-of-band, then send the activation link privately.
11. Open the activation link in a browser and activate the membership.
12. Sign in as the candidate to view the active BASS identity and assigned access.

For a local test, you can copy the activation link to a private browser session. Treat it like a temporary password: anyone possessing the unused link can activate the membership.

## 6. Database backup

With the app stopped, run:

```powershell
npm run db:backup
```

The backup script writes a timestamped SQLite backup into `backups/`. Copy important backups to a separate physical device. A backup on the same drive is not disaster recovery.

## 7. Production build (not public deployment by itself)

```powershell
npm run build
```

For a same-origin production deployment, set:

```env
NODE_ENV=production
COOKIE_SECURE=true
APP_ORIGIN=https://YOUR-VERIFIED-DOMAIN
JWT_SECRET=YOUR-STRONG-PRIVATE-SECRET
```

Then run `npm start` behind a properly configured HTTPS reverse proxy or hosting platform. Do not expose the local development server directly to the internet. The current local SQLite configuration is for a small MVP and should be migrated to managed PostgreSQL before a multi-user public launch with meaningful private research data.

## Architecture

- Frontend: React 19, Vite, TypeScript-compatible JSX structure, React Router and Lucide icons.
- API: Node.js and Express.
- Local database: SQLite using `better-sqlite3`.
- Password storage: bcrypt hashes.
- Session: signed JWT in an HttpOnly cookie, with server-side user/role lookup.
- Validation: Zod.
- Security basics: Helmet, API rate limits, origin checks on mutations, parameterised SQL and founder-only server routes.

## Current workflow states

- `ASSESSMENT_PENDING`
- `ASSESSMENT_IN_PROGRESS`
- `SUBMITTED_FOR_REVIEW`
- `INTERVIEW`
- `WAITLISTED`
- `REASSESSMENT_REQUIRED`
- `ACCEPTED_PENDING_ACTIVATION`
- `ACTIVE_MEMBER`
- `NOT_SELECTED`

## Before using real applicants

1. Replace placeholder organisation contact details and review the public claims.
2. Add a proper privacy notice naming the data controller, purposes, retention, contact route and applicant rights.
3. Decide how long unsuccessful applications and assessment answers will be retained.
4. Configure an email provider and verified domain before sending activation links automatically.
5. Add email verification and a password-reset process.
6. Review authentication/session security, deployment headers, database backups and incident procedures.
7. Test founder-only permissions and candidate data isolation with separate test accounts.
8. Have the recruitment rubric independently reviewed for relevance, accessibility and fairness before using it to select people.
9. Sign clear contribution, confidentiality and IP agreements before inviting people to work on proprietary research.
10. Do not collect patient-identifiable information or controlled genomic data in this first portal.


hehehagimaru
SamosaChatni@1234
