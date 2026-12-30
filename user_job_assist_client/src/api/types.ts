/** Standard error detail item returned by the backend error envelope. */
export interface ApiErrorDetail {
  code?: string
  path?: string
  message?: string
  consentType?: ConsentType
}

export interface ApiSuccessEnvelope<T> {
  success: true
  data: T
}

export interface ApiErrorEnvelope {
  success: false
  error: {
    message: string
    details?: ApiErrorDetail[]
  }
}

export type ConsentType = 'job_search' | 'auto_apply'
export type AutoApplyMode = 'link' | 'gmail'

export interface HealthResponse {
  status: 'ok' | string
  database: 'mysql' | 'json-fallback' | string
  llm: 'gemini' | 'heuristic' | string
}

export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface LoginResponse {
  accessToken: string
  expiresIn: string
  user: User
}

export interface CareerProfile {
  id?: string
  userId?: string
  targetRole: string
  location: string
  experienceLevel: string
  salaryMin?: number
  jobType?: string
  createdAt?: string
  updatedAt?: string
}

export interface CareerGoalInput {
  targetRole: string
  location: string
  experienceLevel: string
  salaryMin?: number
  jobType?: string
}

export interface ParsedResume {
  name?: string
  skills: string[]
  experience: string[]
  education: string[]
  projects: string[]
}

export interface ResumeUploadResponse {
  resumeId: string
  parsed: ParsedResume
}

export interface ResumeDetail {
  resumeId: string
  version: number
  source: string
  parsed: ParsedResume
  fitScore?: number
  createdAt?: string
}

export interface ResumeAnalysisResult {
  fitScore: number
  strengths: string[]
  gaps: string[]
}

export interface ClarifyingQuestion {
  id: string
  question: string
}

export interface ClarifyingAnswer {
  id: string
  answer: string
}

export interface ResumeRewriteResponse {
  newResumeId: string
  changesSummary: string[]
}

export interface ResumeVersion {
  resumeId: string
  version: number
  source: string
  fitScore?: number | null
  createdAt: string
}

export interface ConsentRecord {
  type: ConsentType
  granted: boolean
  timestamp?: string | null
  mode?: AutoApplyMode
}

export interface ConsentState {
  userId: string
  job_search: ConsentRecord
  auto_apply: ConsentRecord & { mode: AutoApplyMode }
}

export interface MatchedJob {
  jobId: string
  title: string
  company: string
  location: string
  remote: boolean
  jobType: string
  experienceLevel: string
  salaryMin?: number
  skills: string[]
  description: string
  applyUrl: string
  source: string
  postedAt: string
  matchScore: number
  matchedSkills: string[]
  reasons: string[]
}

export interface JobSearchInput {
  keywords?: string[]
  location?: string
  remoteOnly?: boolean
  limit?: number
}

export interface JobSearchResponse {
  found: number
  saved: number
  jobs: MatchedJob[]
}

export interface JobMatchesResponse {
  jobs: MatchedJob[]
  page: number
  limit: number
  total: number
}

export interface TailorJobResponse {
  tailoredResumeId: string
  coverLetter: string
  matchedSkills: string[]
  missingSkills: string[]
}

export type ApplicationStatus =
  | 'prepared'
  | 'approved'
  | 'submitted'
  | 'interview'
  | 'rejected'
  | 'offer'
  | 'withdrawn'

export type PostSubmitStatus = 'interview' | 'rejected' | 'offer' | 'withdrawn'

export interface ApplicationRecord {
  applicationId: string
  jobId: string
  resumeId?: string
  status: ApplicationStatus
  coverLetter?: string
  jobTitle?: string
  company?: string
  location?: string
  applyUrl?: string
  mode?: AutoApplyMode
  emailSent?: boolean
  preparedAt?: string
  approvedAt?: string
  submittedAt?: string
  updatedAt?: string
  job?: Partial<MatchedJob>
}

export interface PrepareApplicationResponse {
  applicationId: string
  status: 'prepared'
  application: ApplicationRecord
}

export interface ApproveApplicationResponse {
  applicationId: string
  status: 'approved'
  approvedAt: string
}

export interface SubmitApplicationResponse {
  applicationId: string
  status: 'submitted'
  mode: AutoApplyMode
  applyUrl?: string
  emailSent?: boolean
}

export interface ApplicationListResponse {
  applications: ApplicationRecord[]
  page: number
  limit: number
  total: number
}

export type AgentNextAction =
  | 'upload_resume'
  | 'answer_questions'
  | 'review_rewrite'
  | 'grant_consent'
  | 'approve_application'
  | 'ready_for_job_search'
  | 'ask_user'

export interface AgentToolStep {
  name: string
  status: string
  detail: string
  input?: unknown
  output?: unknown
  timestamp: string
}

export interface AgentChatResponse {
  reply: string
  nextAction: AgentNextAction
  runId: string
  sessionId: string
  steps: AgentToolStep[]
}

export interface AgentRunDetail {
  runId: string
  sessionId: string
  status: string
  nextAction: AgentNextAction
  reply: string
  steps: AgentToolStep[]
}

export interface AgentSessionSummary {
  sessionId: string
  title: string
  resumeId?: string | null
  messageCount: number
  lastMessageAt: string
  createdAt: string
}

export interface AgentMessage {
  id?: string
  role: 'user' | 'assistant' | string
  content: string
  runId?: string
  nextAction?: AgentNextAction
  steps?: AgentToolStep[]
  createdAt?: string
}

export interface AgentSessionDetail {
  sessionId: string
  title: string
  resumeId?: string | null
  messages: AgentMessage[]
  runs: AgentRunDetail[]
  createdAt: string
  updatedAt: string
}
