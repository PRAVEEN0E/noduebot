/**
 * Shared API response types — single source of truth for both the
 * Fastify API (apps/api) and the React frontend (apps/web).
 *
 * Type-only: importing from here never emits runtime code.
 */

// ---------- Errors ----------

export interface ApiError {
  error: string
  message?: string
  requestId?: string
}

// ---------- Student ----------

export interface ApiStudent {
  id: string
  name: string
  email: string
  registerNumber: string | null
  department: string | null
  role: string
  collegeId?: string | null
}

// ---------- Dashboard ----------

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH'

export interface DashboardSubject {
  code: string
  name: string
}

export interface DashboardAssignment {
  id: string
  originalName: string | null
  subjectId: string
  submittedAt: string
}

export interface DashboardRecommendation {
  id: string
  query: string
  detectedIntent: string
  agentsUsed: string[]
  confidenceScore: number
  createdAt: string
}

export interface RiskEvidenceItem {
  code: string
  name: string
  attendancePercent: number | null
  internalMarksTotal: number | null
  assignmentStatus: 'SUBMITTED' | 'PENDING' | 'NONE'
  contributedToRisk: boolean
}

export interface DashboardData {
  student: ApiStudent
  riskLevel: RiskLevel
  attendance: Record<string, number>
  marks: Record<string, number>
  subjects: DashboardSubject[]
  daysToExam?: number
  assignments?: DashboardAssignment[]
  riskEvidence?: RiskEvidenceItem[]
  recentRecommendations: DashboardRecommendation[]
}

// ---------- Subjects ----------

export interface SubjectListItemMarks {
  internalTotal: number | null
  cat1: number | null
  cat2: number | null
  attendancePercent: number | null
}

export interface SubjectListItem {
  syllabusText?: string | null
  subjectId: string
  code: string
  name: string
  marks: SubjectListItemMarks
  dataAvailability: {
    marks: boolean
    attendance: boolean
  }
  assignments: {
    submitted: number
    status: 'SUBMITTED' | 'PENDING'
    latestFeedback: string | null
  }
}

export interface SubjectsData {
  student: ApiStudent
  subjects: SubjectListItem[]
}

export interface SubjectData {
  subject: {
    id: string
    code: string
    name: string
    department?: string
    semester?: number
  }
  student: ApiStudent
  attendance: number | null
  marks: { cat1: number | null; cat2: number | null; cat3: number | null; internalMarksTotal: number } | null
  riskLevel: RiskLevel | null
  assignments?: {
    id: string
    originalName: string | null
    submittedAt: string
    aiFeedback: string | null
  }[]
}

// ---------- Recommendations / History ----------

export type PriorityLevel = 'HIGH' | 'MEDIUM' | 'LOW'

export interface StudyPlanPriority {
  subject: string
  code: string
  priorityLevel: PriorityLevel
  priorityScore: number
  allocatedMinutesPerDay: number
  evidence: string[]
  reason: string
}

export interface StudyPlanDay {
  day: number
  phase?: string
  subject: string
  focus?: string
  topics: string[]
  tasks: string[]
  duration_minutes: number
  expectedOutcome?: string
}

export interface StudyPlan {
  duration_days: number
  daily_hours: number
  priority_subjects: string[]
  days: StudyPlanDay[]
  studentProfile?: {
    riskLevel: string | null
    availableHoursPerDay: number
    hoursAreAssumed: boolean
    weakAreas: string[]
    signalsUsed: string[]
  }
  priorities?: StudyPlanPriority[]
  attendanceNote?: string | null
  assumptions?: string[]
  confidence?: { value: number; label: string }
  progression?: { day: number; phase: string; goal: string }[]
}

export interface AgentResult {
  agentId: string
  recommendation: string
  reasoning: string
  confidence: number
  evidence: { source: string; value: any; context?: string }[]
  metadata: Record<string, any>
}

export interface RecommendationData {
  subject?: string
  action: string
  confidence: number
  why: string[]
  target?: string
  intent?: string
  agents?: string[]
  evidence?: { key?: string; value?: string; source?: string; context?: string }[]
  studyPlan?: StudyPlan
  agentResults?: AgentResult[]
  actionRequest?: { type: string; action: string; subjects: string[]; query: string }
}

export interface HistoryEntry {
  id: string
  studentId: string
  query: string
  detectedIntent: string
  agentsUsed: string[]
  confidenceScore: number
  fusedResponse: unknown
  createdAt: string
}

export interface HistoryPageResponse {
  items: HistoryEntry[]
  page: number
  limit: number
  hasMore: boolean
  nextCursor: string | null
}
