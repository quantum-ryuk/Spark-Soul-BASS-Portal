import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, randomUUID, createHash, randomInt } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { db, audit } from './db.js';
import { questionsForTrack, correctOptions, assessmentVersion, trackLabels } from './questions.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const APP_ORIGIN = (process.env.APP_ORIGIN || 'http://localhost:5173').replace(/\/$/, '');
const JWT_SECRET = process.env.JWT_SECRET || '';
const COOKIE_SECURE = process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production';
const isProduction = process.env.NODE_ENV === 'production';
const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..');

if (JWT_SECRET.length < 32) {
  throw new Error('Set JWT_SECRET in .env to a cryptographically random value of at least 32 characters before starting the server.');
}
const signingSecret = JWT_SECRET;

app.disable('x-powered-by');
app.set('trust proxy', isProduction ? 1 : false);
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: isProduction ? undefined : false,
}));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

const allowedOrigins = new Set([APP_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173']);
app.use('/api', (req, res, next) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (origin && !allowedOrigins.has(origin.replace(/\/$/, ''))) {
    return res.status(403).json({ error: 'Request origin is not allowed.' });
  }
  next();
});

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: 'draft-7', legacyHeaders: false });
const applicationLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false });
const activationLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false });

const cookieOptions = {
  httpOnly: true,
  secure: COOKIE_SECURE,
  sameSite: 'lax',
  path: '/',
  maxAge: 8 * 60 * 60 * 1000,
};

function setSession(res, user) {
  const token = jwt.sign({ sub: user.id }, signingSecret, { expiresIn: '8h', issuer: 'spark-souls-bass' });
  res.cookie('ss_session', token, cookieOptions);
}

function clearSession(res) {
  res.clearCookie('ss_session', { ...cookieOptions, maxAge: undefined });
}

function requireAuth(req, res, next) {
  const token = req.cookies?.ss_session;
  if (!token) return res.status(401).json({ error: 'Please sign in to continue.' });
  try {
    const payload = jwt.verify(token, signingSecret, { issuer: 'spark-souls-bass' });
    const user = db.prepare('SELECT id, email, full_name, role, created_at FROM users WHERE id = ?').get(payload.sub);
    if (!user) return res.status(401).json({ error: 'Account not found.' });
    req.user = user;
    next();
  } catch {
    clearSession(res);
    return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  }
}

function requireFounder(req, res, next) {
  if (!req.user || req.user.role !== 'FOUNDER_ADMIN') {
    return res.status(403).json({ error: 'Founder access is required for this action.' });
  }
  next();
}

function appForUser(userId) {
  return db.prepare(`
    SELECT a.*, u.email, u.full_name
    FROM applications a JOIN users u ON u.id = a.user_id
    WHERE a.user_id = ?
  `).get(userId);
}

function safeApplication(row) {
  if (!row) return null;
  return {
    id: row.id,
    reference: row.reference,
    discipline: row.discipline,
    disciplineLabel: trackLabels[row.discipline] || row.discipline,
    expertise: row.expertise,
    experience: row.experience,
    motivation: row.motivation,
    portfolioUrl: row.portfolio_url,
    availability: row.availability,
    status: row.status,
    submittedAt: row.submitted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    reviewerScore: row.reviewer_score,
    bassCode: row.bass_code,
    assignedRole: row.assigned_role,
    assignedDivision: row.assigned_division,
    assignedProject: row.assigned_project,
  };
}

function makeReference() {
  return `SS-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;
}

function makeBassCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let first = '';
  let second = '';
  for (let i = 0; i < 8; i += 1) {
    const char = alphabet[randomInt(0, alphabet.length)];
    if (i < 4) first += char;
    else second += char;
  }
  return `${first}-${second}`;
}

function makeActivationToken() {
  return randomBytes(32).toString('base64url');
}

function tokenHash(token) {
  return createHash('sha256').update(token).digest('hex');
}

function createActivationFor(application) {
  const token = makeActivationToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare(`
    UPDATE applications
    SET activation_token_hash = ?, activation_expires_at = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(tokenHash(token), expiresAt, application.id);
  return `${APP_ORIGIN}/activate?token=${encodeURIComponent(token)}`;
}

function getAdminApplication(id) {
  const row = db.prepare(`
    SELECT a.*, u.email, u.full_name
    FROM applications a JOIN users u ON u.id = a.user_id
    WHERE a.id = ?
  `).get(id);
  if (!row) return null;
  const submission = db.prepare('SELECT * FROM assessment_submissions WHERE application_id = ? ORDER BY submitted_at DESC LIMIT 1').get(id);
  let parsedAnswers = null;
  if (submission) {
    try { parsedAnswers = JSON.parse(submission.answers_json); } catch { parsedAnswers = null; }
  }
  const membership = db.prepare('SELECT * FROM memberships WHERE application_id = ?').get(id);
  return {
    application: {
      id: row.id,
      reference: row.reference,
      name: row.full_name,
      email: row.email,
      discipline: row.discipline,
      disciplineLabel: trackLabels[row.discipline] || row.discipline,
      expertise: row.expertise,
      experience: row.experience,
      motivation: row.motivation,
      portfolioUrl: row.portfolio_url,
      availability: row.availability,
      status: row.status,
      reviewerScore: row.reviewer_score,
      reviewerNotes: row.reviewer_notes,
      assignedRole: row.assigned_role,
      assignedDivision: row.assigned_division,
      assignedProject: row.assigned_project,
      bassCode: row.bass_code,
      submittedAt: row.submitted_at,
      createdAt: row.created_at,
    },
    assessment: submission ? {
      version: submission.assessment_version,
      answers: parsedAnswers,
      aiDisclosure: submission.ai_disclosure,
      objectiveScore: submission.objective_score,
      objectiveTotal: submission.objective_total,
      submittedAt: submission.submitted_at,
      reviewerScore: submission.reviewer_score,
      reviewerNotes: submission.reviewer_notes,
    } : null,
    membership: membership ? {
      bassCode: membership.bass_code,
      role: membership.member_role,
      division: membership.division,
      project: membership.assigned_project,
      status: membership.status,
      activatedAt: membership.activated_at,
    } : null,
  };
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'spark-souls-bass', version: '0.1.0' }));

app.get('/api/public-config', (_req, res) => {
  res.json({
    organisation: 'SPARK-SOULS',
    parent: 'MOTHERS',
    applicationOpen: true,
    researchStatus: 'initiative_in_formation',
    assessmentVersion,
  });
});

app.post('/api/applications', applicationLimiter, async (req, res) => {
  const schema = z.object({
    fullName: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(190),
    password: z.string().min(12).max(72),
    discipline: z.enum(Object.keys(trackLabels)),
    expertise: z.string().trim().min(10).max(500),
    experience: z.string().trim().min(3).max(300),
    motivation: z.string().trim().min(150).max(4000),
    portfolioUrl: z.string().trim().url().max(500).optional().or(z.literal('')),
    availability: z.string().trim().max(250).optional().or(z.literal('')),
    consent: z.literal(true),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Please review the application fields.', details: parsed.error.flatten() });

  const values = parsed.data;
  const email = values.email.toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: 'An account with this email already exists. Sign in to check its application status.' });

  const userId = randomUUID();
  const applicationId = randomUUID();
  const reference = makeReference();
  const passwordHash = await bcrypt.hash(values.password, 12);
  const tx = db.transaction(() => {
    db.prepare(`INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, 'APPLICANT')`)
      .run(userId, email, passwordHash, values.fullName);
    db.prepare(`
      INSERT INTO applications (
        id, reference, user_id, discipline, expertise, experience,
        motivation, portfolio_url, availability, consent_at, assessment_version
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      applicationId, reference, userId, values.discipline, values.expertise,
      values.experience, values.motivation, values.portfolioUrl || null,
      values.availability || null, new Date().toISOString(), assessmentVersion,
    );
    audit(userId, 'APPLICATION_CREATED', 'application', applicationId, { reference, discipline: values.discipline });
  });
  try {
    tx();
  } catch (error) {
    if (String(error?.message).includes('UNIQUE')) return res.status(409).json({ error: 'An application already exists for this email.' });
    console.error(error);
    return res.status(500).json({ error: 'Application could not be created.' });
  }

  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
  setSession(res, user);
  return res.status(201).json({ ok: true, reference, message: 'Application created. Your assessment is ready.' });
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const schema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(200) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Enter a valid email and password.' });
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(parsed.data.email.toLowerCase());
  if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash))) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }
  db.prepare('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);
  audit(user.id, 'LOGIN', 'user', user.id, {});
  setSession(res, user);
  return res.json({ ok: true, role: user.role });
});

app.post('/api/auth/logout', (req, res) => {
  if (req.cookies?.ss_session) {
    try {
      const payload = jwt.verify(req.cookies.ss_session, signingSecret, { issuer: 'spark-souls-bass' });
      audit(payload.sub, 'LOGOUT', 'user', payload.sub, {});
    } catch { /* Expired session; clear it regardless. */ }
  }
  clearSession(res);
  res.json({ ok: true });
});

app.get('/api/me', requireAuth, (req, res) => {
  const application = appForUser(req.user.id);
  const membership = db.prepare('SELECT bass_code, member_role, division, assigned_project, status, activated_at FROM memberships WHERE user_id = ?').get(req.user.id);
  res.json({
    user: { id: req.user.id, email: req.user.email, fullName: req.user.full_name, role: req.user.role, createdAt: req.user.created_at },
    application: safeApplication(application),
    membership: membership ? {
      bassCode: membership.bass_code,
      role: membership.member_role,
      division: membership.division,
      assignedProject: membership.assigned_project,
      status: membership.status,
      activatedAt: membership.activated_at,
    } : null,
  });
});

app.get('/api/assessment', requireAuth, (req, res) => {
  const application = appForUser(req.user.id);
  if (!application) return res.status(404).json({ error: 'No application is associated with this account.' });
  if (!['ASSESSMENT_PENDING', 'ASSESSMENT_IN_PROGRESS', 'REASSESSMENT_REQUIRED'].includes(application.status)) {
    return res.status(409).json({ error: 'The assessment is not currently available for this application.' });
  }
  const draftRow = db.prepare('SELECT payload_json, updated_at FROM assessment_drafts WHERE application_id = ?').get(application.id);
  let draft = null;
  if (draftRow) { try { draft = JSON.parse(draftRow.payload_json); } catch { draft = null; } }
  return res.json({ applicationReference: application.reference, track: application.discipline, draft, ...questionsForTrack(application.discipline) });
});


app.post('/api/assessment/draft', requireAuth, (req, res) => {
  const application = appForUser(req.user.id);
  if (!application) return res.status(404).json({ error: 'No application is associated with this account.' });
  if (!['ASSESSMENT_PENDING', 'ASSESSMENT_IN_PROGRESS', 'REASSESSMENT_REQUIRED'].includes(application.status)) {
    return res.status(409).json({ error: 'The assessment draft cannot be changed at this stage.' });
  }
  const schema = z.object({
    universalAnswers: z.record(z.string().max(10000)).optional().default({}),
    specialistAnswers: z.record(z.string().max(12000)).optional().default({}),
    challengeAnswer: z.string().max(12000).optional().default(''),
    aiDisclosure: z.string().max(1500).optional().default(''),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Draft data is invalid.', details: parsed.error.flatten() });
  const draftId = randomUUID();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO assessment_drafts (id, application_id, payload_json, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(application_id) DO UPDATE SET payload_json = excluded.payload_json, updated_at = excluded.updated_at
  `).run(draftId, application.id, JSON.stringify(parsed.data), now);
  res.json({ ok: true, savedAt: now });
});

app.post('/api/assessment/submit', requireAuth, (req, res) => {
  const application = appForUser(req.user.id);
  if (!application) return res.status(404).json({ error: 'No application is associated with this account.' });
  if (!['ASSESSMENT_PENDING', 'ASSESSMENT_IN_PROGRESS', 'REASSESSMENT_REQUIRED'].includes(application.status)) {
    return res.status(409).json({ error: 'This assessment has already been submitted or is not available.' });
  }
  const schema = z.object({
    universalAnswers: z.record(z.string().max(10000)),
    specialistAnswers: z.record(z.string().max(12000)),
    challengeAnswer: z.string().trim().min(200).max(12000),
    aiDisclosure: z.string().trim().min(10).max(1500),
    declaration: z.literal(true),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Please complete the assessment and declaration.', details: parsed.error.flatten() });

  const questionSet = questionsForTrack(application.discipline);
  const universalIds = questionSet.universal.map((q) => q.id);
  const specialistIds = questionSet.specialist.map((q) => q.id);
  const answers = parsed.data;
  const allUniversalPresent = universalIds.every((id) => (answers.universalAnswers[id] || '').trim().length > 0);
  const allSpecialistPresent = specialistIds.every((id) => (answers.specialistAnswers[id] || '').trim().length >= 60);
  if (!allUniversalPresent || !allSpecialistPresent) {
    return res.status(400).json({ error: 'Answer every universal question and provide a meaningful response to each specialist question.' });
  }

  const objectiveScore = Object.entries(correctOptions).reduce((score, [id, correct]) => (
    score + (answers.universalAnswers[id] === correct ? 1 : 0)
  ), 0);
  const answersJson = JSON.stringify({
    universalAnswers: answers.universalAnswers,
    specialistAnswers: answers.specialistAnswers,
    challengeAnswer: answers.challengeAnswer,
  });
  const submissionId = randomUUID();
  const tx = db.transaction(() => {
    db.prepare(`
      INSERT INTO assessment_submissions (
        id, application_id, answers_json, ai_disclosure,
        objective_score, objective_total, assessment_version, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(submissionId, application.id, answersJson, answers.aiDisclosure, objectiveScore, Object.keys(correctOptions).length, questionSet.version, new Date().toISOString());
    db.prepare('DELETE FROM assessment_drafts WHERE application_id = ?').run(application.id);
    db.prepare(`
      UPDATE applications
      SET status = 'SUBMITTED_FOR_REVIEW', submitted_at = ?, updated_at = CURRENT_TIMESTAMP,
          assessment_version = ?
      WHERE id = ?
    `).run(new Date().toISOString(), questionSet.version, application.id);
    audit(req.user.id, 'ASSESSMENT_SUBMITTED', 'application', application.id, { version: questionSet.version });
  });
  try { tx(); } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Assessment could not be saved. Please contact the administrator.' });
  }
  res.json({ ok: true, message: 'Assessment submitted for human review.', objectiveScore, objectiveTotal: Object.keys(correctOptions).length });
});

app.post('/api/activation/complete', activationLimiter, (req, res) => {
  const parsed = z.object({ token: z.string().min(30).max(200) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Activation link is invalid.' });
  const application = db.prepare(`
    SELECT * FROM applications
    WHERE activation_token_hash = ? AND activation_expires_at > ?
      AND status = 'ACCEPTED_PENDING_ACTIVATION'
  `).get(tokenHash(parsed.data.token), new Date().toISOString());
  if (!application) return res.status(400).json({ error: 'This activation link is invalid, expired or already used. Contact the founder for a fresh invitation.' });

  const membership = db.prepare('SELECT * FROM memberships WHERE application_id = ?').get(application.id);
  if (!membership) return res.status(400).json({ error: 'Membership record was not found. Contact the founder.' });
  const tx = db.transaction(() => {
    db.prepare(`UPDATE memberships SET status = 'ACTIVE', activated_at = ? WHERE id = ?`)
      .run(new Date().toISOString(), membership.id);
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(membership.member_role, application.user_id);
    db.prepare(`UPDATE applications SET status = 'ACTIVE_MEMBER', activation_token_hash = NULL, activation_expires_at = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
      .run(application.id);
    audit(application.user_id, 'BASS_ACTIVATED', 'membership', membership.id, { bassCode: membership.bass_code, role: membership.member_role });
  });
  tx();
  const user = db.prepare('SELECT id, email, full_name, role FROM users WHERE id = ?').get(application.user_id);
  setSession(res, user);
  res.json({ ok: true, message: 'BASS membership activated.', bassCode: membership.bass_code });
});

app.get('/api/admin/stats', requireAuth, requireFounder, (_req, res) => {
  const total = db.prepare('SELECT COUNT(*) AS n FROM applications').get().n;
  const byStatus = db.prepare('SELECT status, COUNT(*) AS n FROM applications GROUP BY status').all();
  const activeMembers = db.prepare("SELECT COUNT(*) AS n FROM memberships WHERE status = 'ACTIVE'").get().n;
  const pendingReview = db.prepare("SELECT COUNT(*) AS n FROM applications WHERE status = 'SUBMITTED_FOR_REVIEW'").get().n;
  res.json({ total, activeMembers, pendingReview, byStatus });
});

app.get('/api/admin/applications', requireAuth, requireFounder, (req, res) => {
  const status = String(req.query.status || '').trim();
  const search = String(req.query.search || '').trim().slice(0, 100);
  let sql = `SELECT a.id, a.reference, a.discipline, a.status, a.created_at, a.submitted_at,
                    a.bass_code, u.full_name, u.email
             FROM applications a JOIN users u ON u.id = a.user_id WHERE 1=1`;
  const params = [];
  if (status && status !== 'ALL') { sql += ' AND a.status = ?'; params.push(status); }
  if (search) {
    sql += ' AND (u.full_name LIKE ? OR u.email LIKE ? OR a.reference LIKE ? OR a.bass_code LIKE ?)';
    const needle = `%${search}%`;
    params.push(needle, needle, needle, needle);
  }
  sql += ' ORDER BY a.created_at DESC LIMIT 200';
  const rows = db.prepare(sql).all(...params);
  res.json({ applications: rows.map((row) => ({
    id: row.id,
    reference: row.reference,
    name: row.full_name,
    email: row.email,
    discipline: row.discipline,
    disciplineLabel: trackLabels[row.discipline] || row.discipline,
    status: row.status,
    createdAt: row.created_at,
    submittedAt: row.submitted_at,
    bassCode: row.bass_code,
  })) });
});

app.get('/api/admin/applications/:id', requireAuth, requireFounder, (req, res) => {
  const result = getAdminApplication(req.params.id);
  if (!result) return res.status(404).json({ error: 'Application not found.' });
  res.json(result);
});

app.post('/api/admin/applications/:id/decision', requireAuth, requireFounder, (req, res) => {
  const schema = z.object({
    decision: z.enum(['ACCEPT', 'INTERVIEW', 'WAITLIST', 'NOT_SELECTED', 'REASSESSMENT_REQUIRED']),
    reviewerScore: z.number().int().min(0).max(100).nullable().optional(),
    reviewerNotes: z.string().trim().max(5000).optional().default(''),
    assignedRole: z.enum(['COMMUNITY_MEMBER', 'RESEARCH_CONTRIBUTOR', 'CORE_RESEARCHER', 'RESEARCH_LEAD', 'SCIENTIFIC_ADVISOR']).optional(),
    assignedDivision: z.string().trim().max(120).optional().default('Computational Biology & Genomics'),
    assignedProject: z.string().trim().max(180).optional().default(''),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Review fields are invalid.', details: parsed.error.flatten() });
  const application = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
  if (!application) return res.status(404).json({ error: 'Application not found.' });
  if (parsed.data.decision === 'ACCEPT' && !parsed.data.assignedRole) {
    return res.status(400).json({ error: 'Choose the membership role before accepting.' });
  }

  let newStatus;
  if (parsed.data.decision === 'ACCEPT') newStatus = 'ACCEPTED_PENDING_ACTIVATION';
  if (parsed.data.decision === 'INTERVIEW') newStatus = 'INTERVIEW';
  if (parsed.data.decision === 'WAITLIST') newStatus = 'WAITLISTED';
  if (parsed.data.decision === 'NOT_SELECTED') newStatus = 'NOT_SELECTED';
  if (parsed.data.decision === 'REASSESSMENT_REQUIRED') newStatus = 'REASSESSMENT_REQUIRED';

  let bassCode = application.bass_code;
  let activationUrl = null;
  const tx = db.transaction(() => {
    if (parsed.data.decision === 'ACCEPT') {
      if (!bassCode) {
        for (let attempt = 0; attempt < 10; attempt += 1) {
          const candidate = makeBassCode();
          if (!db.prepare('SELECT 1 FROM memberships WHERE bass_code = ?').get(candidate)) {
            bassCode = candidate;
            break;
          }
        }
        if (!bassCode) throw new Error('Could not allocate a unique BASS ID.');
      }
      db.prepare(`
        INSERT INTO memberships (id, user_id, application_id, bass_code, member_role, division, assigned_project, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING_ACTIVATION')
        ON CONFLICT(application_id) DO UPDATE SET
          bass_code = excluded.bass_code,
          member_role = excluded.member_role,
          division = excluded.division,
          assigned_project = excluded.assigned_project,
          status = 'PENDING_ACTIVATION', activated_at = NULL
      `).run(randomUUID(), application.user_id, application.id, bassCode, parsed.data.assignedRole, parsed.data.assignedDivision, parsed.data.assignedProject || null);
      db.prepare(`
        UPDATE users SET role = 'APPLICANT' WHERE id = ?
      `).run(application.user_id);
    }
    db.prepare(`
      UPDATE applications SET status = ?, reviewer_score = ?, reviewer_notes = ?,
        assigned_role = ?, assigned_division = ?, assigned_project = ?, bass_code = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      newStatus,
      parsed.data.reviewerScore ?? null,
      parsed.data.reviewerNotes,
      parsed.data.decision === 'ACCEPT' ? parsed.data.assignedRole : application.assigned_role,
      parsed.data.decision === 'ACCEPT' ? parsed.data.assignedDivision : application.assigned_division,
      parsed.data.decision === 'ACCEPT' ? (parsed.data.assignedProject || null) : application.assigned_project,
      bassCode,
      application.id,
    );
    if (parsed.data.decision === 'ACCEPT') {
      activationUrl = createActivationFor({ id: application.id });
    } else {
      db.prepare('UPDATE applications SET activation_token_hash = NULL, activation_expires_at = NULL WHERE id = ?').run(application.id);
    }
    audit(req.user.id, `APPLICATION_${parsed.data.decision}`, 'application', application.id, {
      status: newStatus,
      reviewerScore: parsed.data.reviewerScore ?? null,
      assignedRole: parsed.data.assignedRole || null,
      assignedDivision: parsed.data.assignedDivision || null,
    });
  });
  try { tx(); } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'The decision could not be saved.' });
  }
  res.json({
    ok: true,
    status: newStatus,
    bassCode: parsed.data.decision === 'ACCEPT' ? bassCode : null,
    activationUrl,
    message: parsed.data.decision === 'ACCEPT'
      ? 'Admission recorded. Copy the activation link and send it to the candidate through the verified email address.'
      : 'Review decision saved.',
  });
});

app.post('/api/admin/applications/:id/reissue-invitation', requireAuth, requireFounder, (req, res) => {
  const application = db.prepare("SELECT * FROM applications WHERE id = ? AND status = 'ACCEPTED_PENDING_ACTIVATION'").get(req.params.id);
  if (!application) return res.status(404).json({ error: 'No pending activation exists for this application.' });
  const activationUrl = createActivationFor(application);
  audit(req.user.id, 'ACTIVATION_INVITATION_REISSUED', 'application', application.id, {});
  res.json({ ok: true, activationUrl, bassCode: application.bass_code });
});

app.post('/api/admin/applications/:id/reopen-assessment', requireAuth, requireFounder, (req, res) => {
  const application = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
  if (!application) return res.status(404).json({ error: 'Application not found.' });
  if (!['SUBMITTED_FOR_REVIEW', 'REASSESSMENT_REQUIRED'].includes(application.status)) {
    return res.status(409).json({ error: 'Only a submitted or reassessment-required application can be reopened.' });
  }
  const tx = db.transaction(() => {
    db.prepare(`UPDATE applications SET status = 'ASSESSMENT_PENDING', submitted_at = NULL, reviewer_score = NULL, reviewer_notes = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(application.id);
    audit(req.user.id, 'ASSESSMENT_REOPENED', 'application', application.id, {});
  });
  tx();
  res.json({ ok: true });
});

app.get('/api/admin/audit', requireAuth, requireFounder, (_req, res) => {
  const rows = db.prepare(`
    SELECT a.id, a.action, a.target_type, a.target_id, a.metadata_json, a.created_at,
           u.email AS actor_email, u.full_name AS actor_name
    FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_user_id
    ORDER BY a.created_at DESC LIMIT 100
  `).all();
  res.json({ events: rows.map((row) => ({
    id: row.id,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    metadata: row.metadata_json ? JSON.parse(row.metadata_json) : {},
    createdAt: row.created_at,
    actor: row.actor_name || 'System',
    actorEmail: row.actor_email,
  })) });
});

// In production the Express server serves the built React application from the same origin.
if (isProduction) {
  const distPath = path.join(projectRoot, 'dist');
  app.use(express.static(distPath, { index: false, maxAge: '1h' }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Unexpected server error.' });
});

app.listen(PORT, isProduction ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`SPARK-SOULS BASS API listening on http://localhost:${PORT}`);
  console.log(`Application origin: ${APP_ORIGIN}`);
  console.log(`Database: ${process.env.DATABASE_PATH || './data/spark-souls.sqlite'}`);
});
