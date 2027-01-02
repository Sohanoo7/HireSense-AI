export const demoUser = {
  id: 'sample',
  name: 'Alex Morgan',
  email: 'Sample recruiter workspace',
}

export const demoCandidates = [
  {
    id: 'mina',
    name: 'Mina Rao',
    email: 'mina@example.test',
    filename: 'Mina-Rao-sample.txt',
    skills: ['Python', 'FastAPI', 'SQL', 'Docker'],
    summary:
      'Built a Python inventory API and documented how the team measured error rates after releasing it.',
  },
  {
    id: 'elias',
    name: 'Elias Chen',
    email: 'elias@example.test',
    filename: 'Elias-Chen-sample.txt',
    skills: ['SQL', 'Python', 'Tableau', 'Excel'],
    summary:
      'Built a weekly operations dashboard and reconciled differences across reporting sources.',
  },
  {
    id: 'leila',
    name: 'Leila Okafor',
    email: 'leila@example.test',
    filename: 'Leila-Okafor-sample.txt',
    skills: ['React', 'TypeScript', 'Accessibility', 'CSS'],
    summary:
      'Designed a keyboard-accessible application form and tested its error states on mobile.',
  },
]

export const demoJobs = [
  {
    id: 'backend',
    title: 'Backend Engineer',
    department: 'Engineering',
    location: 'Remote',
    required_skills: ['Python', 'FastAPI', 'SQL', 'Testing'],
  },
  {
    id: 'analyst',
    title: 'Product Data Analyst',
    department: 'Analytics',
    location: 'Hybrid',
    required_skills: ['SQL', 'Python', 'Tableau', 'Experimentation'],
  },
  {
    id: 'frontend',
    title: 'Frontend Engineer',
    department: 'Engineering',
    location: 'Remote',
    required_skills: ['React', 'TypeScript', 'Accessibility', 'Testing'],
  },
]

export function sampleMatches(jobId) {
  const job = demoJobs.find(({ id }) => id === jobId)
  if (!job) return []
  return demoCandidates
    .map((candidate) => {
      const matched = job.required_skills.filter((skill) =>
        candidate.skills.includes(skill),
      )
      const missing = job.required_skills.filter(
        (skill) => !candidate.skills.includes(skill),
      )
      return {
        candidate_id: candidate.id,
        candidate_name: candidate.name,
        score: Math.round((100 * matched.length) / job.required_skills.length),
        matched_skills: matched,
        missing_skills: missing,
        explanation:
          matched.length +
          ' of ' +
          job.required_skills.length +
          ' listed skills appear in this fictional resume.',
      }
    })
    .sort((a, b) => b.score - a.score)
}

const initialMatches = sampleMatches(demoJobs[0].id)
export const demoStats = {
  total_candidates: demoCandidates.length,
  active_jobs: demoJobs.length,
  matches_run: initialMatches.length,
  average_match_score: Math.round(
    initialMatches.reduce((sum, result) => sum + result.score, 0) /
      initialMatches.length,
  ),
}

export function sampleInterview(candidateId, jobId) {
  const candidate = demoCandidates.find(({ id }) => id === candidateId)
  const job = demoJobs.find(({ id }) => id === jobId)
  if (!candidate || !job) return []
  const evidence = sampleMatches(jobId).find(
    (result) => result.candidate_id === candidateId,
  )
  return [
    {
      category: 'Project evidence',
      question:
        'Walk us through a project you owned that relates to the ' +
        job.title +
        ' role. What did you measure, and what changed?',
      what_to_listen_for:
        'Specific contributions, trade-offs, and outcomes. Sample profile: ' +
        candidate.summary,
    },
    {
      category: 'Job skills',
      question:
        'How would you approach a small project that uses ' +
        (evidence.missing_skills[0] ?? job.required_skills[0]) +
        '?',
      what_to_listen_for:
        'A practical starting point, how the candidate would validate the result, and where they would ask for feedback.',
    },
    {
      category: 'Collaboration',
      question:
        'Describe how you reached agreement when a teammate proposed a different approach.',
      what_to_listen_for:
        'Shared criteria, a fair comparison of trade-offs, and constructive follow-through.',
    },
  ]
}
