import { StudentContext } from '../types/student';

// Capability matrix C: intent -> required agents
// Stage 1 rule-based mapping, extended with the Sprint 6 career/roadmap agents.
const CAPABILITY_MATRIX: Record<string, string[]> = {
  ACADEMIC_QUERY:         ['learning', 'performance'],
  MARK_ANALYSIS:          ['learning', 'performance'],
  STUDY_PLAN:             ['planning', 'learning'],
  EXAM_PREPARATION:       ['planning', 'learning'],
  ATTENDANCE_QUERY:       ['performance', 'risk'],
  PERFORMANCE_ANALYSIS:   ['performance', 'risk'],
  RESOURCE_RECOMMENDATION: ['resource', 'learning'],
  CAREER_GUIDANCE:        ['career', 'roadmap'],
  ROADMAP_REQUEST:        ['roadmap', 'resource'],
  GENERAL_QUERY:          ['learning'],
};

// Stage 2 relevance weights: how strongly each agent depends on each
// context input (0 = no dependence, 1 = mandatory).
const AGENT_CONTEXT_WEIGHTS: Record<string, Record<string, number>> = {
  learning:   { internalMarks: 0.8, attendance: 0.2 },
  performance:{ internalMarks: 1.0, attendance: 0.3 },
  planning:   { examSchedule: 0.8, internalMarks: 0.3 },
  risk:       { attendance: 1.0, internalMarks: 0.4 },
  resource:   { subjects: 0.6, internalMarks: 0.4 },
  career:     { semester: 1.0, internalMarks: 0.6, recommendationHistory: 0.4 },
  roadmap:    { semester: 1.0, subjects: 0.5, internalMarks: 0.5, recommendationHistory: 0.3 },
};

function contextCoverage(agent: string, studentContext: StudentContext): number {
  const weights = AGENT_CONTEXT_WEIGHTS[agent];
  if (!weights) return 1.0;
  let covered = 0;
  let total = 0;
  for (const [key, weight] of Object.entries(weights)) {
    total += weight;
    const value = (studentContext as any)[key];
    const has = value !== undefined && value !== null &&
      (typeof value === 'object' ? Object.keys(value).length > 0 : value !== '');
    if (has) covered += weight;
  }
  return total === 0 ? 1.0 : covered / total;
}

export function selectAgents(intents: string[], studentContext: StudentContext): string[] {
  let selected = new Set<string>();

  // Stage 1: rule-based filtering via the capability matrix
  for (const intent of intents) {
    for (const agent of CAPABILITY_MATRIX[intent] || []) {
      selected.add(agent);
    }
  }

  // Stage 2: context-driven relevance scoring
  // Risk agent fires only when the query concerns attendance/performance/
  // exams AND the student context shows an actual risk signal
  // (any attendance < 70% or any mark < 55). Sprint 7: previously risk fired
  // on (low attendance && risk-related), which — with the 75% threshold —
  // still activated risk for nearly every query of a student with one weak
  // subject; the combined condition keeps risk off irrelevant intents.
  const hasLowAttendance = Object.values(studentContext.attendance || {}).some((val: any) => val < 70);
  const hasLowMark = Object.values(studentContext.internalMarks || {}).some((val: any) => val < 55);
  const riskRelated = intents.some((i) =>
    ['ATTENDANCE_QUERY', 'PERFORMANCE_ANALYSIS', 'EXAM_PREPARATION'].includes(i)
  );
  if (riskRelated && (hasLowAttendance || hasLowMark)) {
    selected.add('risk');
  }

  // Context coverage bonus: drop agents whose required context is entirely
  // absent (e.g., career/roadmap need semester + internalMarks).
  for (const agent of Array.from(selected)) {
    const coverage = contextCoverage(agent, studentContext);
    if (coverage === 0) {
      selected.delete(agent);
    }
  }

  // Team cap: keep the 4 most relevant agents. Relevance = how many of the
  // detected intents need this agent (weighted 2x) plus context coverage.
  if (selected.size > 4) {
    const before = selected.size;
    const ranked = Array.from(selected).sort(
      (a, b) => relevanceScore(b, intents, studentContext) - relevanceScore(a, intents, studentContext)
    );
    selected = new Set(ranked.slice(0, 4));
    console.log(`[agentRouter] Team capped at 4 agents (was ${before}): ${Array.from(selected).join(', ')}`);
  }

  // A data-limited learning response is the explicit fallback, not a fabricated plan.
  if (selected.size === 0) {
    selected.add('learning');
  }

  return Array.from(selected);
}

function relevanceScore(agent: string, intents: string[], studentContext: StudentContext): number {
  const intentHits = intents.filter((i) => (CAPABILITY_MATRIX[i] || []).includes(agent)).length;
  return intentHits * 2 + contextCoverage(agent, studentContext);
}
