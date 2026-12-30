import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Atom, Award, BadgeCheck,
  BookOpen, BrainCircuit, Building2, Check, CheckCircle2, ChevronDown, ChevronRight,
  CircleHelp, ClipboardCheck, Clock3, Copy, Database, Dna, FileCheck2, FileText,
  Fingerprint, FlaskConical, Globe2, GraduationCap, KeyRound, Layers3, LockKeyhole,
  LogIn, LogOut, Mail, Menu, Microscope, Network, Orbit, Search, Shield, ShieldCheck,
  Sparkles, Target, User, UserCheck, Users, X, Zap,
} from 'lucide-react';
import { api, formatDate } from './api.js';

const TRACKS = [
  ['computational_biology', 'Computational Biology & Genomics'],
  ['cancer_genomics', 'Cancer Genomics'],
  ['molecular_biology', 'Molecular Biology & Genetics'],
  ['bioinformatics', 'Bioinformatics'],
  ['ai_data_science', 'AI & Data Science'],
  ['software_engineering', 'Research Software Engineering'],
  ['microbiology', 'Microbiology'],
  ['general_biology', 'General Biology / Biotechnology'],
  ['other', 'Other / Interdisciplinary'],
];

const STATUS = {
  ASSESSMENT_PENDING: ['Assessment pending', 'blue'],
  ASSESSMENT_IN_PROGRESS: ['Assessment in progress', 'blue'],
  SUBMITTED_FOR_REVIEW: ['Under review', 'amber'],
  INTERVIEW: ['Interview stage', 'violet'],
  WAITLISTED: ['Waitlisted', 'amber'],
  ACCEPTED_PENDING_ACTIVATION: ['Accepted · activation pending', 'green'],
  ACTIVE_MEMBER: ['Active member', 'green'],
  NOT_SELECTED: ['Not selected', 'muted'],
  REASSESSMENT_REQUIRED: ['Reassessment required', 'amber'],
};

function StatusPill({ status }) {
  const [label, tone] = STATUS[status] || [status || 'Unknown', 'muted'];
  return <span className={`status-pill ${tone}`}><span className="status-dot" />{label}</span>;
}

function Logo({ small = false }) {
  return (
    <Link to="/" className={`brand ${small ? 'brand-small' : ''}`} aria-label="SPARK-SOULS home">
      <span className="brand-mark"><Orbit size={small ? 19 : 22} strokeWidth={1.7} /><i /></span>
      <span className="brand-wordmark"><strong>SPARK<span>·</span>SOULS</strong><small>RESEARCH & INNOVATION</small></span>
    </Link>
  );
}

function Header({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Logo />
        <button className="mobile-menu-button" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`}>
          <a href="/#research" onClick={close}>Research</a>
          <a href="/#approach" onClick={close}>Our approach</a>
          <a href="/#principles" onClick={close}>Principles</a>
          {user ? (
            <>
              <NavLink to={user.role === 'FOUNDER_ADMIN' ? '/admin' : '/portal'} onClick={close}>Workspace</NavLink>
              <button className="nav-login" onClick={() => { close(); onLogout(); }}><LogOut size={15} /> Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-signin" onClick={close}>Member sign in</Link>
              <Link to="/apply" className="button button-small button-primary" onClick={close}>Apply to join <ArrowUpRight size={15} /></Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div><Logo /><p className="footer-copy">An independent research initiative exploring biological questions through computational methods, evidence and collaboration.</p></div>
        <div className="footer-links"><span>EXPLORE</span><a href="/#research">Research divisions</a><a href="/#approach">Our approach</a><Link to="/apply">Join the founding circle</Link></div>
        <div className="footer-links"><span>PORTAL</span><Link to="/login">Member sign in</Link><Link to="/apply">Application</Link><Link to="/apply">Contact / apply</Link></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} SPARK-SOULS · Under the MOTHERS umbrella</span><span>Research with evidence. Innovation with purpose.</span></div>
    </footer>
  );
}

function PublicHome() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-glow glow-one" /><div className="hero-glow glow-two" />
        <div className="hero-grid" />
        <div className="hero-inner page-width">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> AN INDEPENDENT RESEARCH INITIATIVE <span className="eyebrow-dot">/</span> MOTHERS</div>
            <h1>Where biological questions meet <em>computational intelligence.</em></h1>
            <p className="hero-lede">SPARK-SOULS is building a research-led environment for computational biology, genomics and AI-assisted scientific investigation — grounded in evidence, reproducibility and responsible collaboration.</p>
            <div className="hero-actions"><Link to="/apply" className="button button-primary">Enter the BASS assessment <ArrowUpRight size={17} /></Link><a href="#research" className="button button-quiet">Explore our direction <ArrowDownRight size={16} /></a></div>
            <div className="hero-meta"><span><span className="live-dot" /> FOUNDING CIRCLE OPEN</span><span>INDEPENDENT INITIATIVE · FOUNDING STAGE</span></div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="orbit orbit-c" />
            <div className="molecule-core"><Dna size={86} strokeWidth={0.9} /></div>
            <div className="orbital-node node-a"><span>01</span><small>GENOMICS</small></div>
            <div className="orbital-node node-b"><span>02</span><small>AI / ML</small></div>
            <div className="orbital-node node-c"><span>03</span><small>EVIDENCE</small></div>
            <div className="visual-caption"><span>SS / 001</span><span>COMPUTATIONAL DISCOVERY</span></div>
          </div>
        </div>
        <div className="hero-bottom page-width"><span>01 — RESEARCH</span><span>02 — COMPUTE</span><span>03 — VALIDATE</span><span>04 — CONTRIBUTE</span></div>
      </section>

      <section className="statement-section page-width" id="approach">
        <div className="section-index">01 <span> / THE INTENT</span></div>
        <div className="statement-content"><h2>Ambition is not evidence.<br /><em>Evidence is where we begin.</em></h2><p>We are establishing a multidisciplinary research initiative that brings together biological expertise, computational thinking, data science and responsible AI. Our aim is to investigate important questions, make methods inspectable and turn credible findings into useful technology.</p></div>
      </section>

      <section className="research-section" id="research">
        <div className="page-width">
          <div className="section-heading"><div><div className="section-index">02 <span> / RESEARCH DIRECTION</span></div><h2>Questions worth<br /><em>working on.</em></h2></div><p>Our initial focus is computational biology and genomics. Cancer genomics is a priority research direction, with broader biological domains considered as the right expertise and partnerships develop.</p></div>
          <div className="research-grid">
            <ResearchCard number="01" icon={<Dna />} title="Computational biology & genomics" text="Biological data analysis, genomic information, gene expression and reproducible computational workflows." tag="INITIAL FOCUS" />
            <ResearchCard number="02" icon={<Microscope />} title="Cancer & molecular research" text="Computational investigation of cancer-related datasets, molecular signatures and biological evidence." tag="PRIORITY DIRECTION" />
            <ResearchCard number="03" icon={<BrainCircuit />} title="AI & scientific modelling" text="Carefully evaluated models, statistical learning, research automation and evidence-grounded AI tools." tag="ENABLING CAPABILITY" />
            <ResearchCard number="04" icon={<Database />} title="Biological data intelligence" text="Dataset provenance, structured scientific knowledge, data quality and reusable research infrastructure." tag="SHARED FOUNDATION" />
          </div>
          <div className="research-note"><ShieldCheck size={18} /><span>Research status is stated transparently. Exploratory computational outputs are not presented as clinical evidence, diagnostics or validated treatments.</span></div>
        </div>
      </section>

      <section className="method-section page-width">
        <div className="section-index">03 <span> / HOW WE WORK</span></div>
        <div className="method-heading"><h2>Make the work<br /><em>reproducible.</em></h2><p>A research idea becomes valuable when its assumptions, inputs, methods and limitations can be inspected by someone else.</p></div>
        <div className="method-steps">
          {[['01','QUESTION','Define a precise, testable problem.'],['02','EVIDENCE','Review existing studies and data provenance.'],['03','METHOD','Choose transparent, appropriate analyses.'],['04','VALIDATE','Compare baselines and independent evidence.'],['05','DOCUMENT','Publish methods, results and limitations.']].map(([n,t,d]) => <div className="method-step" key={n}><span>{n}</span><strong>{t}</strong><p>{d}</p></div>)}
        </div>
      </section>

      <section className="principles-section" id="principles"><div className="page-width principles-inner"><div><div className="section-index">04 <span> / PRINCIPLES</span></div><h2>Serious work.<br /><em>Honest claims.</em></h2></div><div className="principle-list"><Principle icon={<BadgeCheck />} title="Evidence before claims" text="Distinguish observation, interpretation, hypothesis and validation." /><Principle icon={<Network />} title="Open collaboration, clear ownership" text="Define contribution, confidentiality and intellectual property before work begins." /><Principle icon={<Shield />} title="Responsible research" text="Respect data permissions, privacy, ethics and the limits of computational evidence." /><Principle icon={<RefreshIcon />} title="Reproducibility by design" text="Preserve data provenance, software versions, parameters and research decisions." /></div></div></section>

      <section className="join-section page-width"><div className="join-card"><div className="join-card-glow" /><div className="join-copy"><div className="eyebrow"><span className="eyebrow-line" /> BASS · FOUNDING CIRCLE</div><h2>Bring your discipline.<br /><em>Show us how you think.</em></h2><p>Applications begin with a universal reasoning assessment, followed by a discipline-specific challenge and human review. Admission is selective and based on demonstrated reasoning, evidence discipline and relevant capability.</p><Link to="/apply" className="button button-primary">Start your application <ArrowUpRight size={17} /></Link></div><div className="join-stamp"><Fingerprint size={76} strokeWidth={0.8} /><span>BUILD WITH<br />PURPOSE</span><small>BASS / 4—4 IDENTITY</small></div></div></section>
      <section className="disclaimer-strip page-width"><InfoIcon /><p>SPARK-SOULS is an independent research initiative in formation. This website describes its intended research direction and recruitment process; it does not claim institutional accreditation, clinical capability, completed discoveries or existing partnerships.</p></section>
      <Footer />
    </>
  );
}

function RefreshIcon() { return <Activity />; }
function InfoIcon() { return <CircleHelp size={17} />; }
function ResearchCard({ number, icon, title, text, tag }) {
  return <article className="research-card"><div className="card-top"><span>{number}</span>{icon}</div><div className="card-body"><small>{tag}</small><h3>{title}</h3><p>{text}</p></div><ArrowUpRight className="card-arrow" size={19} /></article>;
}
function Principle({ icon, title, text }) { return <div className="principle"><span>{icon}</span><div><strong>{title}</strong><p>{text}</p></div></div>; }

function PageShell({ eyebrow, title, intro, children, narrow = false }) {
  return <main className={`page-shell ${narrow ? 'page-shell-narrow' : ''}`}><div className="page-shell-heading"><span className="eyebrow"><span className="eyebrow-line" /> {eyebrow}</span><h1>{title}</h1>{intro && <p>{intro}</p>}</div>{children}</main>;
}

function ApplyPage({ onApplied }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', discipline: 'computational_biology', expertise: '', experience: 'Academic study / self-directed learning', motivation: '', portfolioUrl: '', availability: '', consent: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const update = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const result = await api('/api/applications', { method: 'POST', body: JSON.stringify(form) });
      await onApplied();
      navigate('/portal', { state: { newApplication: true, reference: result.reference } });
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  return <PageShell eyebrow="BASS / APPLICATION 001" title={<>Apply to the<br /><em>founding circle.</em></>} intro="Tell us what you work on, how you approach difficult problems and where you would like to contribute. The application and assessment are reviewed by a human decision-maker." narrow>
    <form className="form-card" onSubmit={submit}>
      <div className="form-section-head"><span>01</span><div><strong>Applicant identity</strong><small>Used for account access and application correspondence.</small></div></div>
      <div className="form-grid"><Field label="Full name" required><input required minLength="2" maxLength="100" value={form.fullName} onChange={(e) => update('fullName', e.target.value)} placeholder="Your name" /></Field><Field label="Email address" required><input type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="name@example.com" /></Field></div>
      <Field label="Create account password" hint="At least 12 characters. This is your sign-in credential; it is not your BASS ID." required><div className="password-wrap"><input type={showPassword ? 'text' : 'password'} required minLength="12" maxLength="72" value={form.password} onChange={(e) => update('password', e.target.value)} placeholder="Create a strong password" /><button type="button" onClick={() => setShowPassword((v) => !v)}>{showPassword ? 'Hide' : 'Show'}</button></div></Field>
      <div className="form-section-head spaced"><span>02</span><div><strong>Expertise & research direction</strong><small>Select the assessment track that best reflects your strongest current capability.</small></div></div>
      <Field label="Primary assessment track" required><select value={form.discipline} onChange={(e) => update('discipline', e.target.value)}>{TRACKS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
      <Field label="Your specific expertise" hint="Describe subjects, tools, methods or areas you can genuinely work with." required><textarea required minLength="10" maxLength="500" rows="3" value={form.expertise} onChange={(e) => update('expertise', e.target.value)} placeholder="For example: gene-expression analysis, Python, molecular biology, statistical modelling…" /></Field>
      <Field label="Experience level" required><select value={form.experience} onChange={(e) => update('experience', e.target.value)}>{['Academic study / self-directed learning','Bachelor’s or Master’s student','Graduate / early-career professional','Research or laboratory experience','Published research / professional experience','Interdisciplinary / career transition'].map((v) => <option key={v}>{v}</option>)}</select></Field>
      <Field label="Portfolio or professional profile" hint="Optional. GitHub, ORCID, personal website or publication profile."><input type="url" value={form.portfolioUrl} onChange={(e) => update('portfolioUrl', e.target.value)} placeholder="https://…" /></Field>
      <Field label="Availability" hint="Optional. Be realistic about weekly time and current commitments."><input value={form.availability} onChange={(e) => update('availability', e.target.value)} placeholder="e.g. 6–8 hours per week" /></Field>
      <div className="form-section-head spaced"><span>03</span><div><strong>Motivation & reasoning</strong><small>This answer is reviewed as part of your application.</small></div></div>
      <Field label="Why do you want to contribute to SPARK-SOULS?" hint="Minimum 150 characters. Explain a problem or research question you care about, what you can contribute and what you still need to learn." required><textarea required minLength="150" maxLength="4000" rows="7" value={form.motivation} onChange={(e) => update('motivation', e.target.value)} placeholder="Describe your research interests, your approach to uncertainty and the kind of contribution you would like to make…" /></Field>
      <label className="consent-line"><input type="checkbox" checked={form.consent} onChange={(e) => update('consent', e.target.checked)} required /><span>I confirm that the information is accurate. I understand that this is a selective assessment, that submission does not guarantee admission, and that my information will be used to administer this application.</span></label>
      {error && <div className="alert alert-error"><X size={17} />{error}</div>}
      <div className="form-submit-row"><div><LockKeyhole size={15} /><span>Your password is stored as a one-way hash.</span></div><button className="button button-primary" disabled={loading}>{loading ? 'Creating application…' : 'Create application & continue'} <ArrowRight size={17} /></button></div>
    </form>
    <div className="below-form-note"><ShieldCheck size={17} /><span>Assessment answers are reviewed by a human. We do not use AI-detection scores as proof of misconduct.</span></div>
  </PageShell>;
}

function Field({ label, hint, required, children }) { return <label className="field"><span className="field-label">{label}{required && <i> *</i>}</span>{children}{hint && <small>{hint}</small>}</label>; }

function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await api('/api/auth/login', { method: 'POST', body: JSON.stringify(form) });
      const user = await onLogin();
      navigate(user?.role === 'FOUNDER_ADMIN' ? '/admin' : '/portal');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  return <PageShell eyebrow="SECURE ACCESS / BASS" title={<>Welcome<br /><em>back.</em></>} intro="Sign in with the email and password you registered with. Your BASS identity is not a password." narrow>
    <form className="form-card login-card" onSubmit={submit}><div className="login-mark"><KeyRound size={26} /></div><Field label="Email address" required><input required type="email" autoComplete="username" value={form.email} onChange={(e) => setForm((v) => ({ ...v, email: e.target.value }))} placeholder="name@example.com" /></Field><Field label="Password" required><input required type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm((v) => ({ ...v, password: e.target.value }))} placeholder="Your account password" /></Field>{error && <div className="alert alert-error">{error}</div>}<button className="button button-primary button-full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} /></button><p className="form-footnote">New to SPARK-SOULS? <Link to="/apply">Start an application</Link></p></form>
  </PageShell>;
}

function AssessmentPanel({ onSubmitted }) {
  const [assessment, setAssessment] = useState(null);
  const [universal, setUniversal] = useState({});
  const [specialist, setSpecialist] = useState({});
  const [challenge, setChallenge] = useState('');
  const [aiDisclosure, setAiDisclosure] = useState('I completed this assessment independently without AI assistance.');
  const [declaration, setDeclaration] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { api('/api/assessment').then((data) => { setAssessment(data); if (data.draft) { setUniversal(data.draft.universalAnswers || {}); setSpecialist(data.draft.specialistAnswers || {}); setChallenge(data.draft.challengeAnswer || ''); setAiDisclosure(data.draft.aiDisclosure || 'I completed this assessment independently without AI assistance.'); } }).catch((err) => setError(err.message)).finally(() => setLoading(false)); }, []);
  async function saveDraft() {
    setError(''); setSaving(true);
    try { const result = await api('/api/assessment/draft', { method: 'POST', body: JSON.stringify({ universalAnswers: universal, specialistAnswers: specialist, challengeAnswer: challenge, aiDisclosure }) }); setSavedAt(result.savedAt); }
    catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  async function submit(e) {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      await api('/api/assessment/submit', { method: 'POST', body: JSON.stringify({ universalAnswers: universal, specialistAnswers: specialist, challengeAnswer: challenge, aiDisclosure, declaration }) });
      await onSubmitted();
    } catch (err) { setError(err.message); }
    finally { setSubmitting(false); }
  }
  if (loading) return <div className="loading-card"><span className="spinner" /> Loading assessment…</div>;
  if (!assessment) return <div className="alert alert-error">{error || 'Assessment is unavailable.'}</div>;
  return <form className="assessment-form" onSubmit={submit}>
    <div className="assessment-intro"><div><span className="eyebrow"><span className="eyebrow-line" /> BASS FOUNDATION ASSESSMENT</span><h2>Show your <em>reasoning.</em></h2><p>This is an open-resource assessment. You may consult references and tools, but you must disclose AI assistance and explain your own reasoning. You may be asked to defend your answers in a follow-up review.</p></div><div className="assessment-meta"><span><Clock3 size={15} /> ~{assessment.estimatedMinutes} minutes</span><span><FileText size={15} /> {assessment.universal.length + assessment.specialist.length + 1} prompts</span><span><ShieldCheck size={15} /> Human-reviewed</span></div></div>
    <div className="assessment-section-title"><span>01</span><div><strong>Universal reasoning</strong><small>Evidence, statistical reasoning and decision-making</small></div></div>
    {assessment.universal.map((q, i) => <div className="question-card" key={q.id}><div className="question-head"><span>U{i + 1}</span><small>{q.competency}</small></div><h3>{q.prompt}</h3><div className="option-list">{q.options.map((option) => <label className={`option-row ${universal[q.id] === option.value ? 'selected' : ''}`} key={option.value}><input type="radio" name={q.id} value={option.value} checked={universal[q.id] === option.value} onChange={() => setUniversal((v) => ({ ...v, [q.id]: option.value }))} /><span className="option-letter">{option.value}</span><span>{option.label}</span></label>)}</div></div>)}
    <div className="assessment-section-title"><span>02</span><div><strong>Specialist assessment</strong><small>Track-specific reasoning · {TRACKS.find(([v]) => v === assessment.track)?.[1] || 'Selected discipline'}</small></div></div>
    {assessment.specialist.map((q, i) => <div className="question-card" key={q.id}><div className="question-head"><span>S{i + 1}</span><small>{q.competency}</small></div><h3>{q.prompt}</h3><textarea rows="6" minLength="60" value={specialist[q.id] || ''} onChange={(e) => setSpecialist((v) => ({ ...v, [q.id]: e.target.value }))} placeholder="Structure your reasoning. State assumptions, evidence, methods and limitations…" /></div>)}
    <div className="assessment-section-title"><span>03</span><div><strong>Applied research challenge</strong><small>Design, falsifiability and research discipline</small></div></div>
    <div className="question-card challenge-card"><div className="question-head"><span>C1</span><small>Applied challenge</small></div><h3>{assessment.challenge.prompt}</h3><textarea rows="10" minLength="200" value={challenge} onChange={(e) => setChallenge(e.target.value)} placeholder="Write your research plan… Include how you would test the claim and what could prove your interpretation wrong." /></div>
    <div className="question-card disclosure-card"><h3>AI and resource-use disclosure</h3><p>Describe any AI tools, papers, software or outside assistance used. If none, say so. We assess the quality and ownership of your reasoning rather than attempting to infer AI use from writing style.</p><textarea rows="3" value={aiDisclosure} onChange={(e) => setAiDisclosure(e.target.value)} required minLength="10" maxLength="1500" /></div>
    <label className="consent-line assessment-declaration"><input type="checkbox" checked={declaration} onChange={(e) => setDeclaration(e.target.checked)} required /><span>I confirm that this submission represents my work, that I have disclosed relevant assistance, and that I can explain and defend my reasoning in a follow-up discussion.</span></label>
    {error && <div className="alert alert-error">{error}</div>}
    <div className="assessment-submit"><div><p>Save your progress before leaving. Once submitted, your answers are locked for human review. The founder may request an interview or reassessment.</p>{savedAt && <small className="draft-saved">Draft saved {formatDate(savedAt)}</small>}</div><div className="assessment-submit-actions"><button type="button" className="button button-secondary" disabled={saving || submitting} onClick={saveDraft}>{saving ? 'Saving…' : 'Save progress'} <FileCheck2 size={16} /></button><button className="button button-primary" disabled={submitting || saving}>{submitting ? 'Submitting…' : 'Submit assessment for review'} <ArrowRight size={17} /></button></div></div>
  </form>;
}

function PortalPage({ me, refreshMe, onLogout }) {
  const [showAssessment, setShowAssessment] = useState(false);
  const location = useLocation();
  if (!me) return <div className="loading-page"><span className="spinner" /></div>;
  if (me.user.role === 'FOUNDER_ADMIN') return <AdminRedirect />;
  const app = me.application;
  return <main className="portal-shell page-width">
    <div className="portal-welcome"><div><span className="eyebrow"><span className="eyebrow-line" /> BASS MEMBER PORTAL</span><h1>Your research<br /><em>entry point.</em></h1><p>Welcome, {me.user.fullName}. This is your private SPARK-SOULS workspace.</p></div><div className="portal-user-card"><div className="avatar">{me.user.fullName?.slice(0, 1).toUpperCase()}</div><div><strong>{me.user.fullName}</strong><span>{me.user.email}</span><small>{me.user.role.replaceAll('_', ' ')}</small></div></div></div>
    {location.state?.newApplication && <div className="alert alert-success"><CheckCircle2 size={18} /> Application created. Your reference is <strong>{location.state.reference}</strong>. Complete the assessment below.</div>}
    {!app ? <div className="empty-state"><ClipboardCheck size={30} /><h2>No application is linked to this account.</h2><p>Use the application portal or contact the founder if you believe this is an error.</p><Link to="/apply" className="button button-primary">Start application</Link></div> : (
      <>
        <div className="portal-grid">
          <div className="portal-main-card"><div className="card-eyebrow">APPLICATION / {app.reference}</div><div className="application-status-row"><div><h2>{app.disciplineLabel}</h2><p>Submitted {formatDate(app.createdAt)}</p></div><StatusPill status={app.status} /></div>
            <div className="status-track"><StatusStep active /><StatusStep active={['SUBMITTED_FOR_REVIEW','INTERVIEW','WAITLISTED','ACCEPTED_PENDING_ACTIVATION','ACTIVE_MEMBER','NOT_SELECTED'].includes(app.status)} /><StatusStep active={['ACCEPTED_PENDING_ACTIVATION','ACTIVE_MEMBER'].includes(app.status)} /><StatusStep active={app.status === 'ACTIVE_MEMBER'} /></div>
            <div className="status-track-labels"><span>Application</span><span>Review</span><span>Admission</span><span>Activation</span></div>
            <div className="portal-divider" />
            {app.status === 'ASSESSMENT_PENDING' && <div className="next-action"><div className="next-icon"><ClipboardCheck /></div><div><strong>Your assessment is ready</strong><p>Complete the universal reasoning section, specialist assessment and applied research challenge.</p></div><button className="button button-primary" onClick={() => setShowAssessment(true)}>Begin assessment <ArrowRight size={16} /></button></div>}
            {app.status === 'SUBMITTED_FOR_REVIEW' && <div className="next-action"><div className="next-icon"><Clock3 /></div><div><strong>Under human review</strong><p>Your submission has been received. The founder may request an interview or clarification. No automated admission decision is made.</p></div></div>}
            {app.status === 'INTERVIEW' && <div className="next-action"><div className="next-icon"><Users /></div><div><strong>Interview / research discussion</strong><p>Your application has moved to a discussion stage. The founder will contact you through the email address on your application.</p></div></div>}
            {app.status === 'WAITLISTED' && <div className="next-action"><div className="next-icon"><Clock3 /></div><div><strong>Waitlisted</strong><p>Your application remains under consideration. You do not need to submit another application unless contacted.</p></div></div>}
            {app.status === 'REASSESSMENT_REQUIRED' && <div className="next-action"><div className="next-icon"><RefreshIcon /></div><div><strong>Reassessment requested</strong><p>The founder has reopened your assessment. You can complete the updated assessment when it becomes available.</p></div><button className="button button-primary" onClick={() => setShowAssessment(true)}>Open reassessment</button></div>}
            {app.status === 'ACCEPTED_PENDING_ACTIVATION' && <div className="next-action accepted-action"><div className="next-icon"><Award /></div><div><strong>Admission approved</strong><p>Your BASS identity has been issued. Use the separate activation invitation sent by the founder to activate your membership. Your BASS ID is not a password.</p><div className="bass-display"><span>BASS ID</span><strong>{app.bassCode}</strong></div></div></div>}
            {app.status === 'ACTIVE_MEMBER' && <div className="next-action accepted-action"><div className="next-icon"><BadgeCheck /></div><div><strong>Membership active</strong><p>Your BASS identity is activated. Your assigned access is shown below.</p><div className="bass-display"><span>BASS ID</span><strong>{me.membership?.bassCode || app.bassCode}</strong></div></div></div>}
            {app.status === 'NOT_SELECTED' && <div className="next-action"><div className="next-icon"><FileText /></div><div><strong>Application closed</strong><p>Your current application was not selected. This decision does not define your long-term potential; continue developing your work and experience.</p></div></div>}
            {!showAssessment && ['ASSESSMENT_PENDING','REASSESSMENT_REQUIRED'].includes(app.status) && <div className="review-note">Assessment responses are reviewed by a human. We do not treat AI-detection systems as proof of misconduct.</div>}
          </div>
          <aside className="portal-side-card"><div className="card-eyebrow">YOUR PROFILE</div><div className="profile-line"><span>Assessment track</span><strong>{app.disciplineLabel}</strong></div><div className="profile-line"><span>Experience</span><strong>{app.experience}</strong></div><div className="profile-line"><span>Availability</span><strong>{app.availability || 'Not provided'}</strong></div><div className="profile-line"><span>Portfolio</span><strong>{app.portfolioUrl ? <a href={app.portfolioUrl} target="_blank" rel="noreferrer">Open profile <ArrowUpRight size={12} /></a> : 'Not provided'}</strong></div>{me.membership && <><div className="portal-divider" /><div className="card-eyebrow">ASSIGNED ACCESS</div><div className="profile-line"><span>Role</span><strong>{me.membership.role.replaceAll('_', ' ')}</strong></div><div className="profile-line"><span>Division</span><strong>{me.membership.division}</strong></div><div className="profile-line"><span>Project</span><strong>{me.membership.assignedProject || 'Not assigned'}</strong></div></>}</aside>
        </div>
        {showAssessment && <div className="assessment-modal-wrap"><div className="assessment-modal-head"><div><strong>BASS assessment</strong><span>Application {app.reference}</span></div><button className="icon-button" onClick={() => setShowAssessment(false)} aria-label="Close assessment"><X /></button></div><AssessmentPanel onSubmitted={async () => { setShowAssessment(false); await refreshMe(); }} /></div>}
      </>
    )}
    <div className="portal-bottom-row"><span><ShieldCheck size={15} /> Private account · role-based access</span><button onClick={onLogout}>Sign out <LogOut size={14} /></button></div>
  </main>;
}
function StatusStep({ active }) { return <span className={`status-step ${active ? 'active' : ''}`}><i /></span>; }
function AdminRedirect() { const navigate = useNavigate(); useEffect(() => navigate('/admin', { replace: true }), [navigate]); return null; }

function AdminPage({ me, refreshMe, onLogout }) {
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('applications');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [decisionResult, setDecisionResult] = useState(null);
  const [review, setReview] = useState({ reviewerScore: '', reviewerNotes: '', assignedRole: 'COMMUNITY_MEMBER', assignedDivision: 'Computational Biology & Genomics', assignedProject: '' });
  const [auditEvents, setAuditEvents] = useState([]);
  const refreshList = useCallback(async () => {
    const [s, a] = await Promise.all([api('/api/admin/stats'), api(`/api/admin/applications?status=${encodeURIComponent(statusFilter)}&search=${encodeURIComponent(search)}`)]);
    setStats(s); setApplications(a.applications);
  }, [statusFilter, search]);
  useEffect(() => { refreshList().catch((e) => setError(e.message)).finally(() => setLoading(false)); }, [refreshList]);
  async function openApplication(id) {
    setSelectedId(id); setDecisionResult(null); setError('');
    try {
      const data = await api(`/api/admin/applications/${id}`);
      setSelected(data);
      setReview({ reviewerScore: data.application.reviewerScore ?? '', reviewerNotes: data.application.reviewerNotes || '', assignedRole: data.application.assignedRole || 'COMMUNITY_MEMBER', assignedDivision: data.application.assignedDivision || 'Computational Biology & Genomics', assignedProject: data.application.assignedProject || '' });
    } catch (e) { setError(e.message); }
  }
  async function saveDecision(decision) {
    if (!selected) return;
    setBusy(true); setError(''); setDecisionResult(null);
    try {
      const result = await api(`/api/admin/applications/${selected.application.id}/decision`, { method: 'POST', body: JSON.stringify({ decision, reviewerScore: review.reviewerScore === '' ? null : Number(review.reviewerScore), reviewerNotes: review.reviewerNotes, assignedRole: review.assignedRole, assignedDivision: review.assignedDivision, assignedProject: review.assignedProject }) });
      setDecisionResult(result);
      await refreshList();
      const detail = await api(`/api/admin/applications/${selected.application.id}`);
      setSelected(detail);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function reissue() {
    if (!selected) return;
    setBusy(true); setError('');
    try { const result = await api(`/api/admin/applications/${selected.application.id}/reissue-invitation`, { method: 'POST', body: JSON.stringify({}) }); setDecisionResult(result); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function reopen() {
    if (!selected) return;
    if (!window.confirm('Reopen this assessment? The existing assessment submission will be removed from the active application record.')) return;
    setBusy(true); setError('');
    try { await api(`/api/admin/applications/${selected.application.id}/reopen-assessment`, { method: 'POST', body: JSON.stringify({}) }); await refreshList(); await openApplication(selected.application.id); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function loadAudit() { setTab('audit'); try { const data = await api('/api/admin/audit'); setAuditEvents(data.events); } catch (e) { setError(e.message); } }
  async function copyText(text) { try { await navigator.clipboard.writeText(text); } catch { window.prompt('Copy this text', text); } }
  if (loading) return <div className="loading-page"><span className="spinner" /></div>;
  if (!me || me.user.role !== 'FOUNDER_ADMIN') return <PageShell eyebrow="RESTRICTED" title="Founder access required"><Link to="/login" className="button button-primary">Sign in</Link></PageShell>;
  return <main className="admin-shell">
    <aside className="admin-sidebar"><div className="admin-brand"><Logo small /><span>FOUNDER CONSOLE</span></div><div className="admin-side-label">WORKSPACE</div><button className={`admin-side-link ${tab === 'applications' ? 'active' : ''}`} onClick={() => setTab('applications')}><Users size={17} /> Applications <span>{stats?.total || 0}</span></button><button className={`admin-side-link ${tab === 'audit' ? 'active' : ''}`} onClick={loadAudit}><ShieldCheck size={17} /> Audit trail</button><div className="admin-side-label side-label-lower">SYSTEM</div><div className="admin-sidebar-note"><div className="secure-icon"><LockKeyhole size={17} /></div><strong>Founder-only access</strong><p>Admission, BASS issuance and role assignment are restricted to this account.</p></div><button className="admin-logout" onClick={onLogout}><LogOut size={16} /> Sign out</button></aside>
    <section className="admin-main"><div className="admin-topbar"><div><span>SPARK-SOULS / MOTHERS</span><ChevronRight size={14} /><strong>{tab === 'applications' ? 'Recruitment overview' : 'Audit trail'}</strong></div><div className="admin-top-user"><span className="admin-online" /> FOUNDER <span className="admin-avatar">{me.user.fullName?.slice(0, 1)}</span></div></div>
      <div className="admin-content"><div className="admin-page-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> FOUNDER CONTROL CENTRE</span><h1>{tab === 'applications' ? 'Recruitment & admission' : 'System activity'}</h1><p>{tab === 'applications' ? 'Review applications, evaluate evidence and assign approved members to the right research division.' : 'A record of important administrative and membership events.'}</p></div><div className="admin-date">{new Intl.DateTimeFormat('en-IN', { dateStyle: 'full' }).format(new Date())}</div></div>
        {error && <div className="alert alert-error"><X size={17} />{error}</div>}
        {tab === 'applications' ? <>
          <div className="stat-grid"><StatCard icon={<Users />} label="Total applications" value={stats?.total ?? '—'} hint="All submitted applications" /><StatCard icon={<Clock3 />} label="Awaiting review" value={stats?.pendingReview ?? '—'} hint="Assessment submitted" /><StatCard icon={<BadgeCheck />} label="Active members" value={stats?.activeMembers ?? '—'} hint="BASS activated" /><StatCard icon={<Activity />} label="Tracked statuses" value={stats?.byStatus?.length ?? '—'} hint="Current workflow states" /></div>
          <div className="admin-list-card"><div className="list-card-head"><div><h2>Applicant pipeline</h2><p>Open an application to review the submitted answers and record a decision.</p></div><span className="record-count">{applications.length} RECORDS</span></div><div className="list-controls"><div className="search-field"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email, reference or BASS ID" /></div><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="ALL">All statuses</option>{Object.entries(STATUS).map(([v, [label]]) => <option key={v} value={v}>{label}</option>)}</select></div>
            <div className="applicant-table-wrap"><table className="applicant-table"><thead><tr><th>APPLICANT</th><th>ASSESSMENT TRACK</th><th>APPLICATION</th><th>STATUS</th><th></th></tr></thead><tbody>{applications.map((app) => <tr key={app.id} className={selectedId === app.id ? 'row-selected' : ''} onClick={() => openApplication(app.id)}><td><strong>{app.name}</strong><span>{app.email}</span></td><td>{app.disciplineLabel}</td><td><code>{app.reference}</code></td><td><StatusPill status={app.status} /></td><td><button className="table-open" aria-label={`Review ${app.name}`}><ChevronRight size={17} /></button></td></tr>)}</tbody></table>{applications.length === 0 && <div className="table-empty"><Search size={23} /><strong>No applications found</strong><span>New submissions will appear here.</span></div>}</div>
          </div>
        </> : <div className="admin-list-card audit-card"><div className="list-card-head"><div><h2>Recent events</h2><p>Administrative actions and account lifecycle events.</p></div></div>{auditEvents.length === 0 ? <button className="button button-secondary" onClick={loadAudit}>Load audit events</button> : <div className="audit-list">{auditEvents.map((event) => <div className="audit-row" key={event.id}><div className="audit-icon"><Activity size={16} /></div><div><strong>{event.action.replaceAll('_', ' ')}</strong><span>{event.actor} · {event.actorEmail || 'System'}</span><small>{event.targetType} / {event.targetId || '—'}</small></div><time>{formatDate(event.createdAt)}</time></div>)}</div>}</div>}
      </div>
    </section>
    {selected && <div className="review-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}><aside className="review-drawer"><div className="drawer-head"><div><span className="card-eyebrow">APPLICATION REVIEW</span><h2>{selected.application.name}</h2><span>{selected.application.email} · {selected.application.reference}</span></div><button className="icon-button" onClick={() => setSelected(null)}><X /></button></div><div className="drawer-scroll"><div className="drawer-status"><StatusPill status={selected.application.status} /><span>Submitted {formatDate(selected.application.submittedAt || selected.application.createdAt)}</span></div>
      <DrawerSection title="Applicant profile"><InfoRow label="Track" value={selected.application.disciplineLabel} /><InfoRow label="Expertise" value={selected.application.expertise} /><InfoRow label="Experience" value={selected.application.experience} /><InfoRow label="Availability" value={selected.application.availability || 'Not provided'} /><InfoRow label="Portfolio" value={selected.application.portfolioUrl ? <a href={selected.application.portfolioUrl} target="_blank" rel="noreferrer">Open link <ArrowUpRight size={12} /></a> : 'Not provided'} /><p className="drawer-prose">{selected.application.motivation}</p></DrawerSection>
      <DrawerSection title="Assessment submission">{selected.assessment ? <><div className="objective-score"><span>OBJECTIVE CHECK</span><strong>{selected.assessment.objectiveScore}/{selected.assessment.objectiveTotal}</strong><small>Only the five multiple-choice items are counted here. Written answers require human review.</small></div>{selected.assessment.answers && <><strong className="drawer-subhead">Universal responses</strong>{Object.entries(selected.assessment.answers.universalAnswers || {}).map(([id, answer]) => <div className="answer-line" key={id}><span>{id}</span><strong>{answer}</strong></div>)}<strong className="drawer-subhead">Specialist responses</strong>{Object.entries(selected.assessment.answers.specialistAnswers || {}).map(([id, answer]) => <div className="answer-block" key={id}><span>{id}</span><p>{answer}</p></div>)}<strong className="drawer-subhead">Applied research challenge</strong><p className="drawer-prose">{selected.assessment.answers.challengeAnswer}</p><strong className="drawer-subhead">AI / resource disclosure</strong><p className="drawer-prose">{selected.assessment.aiDisclosure}</p></>}</> : <p className="muted-copy">No assessment submission is recorded.</p>}</DrawerSection>
      <DrawerSection title="Founder evaluation"><Field label="Reviewer score (0–100)"><input type="number" min="0" max="100" value={review.reviewerScore} onChange={(e) => setReview((v) => ({ ...v, reviewerScore: e.target.value }))} placeholder="Optional" /></Field><Field label="Private review notes"><textarea rows="4" value={review.reviewerNotes} onChange={(e) => setReview((v) => ({ ...v, reviewerNotes: e.target.value }))} placeholder="Evidence observed, strengths, gaps, follow-up questions…" /></Field><Field label="Membership role"><select value={review.assignedRole} onChange={(e) => setReview((v) => ({ ...v, assignedRole: e.target.value }))}>{['COMMUNITY_MEMBER','RESEARCH_CONTRIBUTOR','CORE_RESEARCHER','RESEARCH_LEAD','SCIENTIFIC_ADVISOR'].map((r) => <option key={r} value={r}>{r.replaceAll('_', ' ')}</option>)}</select></Field><Field label="Assigned division"><select value={review.assignedDivision} onChange={(e) => setReview((v) => ({ ...v, assignedDivision: e.target.value }))}>{['Computational Biology & Genomics','Cancer & Molecular Research','AI & Scientific Modelling','Biological Data Intelligence','Research Software & Infrastructure','Research Community'].map((r) => <option key={r}>{r}</option>)}</select></Field><Field label="Assigned project (optional)"><input value={review.assignedProject} onChange={(e) => setReview((v) => ({ ...v, assignedProject: e.target.value }))} placeholder="e.g. SS-COMP-001" /></Field></DrawerSection>
      {decisionResult && <div className="decision-result"><div className="decision-result-head"><CheckCircle2 size={18} /><strong>{decisionResult.message}</strong></div>{decisionResult.bassCode && <div className="bass-issued"><span>ISSUED BASS ID</span><strong>{decisionResult.bassCode}</strong><button className="copy-button" onClick={() => copyText(decisionResult.bassCode)}><Copy size={14} /> Copy ID</button></div>}{decisionResult.activationUrl && <><div className="field"><span className="field-label">One-time activation link · expires in 7 days</span><div className="copy-link-row"><input readOnly value={decisionResult.activationUrl} /><button onClick={() => copyText(decisionResult.activationUrl)}><Copy size={15} /> Copy</button></div></div><div className="acceptance-email"><div className="acceptance-email-head"><Mail size={15} /> ACCEPTANCE EMAIL DRAFT <button onClick={() => copyText(`Subject: SPARK-SOULS — BASS membership approved\n\nHello ${selected.application.name},\n\nYour application to SPARK-SOULS has been approved. Your BASS ID is ${decisionResult.bassCode}.\n\nActivate your membership using this private one-time link: ${decisionResult.activationUrl}\n\nThis link expires in 7 days. Your BASS ID is an identity reference, not a password.\n\nRegards,\nSPARK-SOULS Founder`)}><Copy size={13} /> Copy email</button></div><p>Subject: SPARK-SOULS — BASS membership approved</p><small>Email verification is not integrated in this MVP. Verify the applicant controls the supplied address out-of-band before sending this private link; never post it publicly.</small></div></>}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <div className="drawer-actions"><button className="button button-secondary" disabled={busy} onClick={() => saveDecision('INTERVIEW')}>Interview</button><button className="button button-secondary" disabled={busy} onClick={() => saveDecision('WAITLIST')}>Waitlist</button><button className="button button-secondary" disabled={busy} onClick={() => saveDecision('NOT_SELECTED')}>Not selected</button><button className="button button-primary button-full" disabled={busy || !selected.assessment} onClick={() => saveDecision('ACCEPT')}>{busy ? 'Saving…' : 'Approve & issue BASS ID'} <BadgeCheck size={16} /></button>{selected.application.status === 'ACCEPTED_PENDING_ACTIVATION' && <button className="button button-secondary button-full" disabled={busy} onClick={reissue}>Generate fresh activation link <RefreshIcon /></button>}{['SUBMITTED_FOR_REVIEW','REASSESSMENT_REQUIRED'].includes(selected.application.status) && <button className="text-button" disabled={busy} onClick={reopen}>Reopen assessment for retake</button>}</div>
      </div></aside></div>}
  </main>;
}
function StatCard({ icon, label, value, hint }) { return <div className="stat-card"><div className="stat-card-top">{icon}<span>{label}</span></div><strong>{value}</strong><small>{hint}</small></div>; }
function DrawerSection({ title, children }) { return <section className="drawer-section"><h3>{title}</h3>{children}</section>; }
function InfoRow({ label, value }) { return <div className="info-row"><span>{label}</span><strong>{value}</strong></div>; }

function ActivationPage({ onActivated }) {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [state, setState] = useState('ready');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  async function activate() {
    setState('loading'); setError('');
    try { const result = await api('/api/activation/complete', { method: 'POST', body: JSON.stringify({ token }) }); await onActivated(); setState('done'); setTimeout(() => navigate('/portal'), 1400); }
    catch (e) { setError(e.message); setState('error'); }
  }
  return <PageShell eyebrow="BASS / MEMBERSHIP ACTIVATION" title={<>Your next step<br /><em>starts here.</em></>} intro="This private one-time invitation activates the membership associated with your BASS identity." narrow><div className="form-card activation-card"><div className="login-mark"><Fingerprint size={28} /></div>{state === 'ready' && <><h2>Activate your membership</h2><p>Only continue if you received this private link from the SPARK-SOULS founder at the email address used for your application.</p><button className="button button-primary button-full" disabled={!token} onClick={activate}>Activate BASS membership <ArrowRight size={17} /></button></>}{state === 'loading' && <div className="loading-card"><span className="spinner" /> Activating membership…</div>}{state === 'done' && <div className="success-state"><CheckCircle2 size={35} /><h2>Membership activated</h2><p>Your BASS identity is now active. Opening your workspace…</p></div>}{state === 'error' && <><div className="alert alert-error">{error}</div><p>Contact the founder and request a fresh private invitation. BASS IDs are never used as passwords.</p></>}</div></PageShell>;
}

function App() {
  const [me, setMe] = useState(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const location = useLocation();
  const refreshMe = useCallback(async () => {
    try { const data = await api('/api/me'); setMe(data); return data.user; }
    catch { setMe(null); return null; }
    finally { setAuthLoaded(true); }
  }, []);
  useEffect(() => { refreshMe(); }, [refreshMe]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [location.pathname]);
  async function logout() { await api('/api/auth/logout', { method: 'POST', body: JSON.stringify({}) }).catch(() => {}); setMe(null); window.location.href = '/'; }
  const isPortal = location.pathname.startsWith('/portal') || location.pathname.startsWith('/admin');
  return <div className="app-shell"><Header user={me?.user} onLogout={logout} />
    <Routes>
      <Route path="/" element={<PublicHome />} />
      <Route path="/apply" element={<ApplyPage onApplied={refreshMe} />} />
      <Route path="/login" element={<LoginPage onLogin={refreshMe} />} />
      <Route path="/portal" element={authLoaded ? (me ? <PortalPage me={me} refreshMe={refreshMe} onLogout={logout} /> : <LoginRequired />) : <div className="loading-page"><span className="spinner" /></div>} />
      <Route path="/admin" element={authLoaded ? (me?.user?.role === 'FOUNDER_ADMIN' ? <AdminPage me={me} refreshMe={refreshMe} onLogout={logout} /> : <LoginRequired />) : <div className="loading-page"><span className="spinner" /></div>} />
      <Route path="/activate" element={<ActivationPage onActivated={refreshMe} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    {!isPortal && <div className="footer-spacer" />}
  </div>;
}
function LoginRequired() { return <PageShell eyebrow="SECURE WORKSPACE" title={<>Sign in to<br /><em>continue.</em></>} intro="Your workspace is protected. Sign in with your registered account." narrow><Link to="/login" className="button button-primary">Go to sign in <ArrowRight size={16} /></Link></PageShell>; }
function NotFound() { return <PageShell eyebrow="404 / NOT FOUND" title={<>This page<br /><em>isn't here.</em></>}><Link to="/" className="button button-primary">Return home</Link></PageShell>; }

export default App;
