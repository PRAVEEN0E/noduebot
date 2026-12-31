// UI-only types (not part of the API contract)
import type { RecommendationData } from '../../../packages/shared/src'

export interface Message {
  id: string
  role: 'user' | 'ai'
  content: string
  recommendation?: RecommendationData
  timestamp: Date
}

// API contract types — single source of truth in packages/shared.
export type {
  ApiError,
  ApiStudent,
  RiskLevel,
  DashboardSubject,
  DashboardAssignment,
  DashboardRecommendation,
  RiskEvidenceItem,
  DashboardData,
  SubjectListItemMarks,
  SubjectListItem,
  SubjectsData,
  SubjectData,
  StudyPlanDay,
  StudyPlan,
  AgentResult,
  RecommendationData,
  HistoryEntry,
  HistoryPageResponse,
} from '../../../packages/shared/src'
