import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  BriefcaseBusiness,
  FileText,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  UploadCloud,
  X,
  Trash2,
  Play,
  BrainCircuit,
  MessageSquareText,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'
import api from './api'
import {
  demoCandidates,
  demoJobs,
  demoStats,
  demoUser,
  sampleInterview,
  sampleMatches,
} from './demo'

const isPortfolio =
  import.meta.env.PROD && import.meta.env.VITE_DEMO_MODE !== 'false'
const demoKey = 'hiresense-demo'

const moneyless = (n) => Number(n || 0).toLocaleString()
const errorMessage = (error, fallback) => {
  const detail = error.response?.data?.detail
  return typeof detail === 'string'
    ? detail
    : Array.isArray(detail)
      ? detail
          .map((item) => item?.msg)
          .filter(Boolean)
          .join('; ') || fallback
      : fallback
}
function Auth({ onAuth, onDemo }) {
  const [mode, setMode] = useState('login'),
    [name, setName] = useState(''),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      const { data } = await api.post(
        `/auth/${mode}`,
        mode === 'register' ? { name, email, password } : { email, password },
      )
      localStorage.setItem('hs_token', data.access_token)
      onAuth(data.user)
      toast.success(mode === 'login' ? 'Welcome back' : 'Account created')
    } catch (err) {
      toast.error(errorMessage(err, 'Unable to authenticate'))
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="auth-shell">
      <section className="auth-art">
        <div className="brand brand-light">
          <span className="brand-mark">
            <Sparkles size={19} />
          </span>{' '}
          hiresense<span>ai</span>
        </div>
        <div className="art-copy">
          <div className="eyebrow light">
            <span /> RECRUITMENT, REIMAGINED
          </div>
          <h1>
            Make every
            <br />
            hire a <em>smart</em> one.
          </h1>
          <p>
            Bring clarity to your talent pipeline with AI-assisted resume
            intelligence, explainable matching and structured interviews.
          </p>
          <div className="art-stats">
            <div>
              <strong>AI</strong>
              <small>Resume insights</small>
            </div>
            <div>
              <strong>360°</strong>
              <small>Candidate view</small>
            </div>
            <div>
              <strong>1 place</strong>
              <small>Hiring workflow</small>
            </div>
          </div>
        </div>
        <div className="art-footer">
          Intelligent hiring starts with better insights.
        </div>
      </section>
      <section className="auth-panel">
        <form className="auth-card" onSubmit={submit}>
          <div className="auth-icon">
            <ShieldCheck size={23} />
          </div>
          <div className="eyebrow">WELCOME TO HIRESENSE</div>
          <h2>
            {mode === 'login'
              ? 'Sign in to your workspace'
              : 'Create your workspace'}
          </h2>
          <p className="muted">
            {mode === 'login'
              ? 'Enter your details to continue to your dashboard.'
              : 'Start organising your recruitment workflow.'}
          </p>
          {mode === 'register' && (
            <label>
              Full name
              <input
                required
                autoComplete="name"
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
              />
            </label>
          )}
          <label>
            Work email
            <input
              required
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </label>
          <label>
            Password
            <input
              required
              minLength="8"
              maxLength={128}
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
            />
          </label>
          <button className="btn primary full" disabled={busy}>
            {busy ? <LoaderCircle className="spin" size={17} /> : null}
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
          <div className="demo-entry">
            <button className="btn subtle full" type="button" onClick={onDemo}>
              <Play size={16} aria-hidden="true" />
              Continue as demo recruiter
            </button>
            <p>Open a sample workspace with fictional candidates and jobs.</p>
          </div>
          <div className="auth-switch">
            {mode === 'login'
              ? 'New to HireSense?'
              : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </div>
          <div className="secure-note">
            <ShieldCheck size={14} /> Your recruiter records are scoped to your
            account.
          </div>
          {import.meta.env.PROD &&
            import.meta.env.VITE_DEMO_MODE !== 'false' && (
              <p className="secure-note" role="note">
                Portfolio demo: use synthetic accounts and resumes only. Hosted
                data may reset.
              </p>
            )}
        </form>
      </section>
    </main>
  )
}
function App() {
  const [user, setUser] = useState(null)
  const [demo, setDemo] = useState(
    () => sessionStorage.getItem(demoKey) === 'active',
  )
  const [session, setSession] = useState(() =>
    localStorage.getItem('hs_token') ? 'checking' : 'ready',
  )
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const token = localStorage.getItem('hs_token')
    if (demo || !token || user) return
    const controller = new AbortController()
    api
      .get('/auth/me', { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return
        setUser(data)
        setSession('ready')
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error.response?.status === 401) {
          localStorage.removeItem('hs_token')
          setUser(null)
          setSession('ready')
        } else {
          setSession('unavailable')
        }
      })
    return () => controller.abort()
  }, [demo, retry, user])

  const enterDemo = useCallback(() => {
    sessionStorage.setItem(demoKey, 'active')
    setDemo(true)
  }, [])
  const exitDemo = useCallback(() => {
    sessionStorage.removeItem(demoKey)
    setDemo(false)
  }, [])
  const logout = useCallback(() => {
    localStorage.removeItem('hs_token')
    setUser(null)
    setSession('ready')
  }, [])

  if (demo)
    return <Workspace key="demo" demo user={demoUser} logout={exitDemo} />
  if (session === 'checking' || session === 'unavailable') {
    return (
      <main className="auth-panel session-panel">
        <section className="auth-card">
          <h1>
            {session === 'checking'
              ? 'Checking your session'
              : 'Could not reach your workspace'}
          </h1>
          <p role="status">
            {session === 'checking'
              ? 'The hosted API may take a moment to start.'
              : 'Retry the connection to open your workspace.'}
          </p>
          {session === 'unavailable' && (
            <button
              className="btn primary full"
              onClick={() => {
                setSession('checking')
                setRetry((count) => count + 1)
              }}
            >
              Retry connection
            </button>
          )}
          <button className="btn subtle full" onClick={enterDemo}>
            Continue as demo recruiter
          </button>
        </section>
      </main>
    )
  }
  if (!user)
    return (
      <>
        <Auth onAuth={setUser} onDemo={enterDemo} />
        <Toaster position="top-right" />
      </>
    )
  return (
    <Workspace key={user.id} user={user} logout={logout} onDemo={enterDemo} />
  )
}
function Workspace({ user, logout, demo = false, onDemo }) {
  const [page, setPage] = useState('Overview'),
    [stats, setStats] = useState(demo ? demoStats : {}),
    [candidates, setCandidates] = useState(demo ? demoCandidates : []),
    [jobs, setJobs] = useState(demo ? demoJobs : []),
    [results, setResults] = useState([]),
    [selectedJob, setSelectedJob] = useState(demo ? demoJobs[0].id : ''),
    [search, setSearch] = useState(''),
    [busy, setBusy] = useState(false),
    [modal, setModal] = useState(''),
    [jobForm, setJobForm] = useState({
      title: '',
      department: 'Engineering',
      location: 'Remote',
      description: '',
      required_skills: 'Python, SQL, React',
    }),
    [questions, setQuestions] = useState([]),
    [questionCandidate, setQuestionCandidate] = useState(''),
    [questionJob, setQuestionJob] = useState('')
  const [file, setFile] = useState(null)
  const [sampleCandidate, setSampleCandidate] = useState(null)
  const [loading, setLoading] = useState(!demo),
    [loadError, setLoadError] = useState(false)
  const refresh = useCallback(async () => {
    if (demo) return
    setLoadError(false)
    try {
      const [s, c, j] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/candidates'),
        api.get('/jobs'),
      ])
      setStats(s.data)
      setCandidates(c.data)
      setJobs(j.data)
      setSelectedJob((previous) =>
        j.data.some((job) => String(job.id) === previous)
          ? previous
          : String(j.data[0]?.id ?? ''),
      )
    } catch (e) {
      if (e.response?.status === 401) {
        logout()
      } else setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [demo, logout])
  useEffect(() => {
    void Promise.resolve().then(refresh)
  }, [refresh])
  const filtered = candidates.filter((c) =>
    `${c.name} ${c.email} ${(c.skills || []).join(' ')}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )
  async function upload(e) {
    e.preventDefault()
    if (demo || !file) return
    const form = new FormData()
    form.append('file', file)
    setBusy(true)
    try {
      const { data } = await api.post('/resumes/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      toast.success(`${data.candidate.name} added successfully`)
      setFile(null)
      setModal('')
      refresh()
    } catch (err) {
      toast.error(errorMessage(err, 'Resume upload failed'))
    } finally {
      setBusy(false)
    }
  }
  async function createJob(e) {
    e.preventDefault()
    if (demo) return
    setBusy(true)
    try {
      const payload = {
        ...jobForm,
        required_skills: jobForm.required_skills
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean),
      }
      const { data } = await api.post('/jobs', payload)
      toast.success('Job created')
      setModal('')
      setJobForm({
        title: '',
        department: 'Engineering',
        location: 'Remote',
        description: '',
        required_skills: 'Python, SQL, React',
      })
      setSelectedJob(String(data.id))
      refresh()
    } catch (err) {
      toast.error(errorMessage(err, 'Could not create job'))
    } finally {
      setBusy(false)
    }
  }
  async function runMatching() {
    if (!selectedJob) return toast.error('Create a job first')
    if (demo) {
      setResults(sampleMatches(selectedJob))
      return
    }
    setBusy(true)
    try {
      const { data } = await api.post(`/matching/jobs/${selectedJob}/run`)
      setResults(data.results)
      setPage('AI Matching')
      void refresh()
      toast.success('Candidate matching completed')
    } catch (e) {
      toast.error(errorMessage(e, 'Matching failed'))
    } finally {
      setBusy(false)
    }
  }
  async function generateQuestions() {
    if (!questionCandidate || !questionJob)
      return toast.error('Choose a candidate and job')
    if (demo) {
      setQuestions(sampleInterview(questionCandidate, questionJob))
      return
    }
    setBusy(true)
    try {
      const { data } = await api.post('/interviews/generate', null, {
        params: { candidate_id: questionCandidate, job_id: questionJob },
      })
      setQuestions(data.questions || [])
    } catch (error) {
      toast.error(errorMessage(error, 'Could not generate questions'))
    } finally {
      setBusy(false)
    }
  }
  async function removeCandidate(id) {
    if (!confirm('Delete this candidate and their matching history?')) return
    try {
      await api.delete(`/candidates/${id}`)
      toast.success('Candidate removed')
      refresh()
    } catch {
      toast.error('Delete failed')
    }
  }
  async function removeJob(id) {
    if (!confirm('Delete this job?')) return
    try {
      await api.delete(`/jobs/${id}`)
      toast.success('Job removed')
      refresh()
    } catch {
      toast.error('Delete failed')
    }
  }
  const nav = [
    ['Overview', LayoutDashboard],
    ['Candidates', Users],
    ['Jobs', BriefcaseBusiness],
    ['AI Matching', BrainCircuit],
    ['Interview Studio', MessageSquareText],
  ]
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Sparkles size={18} />
          </span>{' '}
          hiresense<span>ai</span>
        </div>
        <div className="workspace">
          <div className="workspace-avatar">H</div>
          <div>
            <b>{demo ? 'Sample workspace' : 'Hiring workspace'}</b>
            <small>{demo ? 'Portfolio demo' : 'Recruitment team'}</small>
          </div>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Workspace">
          {nav.map(([label, Icon]) => (
            <button
              key={label}
              aria-current={page === label ? 'page' : undefined}
              className={`nav-item ${page === label ? 'active' : ''}`}
              onClick={() => setPage(label)}
            >
              <Icon size={18} />
              {label}
              {label === 'Candidates' && (
                <span className="nav-count">{candidates.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <Sparkles size={16} />
            </div>
            <b>AI-powered insights</b>
            <p>
              Use matching as decision support. Always review candidate
              evidence.
            </p>
          </div>
          <button className="nav-item" onClick={logout}>
            <LogOut size={18} />
            {demo ? 'Exit demo' : 'Sign out'}
          </button>
          <div className="profile">
            <div className="avatar">
              {(user.name || 'U').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <b>{user.name}</b>
              <small>{user.email}</small>
            </div>
          </div>
        </div>
      </aside>
      <main className="main">
        {(demo || isPortfolio) && (
          <div className="workspace-notice" role="note">
            <span>
              {demo
                ? 'Sample workspace with fictional candidates and jobs. Try matching or generate an interview guide.'
                : 'This hosted workspace is for fictional records only.'}
            </span>
            {!demo && (
              <button type="button" className="text-btn" onClick={onDemo}>
                Open sample workspace <ArrowUpRight size={15} />
              </button>
            )}
          </div>
        )}
        <header className="topbar">
          <div className="crumb">
            Workspace <span>/</span> <b>{page}</b>
          </div>
          <div className="top-actions">
            <button
              type="button"
              className="btn subtle mobile-exit"
              onClick={logout}
            >
              {demo ? 'Exit demo' : 'Sign out'}
            </button>
            {demo && (
              <span className="status-pill">
                <i /> Sample data
              </span>
            )}
            <div className="avatar small">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>
        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">TALENT INTELLIGENCE PLATFORM</div>
              <h1>
                {page === 'Overview'
                  ? 'Good to see you, ' + user.name.split(' ')[0]
                  : page}
              </h1>
              <p>
                {page === 'Overview'
                  ? 'Here’s what’s happening across your recruitment workspace.'
                  : page === 'Candidates'
                    ? 'Review candidate profiles and resume insights.'
                    : page === 'Jobs'
                      ? 'Manage roles and the skills you are hiring for.'
                      : page === 'AI Matching'
                        ? 'Compare candidate evidence against role requirements.'
                        : 'Create structured, role-relevant interview questions.'}
              </p>
            </div>
            <div className="heading-actions">
              {demo && page === 'Overview' ? (
                <button
                  className="btn primary"
                  onClick={() => setPage('Candidates')}
                >
                  <Users size={17} /> Browse sample candidates
                </button>
              ) : !demo && (page === 'Overview' || page === 'Candidates') ? (
                <button
                  className="btn primary"
                  onClick={() => setModal('upload')}
                >
                  <UploadCloud size={16} /> Upload resume
                </button>
              ) : !demo && page === 'Jobs' ? (
                <button className="btn primary" onClick={() => setModal('job')}>
                  <Plus size={17} /> Create job
                </button>
              ) : page === 'AI Matching' ? (
                <button
                  className="btn primary"
                  disabled={busy || !jobs.length}
                  onClick={runMatching}
                >
                  <Sparkles size={16} />{' '}
                  {busy ? 'Analysing…' : 'Run AI matching'}
                </button>
              ) : null}
            </div>
          </div>
          {loading && (
            <p className="workspace-status" role="status">
              Loading your workspace…
            </p>
          )}
          {loadError && (
            <div className="workspace-status" role="alert">
              Could not load your workspace.{' '}
              <button type="button" className="text-btn" onClick={refresh}>
                Retry
              </button>
            </div>
          )}
          {!loading && !loadError && page === 'Overview' && (
            <>
              <div className="stat-grid">
                <Stat
                  icon={Users}
                  label="Total candidates"
                  value={stats.total_candidates || 0}
                  trend="In your talent pool"
                  tone="blue"
                />
                <Stat
                  icon={BriefcaseBusiness}
                  label="Active positions"
                  value={stats.active_jobs || 0}
                  trend="Roles being considered"
                  tone="violet"
                />
                <Stat
                  icon={Activity}
                  label="Matches generated"
                  value={stats.matches_run || 0}
                  trend="Candidate-role comparisons"
                  tone="green"
                />
                <Stat
                  icon={Sparkles}
                  label="Average match score"
                  value={stats.average_match_score || 0}
                  suffix="%"
                  trend="Across saved matches"
                  tone="amber"
                />
              </div>
              <div className="dashboard-grid">
                <section className="panel candidates-panel">
                  <div className="panel-head">
                    <div>
                      <h3>Recent candidates</h3>
                      <p>Latest additions to your talent pool</p>
                    </div>
                    <button
                      className="text-btn"
                      onClick={() => setPage('Candidates')}
                    >
                      View all <ArrowUpRight size={15} />
                    </button>
                  </div>
                  <CandidateTable
                    rows={candidates.slice(0, 5)}
                    onDelete={demo ? undefined : removeCandidate}
                  />
                  {!demo && !candidates.length && (
                    <Empty
                      icon={Users}
                      title="No candidates yet"
                      text={
                        isPortfolio
                          ? 'Explore the sample workspace with fictional candidates.'
                          : 'Upload a resume to start building your talent pool.'
                      }
                      action={isPortfolio ? onDemo : () => setModal('upload')}
                      actionText={
                        isPortfolio
                          ? 'Open demo workspace'
                          : 'Upload first resume'
                      }
                    />
                  )}
                </section>
                <section className="panel quick-panel">
                  <div className="panel-head">
                    <div>
                      <h3>Quick actions</h3>
                      <p>Move your hiring forward</p>
                    </div>
                  </div>
                  <button
                    className="quick-action"
                    onClick={() =>
                      demo ? setPage('Candidates') : setModal('upload')
                    }
                  >
                    <span className="quick-icon blue">
                      <UploadCloud size={18} />
                    </span>
                    <span>
                      <b>
                        {demo ? 'Browse sample candidates' : 'Upload resumes'}
                      </b>
                      <small>
                        {demo
                          ? 'Review the fictional talent pool'
                          : 'Parse candidate profiles from files'}
                      </small>
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                  <button
                    className="quick-action"
                    onClick={() => (demo ? setPage('Jobs') : setModal('job'))}
                  >
                    <span className="quick-icon purple">
                      <Plus size={18} />
                    </span>
                    <span>
                      <b>{demo ? 'Explore sample jobs' : 'Create a job'}</b>
                      <small>
                        {demo
                          ? 'Compare role requirements'
                          : 'Define role and required skills'}
                      </small>
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                  <button
                    className="quick-action"
                    onClick={() => setPage('AI Matching')}
                  >
                    <span className="quick-icon green">
                      <BrainCircuit size={18} />
                    </span>
                    <span>
                      <b>Run AI matching</b>
                      <small>Compare candidates with a role</small>
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                  <div className="insight-note">
                    <Sparkles size={17} />
                    <div>
                      <b>Responsible AI reminder</b>
                      <p>
                        Use scores to prioritise review, not to make automated
                        hiring decisions.
                      </p>
                    </div>
                  </div>
                </section>
              </div>
              <section className="panel jobs-strip">
                <div className="panel-head">
                  <div>
                    <h3>Open positions</h3>
                    <p>Your current hiring pipeline</p>
                  </div>
                  <button className="text-btn" onClick={() => setPage('Jobs')}>
                    Manage jobs <ArrowUpRight size={15} />
                  </button>
                </div>
                {jobs.length ? (
                  <div className="job-cards">
                    {jobs.slice(0, 3).map((j) => (
                      <JobMini key={j.id} job={j} />
                    ))}
                  </div>
                ) : (
                  <Empty
                    icon={BriefcaseBusiness}
                    title="No open positions"
                    text="Create a job description to begin matching candidates."
                    action={() => setModal('job')}
                    actionText="Create a position"
                  />
                )}
              </section>
            </>
          )}
          {page === 'Candidates' && (
            <section className="panel">
              <div className="toolbar">
                <div className="searchbox">
                  <Search size={17} />
                  <input
                    aria-label="Search candidates"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search candidates, skills or email"
                  />
                </div>
                <span className="muted small-text">
                  {filtered.length} candidates
                </span>
              </div>
              <CandidateTable
                rows={filtered}
                onDelete={demo ? undefined : removeCandidate}
                detailed
              onSelect={demo ? setSampleCandidate : undefined}
              />
              {sampleCandidate && demo && (
            <section className="sample-profile" aria-label="Selected sample candidate">
              <div>
                <h3>{sampleCandidate.name} — sample resume</h3>
                <p>{sampleCandidate.summary}</p>
                <p>{sampleCandidate.skills.join(' · ')}</p>
              </div>
              <button className="btn subtle" onClick={() => setSampleCandidate(null)}>Close sample resume</button>
            </section>
          )}
          {!filtered.length && (
                <Empty
                  icon={Users}
                  title="No candidates found"
                  text={
                    demo
                      ? 'Try another name or skill.'
                      : 'Upload a synthetic resume or adjust your search.'
                  }
                  action={demo ? undefined : () => setModal('upload')}
                  actionText="Upload resume"
                />
              )}
            </section>
          )}
          {page === 'Jobs' && (
            <section className="job-list">
              {jobs.map((j) => (
                <article className="panel job-row" key={j.id}>
                  <div className="job-symbol">
                    <BriefcaseBusiness size={20} />
                  </div>
                  <div className="job-info">
                    <h3>{j.title}</h3>
                    <p>
                      {j.department || 'General'} ·{' '}
                      {j.location || 'Location not specified'}
                    </p>
                    <div className="chips">
                      {(j.required_skills || []).map((s) => (
                        <span key={s}>{s}</span>
                      ))}
                    </div>
                  </div>
                  <div className="job-actions">
                    <button
                      className="btn subtle"
                      onClick={() => {
                        setResults([])
                        setSelectedJob(String(j.id))
                        setPage('AI Matching')
                      }}
                    >
                      Match candidates
                    </button>
                    {!demo && (
                      <button
                        className="icon-btn danger"
                        aria-label={'Delete job: ' + j.title}
                        onClick={() => removeJob(j.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </article>
              ))}
              {!jobs.length && (
                <div className="panel">
                  <Empty
                    icon={BriefcaseBusiness}
                    title="Create your first job"
                    text="Add a job description and required skills to start."
                    action={() => setModal('job')}
                    actionText="Create job"
                  />
                </div>
              )}
            </section>
          )}
          {page === 'AI Matching' && (
            <section className="panel">
              <div className="match-toolbar">
                <div>
                  <h3>Candidate-job matching</h3>
                  <p>
                    {demo
                      ? 'Sample scores reflect how many role requirements appear in each fictional resume.'
                      : 'Transparent scoring using resume text relevance and required-skill coverage.'}
                  </p>
                </div>
                <select
                  aria-label="Matching job"
                  value={selectedJob}
                  onChange={(e) => {
                    setResults([])
                    setSelectedJob(e.target.value)
                  }}
                >
                  <option value="">Select a job</option>
                  {jobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title}
                    </option>
                  ))}
                </select>
              </div>
              {results.length ? (
                <>
                  <div className="match-summary">
                    <div>
                      <span>Candidate results</span>
                      <b>{results.length}</b>
                    </div>
                    <div>
                      <span>Top match</span>
                      <b>{results[0]?.score ?? 0}%</b>
                    </div>
                    <div>
                      <span>Selected role</span>
                      <b>
                        {jobs.find((j) => String(j.id) === String(selectedJob))
                          ?.title || '—'}
                      </b>
                    </div>
                  </div>
                  <div className="match-list">
                    {results.map((r, i) => (
                      <div className="match-row" key={r.candidate_id}>
                        <div className="rank">
                          {String(i + 1).padStart(2, '0')}
                        </div>
                        <div className="match-person">
                          <b>{r.candidate_name}</b>
                          <small>{r.explanation}</small>
                          <div className="chips">
                            {r.matched_skills.map((s) => (
                              <span className="good" key={s}>
                                {s}
                              </span>
                            ))}
                            {r.missing_skills.map((s) => (
                              <span className="missing" key={s}>
                                Missing: {s}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="score-wrap">
                          <b>{r.score}%</b>
                          <div className="score-track">
                            <i style={{ width: `${r.score}%` }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <Empty
                  icon={BrainCircuit}
                  title="Ready to find your strongest matches?"
                  text="Select a job and run the matching engine. Scores are explainable decision-support signals."
                  action={runMatching}
                  actionText="Run matching"
                />
              )}
              <div className="disclaimer">
                <AlertCircle size={16} /> AI-generated scores can be incomplete
                or biased. Review original resumes and use consistent,
                job-related criteria; never use this score as the sole hiring
                decision.
              </div>
            </section>
          )}
          {page === 'Interview Studio' && (
            <div className="interview-layout">
              <section className="panel interview-form">
                <div className="ai-heading">
                  <span className="ai-badge">
                    <Sparkles size={18} />
                  </span>
                  <div>
                    <h3>Interview question generator</h3>
                    <p>
                      Build a structured interview guide grounded in the
                      candidate’s resume and the role.
                    </p>
                  </div>
                </div>
                <label htmlFor="interview-candidate">
                  Candidate
                  <select
                    id="interview-candidate"
                    aria-label="Candidate"
                    value={questionCandidate}
                    onChange={(e) => setQuestionCandidate(e.target.value)}
                  >
                    <option value="">Choose a candidate</option>
                    {candidates.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label htmlFor="interview-job">
                  Job position
                  <select
                    id="interview-job"
                    aria-label="Job position"
                    value={questionJob}
                    onChange={(e) => setQuestionJob(e.target.value)}
                  >
                    <option value="">Choose a job</option>
                    {jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className="btn primary full"
                  disabled={busy}
                  onClick={generateQuestions}
                >
                  <Sparkles size={16} />
                  {busy ? 'Generating…' : 'Generate interview questions'}
                </button>
              </section>
              <section className="panel question-panel">
                <div className="panel-head">
                  <div>
                    <h3>Interview guide</h3>
                    <p>Role-relevant prompts and evaluation cues</p>
                  </div>
                  {questions.length > 0 && (
                    <button
                      className="text-btn"
                      onClick={() =>
                        navigator.clipboard
                          .writeText(
                            questions
                              .map(
                                (q, i) =>
                                  `${i + 1}. ${q.question}\nListen for: ${q.what_to_listen_for}`,
                              )
                              .join('\n\n'),
                          )
                          .then(() => toast.success('Copied interview guide'))
                      }
                    >
                      Copy guide
                    </button>
                  )}
                </div>
                {questions.length ? (
                  questions.map((q, i) => (
                    <div className="question" key={i}>
                      <div className="question-num">
                        {String(i + 1).padStart(2, '0')}
                      </div>
                      <div>
                        <span className="question-tag">{q.category}</span>
                        <b>{q.question}</b>
                        <small>
                          <strong>Listen for:</strong> {q.what_to_listen_for}
                        </small>
                      </div>
                    </div>
                  ))
                ) : (
                  <Empty
                    icon={MessageSquareText}
                    title="Your interview guide will appear here"
                    text="Select a candidate and job to generate a tailored question set."
                  />
                )}
              </section>
            </div>
          )}
        </div>
      </main>
      {!demo && modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setModal('')}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="workspace-dialog-title"
            onKeyDown={(event) => {
              if (event.key === 'Escape') setModal('')
            }}
          >
            <div className="modal-head">
              <div>
                <div className="eyebrow">
                  {modal === 'upload' ? 'CANDIDATE INTAKE' : 'ROLE SETUP'}
                </div>
                <h2 id="workspace-dialog-title">
                  {modal === 'upload'
                    ? 'Upload a resume'
                    : 'Create a new position'}
                </h2>
              </div>
              <button
                className="icon-btn"
                autoFocus
                aria-label="Close dialog"
                onClick={() => setModal('')}
              >
                <X size={19} />
              </button>
            </div>
            {modal === 'upload' ? (
              <form onSubmit={upload}>
                <label className="dropzone">
                  <UploadCloud size={29} />
                  <b>{file ? file.name : 'Choose a resume to upload'}</b>
                  <span>PDF, DOCX or TXT · Max 10 MB</span>
                  <input
                    className="visually-hidden"
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                </label>
                <p className="muted tiny">
                  The parser extracts text and common contact/skill fields.
                  Review extracted details after upload.
                </p>
                <button className="btn primary full" disabled={!file || busy}>
                  {busy ? 'Uploading…' : 'Upload and analyse resume'}
                </button>
              </form>
            ) : (
              <form onSubmit={createJob}>
                <label>
                  Job title
                  <input
                    required
                    value={jobForm.title}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, title: e.target.value })
                    }
                    placeholder="e.g. Junior Data Analyst"
                  />
                </label>
                <div className="two-fields">
                  <label>
                    Department
                    <input
                      value={jobForm.department}
                      onChange={(e) =>
                        setJobForm({ ...jobForm, department: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Location
                    <input
                      value={jobForm.location}
                      onChange={(e) =>
                        setJobForm({ ...jobForm, location: e.target.value })
                      }
                    />
                  </label>
                </div>
                <label>
                  Required skills <small>Comma separated</small>
                  <input
                    value={jobForm.required_skills}
                    onChange={(e) =>
                      setJobForm({
                        ...jobForm,
                        required_skills: e.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  Job description
                  <textarea
                    required
                    minLength="20"
                    rows="6"
                    value={jobForm.description}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, description: e.target.value })
                    }
                    placeholder="Describe responsibilities, requirements and qualifications…"
                  />
                </label>
                <button className="btn primary full" disabled={busy}>
                  {busy ? 'Saving…' : 'Create position'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
      <Toaster position="top-right" />
    </div>
  )
}
function Stat({ icon: Icon, label, value, trend, tone, suffix = '' }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={19} />
      </div>
      <span className="stat-label">{label}</span>
      <strong>
        {moneyless(value)}
        {suffix}
      </strong>
      <small>{trend}</small>
    </div>
  )
}
function CandidateTable({ rows, onDelete, onSelect, detailed = false }) {
  return (
    <div
      className="table-wrap"
      role="region"
      aria-label="Candidate table"
      tabIndex={0}
    >
      <table>
        <thead>
          <tr>
            <th>CANDIDATE</th>
            <th>SKILLS</th>
            <th>RESUME</th>
            <th>ADDED</th>
            {onDelete && <th scope="col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id}>
              <td>
                <div className="candidate-cell">
                  <div className="candidate-avatar">
                    {c.name?.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    {onSelect ? <button className="text-btn" onClick={() => onSelect(c)}>{c.name}</button> : <b>{c.name}</b>}
                    <small>{c.email || 'Email not extracted'}</small>
                  </div>
                </div>
              </td>
              <td>
                <div className="chips">
                  {(c.skills || []).slice(0, detailed ? 5 : 3).map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                  {!c.skills?.length && <span>Not detected</span>}
                </div>
              </td>
              <td>
                <span className="file-label">
                  <FileText size={14} />
                  {c.filename || 'Resume'}
                </span>
              </td>
              <td className="date-cell">
                {c.created_at
                  ? new Date(c.created_at).toLocaleDateString()
                  : 'Recently'}
              </td>
              {onDelete && (
                <td>
                  <button
                    className="icon-btn danger"
                    aria-label={'Delete candidate: ' + c.name}
                    onClick={() => onDelete(c.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function JobMini({ job }) {
  return (
    <div className="job-mini">
      <div className="job-symbol">
        <BriefcaseBusiness size={18} />
      </div>
      <div>
        <b>{job.title}</b>
        <small>
          {job.department} · {job.location}
        </small>
        <span>{(job.required_skills || []).slice(0, 3).join(' · ')}</span>
      </div>
    </div>
  )
}
function Empty({ icon: Icon, title, text, action, actionText }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon size={22} />
      </div>
      <b>{title}</b>
      <p>{text}</p>
      {action && (
        <button className="btn subtle" onClick={action}>
          {actionText}
        </button>
      )}
    </div>
  )
}
export default App
