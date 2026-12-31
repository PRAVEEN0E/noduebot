import { AgentOutput, Evidence } from '../types/agent';
import { StudentContext } from '../types/student';

/**
 * ADAPTIVE 7-DAY STUDY PLAN GENERATOR
 * ------------------------------------------------------------------
 * The plan is derived from the student's REAL DB-1 academic context:
 * marks, attendance, CAT trend, assignment submissions, subject type
 * and syllabus text. Nothing is fabricated: every claim in the output
 * traces to a signal below, and signals that are unavailable are
 * excluded from the calculation (never zero-filled).
 */

interface SubjectProfile {
  key: string;
  code: string;
  name: string;
  subjectType: string | null;
  syllabusText: string | null;
  marksPct: number | null;
  cat1: number | null;
  cat2: number | null;
  attendancePct: number | null;
  marksAvailable: boolean;
  attendanceAvailable: boolean;
  assignmentStatus: 'SUBMITTED' | 'PENDING';
  trendDelta: number | null; // cat2 - cat1 (negative = declining)
}

type PriorityLevel = 'HIGH' | 'MEDIUM' | 'LOW';

interface PriorityEntry {
  subject: string;
  code: string;
  priorityLevel: PriorityLevel;
  priorityScore: number;
  allocatedMinutesPerDay: number;
  evidence: string[];
  reason: string;
}

interface PlanDay {
  day: number;
  phase: string;
  subject: string;
  focus: string;
  topics: string[];
  tasks: string[];
  duration_minutes: number;
  expectedOutcome: string;
}

interface StudyPlan {
  duration_days: number;
  daily_hours: number;
  priority_subjects: string[];
  days: PlanDay[];
  studentProfile: {
    riskLevel: string | null;
    availableHoursPerDay: number;
    hoursAreAssumed: boolean;
    weakAreas: string[];
    signalsUsed: string[];
  };
  priorities: PriorityEntry[];
  attendanceNote: string | null;
  assumptions: string[];
  confidence: { value: number; label: string };
  progression: { day: number; phase: string; goal: string }[];
}

// ------------------------------------------------------------------
// Priority scoring — documented, deterministic weights. Each signal
// contributes only when it is actually available; the score is then
// normalized over the weights of the signals that were used.
//   marks:       (100 - marks%) * 0.45   — internal marks weakness
//   attendance:  (100 - att%)  * 0.25   — attendance risk
//   assignment:  PENDING       * 0.20   — no submission recorded
//   trend:       cat1 - cat2   * 0.10   — declining CAT performance
// ------------------------------------------------------------------
const W_MARKS = 0.45;
const W_ATTENDANCE = 0.25;
const W_ASSIGNMENT = 0.20;
const W_TREND = 0.10;

const DEFAULT_DAILY_HOURS = 3; // used only when the query does not state one
const MIN_SUBJECT_MINUTES = 30;
const MAX_SUBJECT_MINUTES = 120;

// Real topic keywords matched against the subject's actual syllabus text.
// A match yields a concrete focus topic FROM THE SYLLABUS (real data);
// no match means topic-level personalization is unavailable and an
// honest fallback phrase is used instead.
const TOPIC_KEYWORDS: string[] = [
  'consensus mechanism', 'proof of work', 'proof of stake', 'smart contract', 'ethereum',
  'hyperledger', 'digital signature', 'blockchain attack', 'gas mechanism', 'solidity',
  'erc-20', 'erc-721', 'decentralized', 'distributed ledger', 'wallet',
  'normalization', 'relational algebra', 'transaction', 'concurrency', 'acid', 'join',
  'sql', 'time complexity', 'sorting', 'linked list', 'graph', 'binary tree', 'hashing',
  'subnetting', 'tcp', 'udp', 'osi', 'routing', 'ip addressing', 'protocol',
  'neural network', 'confusion matrix', 'gradient descent', 'decision tree', 'regression',
  'clustering', 'recursion', 'stack', 'queue',
];

/**
 * When no syllabus text is available, derive meaningful topic hints from the subject
 * name and detected type. This ensures tasks reference real subject content (e.g.
 * "consensus mechanisms and smart contracts" for Blockchain) rather than a generic
 * fallback phrase that gives the student no actionable guidance.
 */
const SUBJECT_TYPE_TOPICS: Record<string, string[]> = {
  blockchain: ['consensus mechanisms and distributed ledger', 'smart contracts and Solidity', 'cryptographic hashing and digital signatures', 'Ethereum architecture and Gas mechanism', 'blockchain security and attacks'],
  database: ['SQL queries and joins', 'normalization (1NF → 3NF)', 'transactions and ACID properties', 'concurrency control and isolation', 'relational algebra'],
  programming: ['core algorithms and time complexity', 'data structures (arrays, linked list, trees)', 'recursion and dynamic programming', 'sorting and searching algorithms', 'graph traversal (BFS, DFS)'],
  networks: ['OSI/TCP-IP model layers', 'IP addressing and subnetting', 'routing protocols (RIP, OSPF, BGP)', 'TCP vs UDP and socket programming', 'network security and firewalls'],
  ai_ml: ['supervised learning (regression, classification)', 'neural networks and gradient descent', 'decision trees and random forests', 'model evaluation (confusion matrix, precision/recall)', 'clustering algorithms (k-means, hierarchical)'],
  lab: ['implementation exercises', 'debugging and testing', 'lab record problems'],
  theory: ['core theoretical concepts', 'fundamental principles and definitions', 'application problems from previous units'],
};

function smartTopicsForSubject(profile: SubjectProfile): string[] {
  const type = detectSubjectType(profile);
  return SUBJECT_TYPE_TOPICS[type] ?? SUBJECT_TYPE_TOPICS.theory;
}

// Retained for any withFallback() call that may still reference it — smart topics
// are now always preferred, so this should never appear in user-facing output.
const WEAK_TOPIC_FALLBACK = 'the subject concepts identified as weak';

const PROGRESSION: { day: number; phase: string; goal: string }[] = [
  { day: 1, phase: 'Diagnosis + Foundation', goal: 'Confirm weak areas and rebuild fundamentals of the top-priority subject' },
  { day: 2, phase: 'Targeted Learning', goal: 'Learn the specific weak topics of the second-priority subject' },
  { day: 3, phase: 'Guided Practice', goal: 'Practice with worked examples and structured problems' },
  { day: 4, phase: 'Problem Solving', goal: 'Solve problems independently under time pressure' },
  { day: 5, phase: 'Weak-Area Reinforcement', goal: 'Revisit the weakest subject and close remaining gaps' },
  { day: 6, phase: 'Mixed Assessment', goal: 'Assess every subject together to measure overall readiness' },
  { day: 7, phase: 'Review + Self-Assessment', goal: 'Consolidate, self-test and plan the next week' },
];

function round5(n: number): number {
  return Math.round(n / 5) * 5;
}

function parseAvailableHours(query: string | undefined): { hours: number; assumed: boolean } {
  const m = query?.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\b/i);
  if (m) {
    const hours = parseFloat(m[1]);
    if (hours >= 1 && hours <= 12) {
      return { hours, assumed: false };
    }
  }
  return { hours: DEFAULT_DAILY_HOURS, assumed: true };
}

/** Matches real syllabus text against known topic keywords. */
function syllabusTopics(syllabusText: string | null): string[] {
  if (!syllabusText) return [];
  // DB stores escaped "\n" as literal backslash-n — normalize so line and
  // heading boundaries are real.
  const text = syllabusText.replace(/\\n/g, '\n');
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const kw of TOPIC_KEYWORDS) {
    const idx = lower.indexOf(kw);
    if (idx >= 0) {
      const lineStart = Math.max(0, text.lastIndexOf('\n', idx - 1) + 1);
      const start = Math.max(lineStart, text.lastIndexOf(' ', idx - 1) + 1);
      // Window of 60 chars past the keyword, cut at the nearest line or
      // UNIT/MODULE heading boundary so phrases never merge headings or
      // get sliced mid-word.
      let end = Math.min(text.length, idx + kw.length + 60);
      const nl = text.indexOf('\n', start);
      if (nl >= 0 && nl < end) end = nl;
      const heading = text.slice(start, end).search(/\b(?:UNIT|MODULE)\s+\S+\s*[-–—:]/i);
      if (heading > 0) end = start + heading;
      let phrase = text.slice(start, end).replace(/[.,;:\s]+$/g, '').trim();
      if (phrase.length > 80) {
        const sp = phrase.lastIndexOf(' ', 80);
        if (sp > 0) phrase = phrase.slice(0, sp).trim();
      }
      if (phrase && !found.includes(phrase)) found.push(phrase);
      if (found.length >= 3) break;
    }
  }
  return found;
}

function detectSubjectType(profile: Pick<SubjectProfile, 'name' | 'code' | 'subjectType'>): string {
  const hay = `${profile.name} ${profile.code}`.toLowerCase();
  const type = (profile.subjectType ?? '').toLowerCase();
  if (type === 'full_lab') return 'lab';
  if (/(dsa|data structure|algorithm|programming|java|python|c\b|c\+\+|oops)/.test(hay)) return 'programming';
  if (/(database|dbms|sql|relational)/.test(hay)) return 'database';
  if (/(blockchain|distributed ledger|dlt|crypto)/.test(hay)) return 'blockchain';
  if (/(network|networking|computer networks)/.test(hay)) return 'networks';
  if (/(machine learning|deep learning|\bai\b|ml\b|neural|artificial intelligence)/.test(hay)) return 'ai_ml';
  if (type === 'theory_with_lab') return 'lab';
  return 'theory';
}

function buildProfiles(context: StudentContext): SubjectProfile[] {
  const profiles: SubjectProfile[] = [];
  for (const [name, subj] of Object.entries(context.subjects || {})) {
    const marks = subj.marks ?? {};
    const internalTotal = typeof marks.internalTotal === 'number' ? marks.internalTotal : null;
    const cat1 = typeof marks.cat1 === 'number' ? marks.cat1 : null;
    const cat2 = typeof marks.cat2 === 'number' ? marks.cat2 : null;
    const attendancePct = typeof subj.attendancePercent === 'number' ? subj.attendancePercent : null;
    const marksAvailable = !!subj.marksAvailable || internalTotal !== null;
    const attendanceAvailable = !!subj.attendanceAvailable || attendancePct !== null;
    profiles.push({
      key: subj.code || name,
      code: subj.code || name,
      name: subj.name || name,
      subjectType: subj.subjectType ?? null,
      syllabusText: subj.syllabusText ?? null,
      marksPct: internalTotal !== null ? Math.min(100, Math.max(0, internalTotal)) : null,
      cat1,
      cat2,
      attendancePct,
      marksAvailable,
      attendanceAvailable,
      assignmentStatus: subj.assignmentStatus === 'SUBMITTED' ? 'SUBMITTED' : 'PENDING',
      trendDelta: cat1 !== null && cat2 !== null ? cat2 - cat1 : null,
    });
  }
  return profiles;
}

interface Scored {
  profile: SubjectProfile;
  score: number | null;
  signals: string[];
  components: { marks: number | null; attendance: number | null; assignment: number | null; trend: number | null };
}

function scoreSubjects(profiles: SubjectProfile[]): Scored[] {
  return profiles.map((p) => {
    const marksWeak = p.marksPct !== null ? (100 - p.marksPct) : null;
    const attRisk = p.attendancePct !== null ? (100 - p.attendancePct) : null;
    const assignUrgency = p.assignmentStatus === 'PENDING' ? 100 : 0;
    const trend = p.trendDelta !== null ? Math.max(0, Math.min(100, (-p.trendDelta) * 2)) : null;

    const used: { value: number | null; weight: number; label: string }[] = [];
    if (marksWeak !== null) used.push({ value: marksWeak, weight: W_MARKS, label: 'marks' });
    if (attRisk !== null) used.push({ value: attRisk, weight: W_ATTENDANCE, label: 'attendance' });
    used.push({ value: assignUrgency, weight: W_ASSIGNMENT, label: 'assignment' });
    if (trend !== null) used.push({ value: trend, weight: W_TREND, label: 'trend' });

    const totalWeight = used.reduce((acc, u) => acc + u.weight, 0);
    const score = totalWeight === 0
      ? null
      : Math.round(used.reduce((acc, u) => acc + (u.value ?? 0) * u.weight, 0) / totalWeight);

    return {
      profile: p,
      score,
      signals: used.map(u => u.label),
      components: {
        marks: marksWeak,
        attendance: attRisk,
        assignment: p.assignmentStatus === 'PENDING' ? assignUrgency : 0,
        trend,
      },
    };
  });
}

function levelOf(score: number): PriorityLevel {
  return score >= 66 ? 'HIGH' : score >= 40 ? 'MEDIUM' : 'LOW';
}

/**
 * Allocates the student's available daily minutes across subjects
 * proportionally to priority score (min/max bounded, rounded to 5 min,
 * never exceeding the available time).
 */
function allocateMinutes(scored: Scored[], availableMinutes: number): Map<string, number> {
  const alloc = new Map<string, number>();
  const withSignals = scored.filter(s => s.score !== null);
  const totalScore = withSignals.reduce((acc, s) => acc + (s.score ?? 0), 0);
  if (totalScore === 0) {
    // No academic signals at all — equal split, marked as data-limited.
    const share = Math.floor(availableMinutes / Math.max(1, scored.length));
    for (const s of scored) alloc.set(s.profile.key, Math.min(share, 60));
    return alloc;
  }

  const strong = new Set(scored.filter(s => s.profile.marksPct !== null && s.profile.marksPct >= 75 && s.profile.assignmentStatus === 'SUBMITTED').map(s => s.profile.key));
  for (const s of withSignals) {
    const base = (s.score ?? 0) / totalScore * availableMinutes * 0.9;
    const clamped = strong.has(s.profile.key)
      ? Math.max(15, Math.min(45, base))
      : Math.max(MIN_SUBJECT_MINUTES, Math.min(MAX_SUBJECT_MINUTES, base));
    alloc.set(s.profile.key, round5(clamped));
  }

  // Scale down if floors pushed the total over the available time.
  let total = Array.from(alloc.values()).reduce((a, b) => a + b, 0);
  if (total > availableMinutes) {
    const factor = availableMinutes / total;
    for (const [k, v] of alloc) alloc.set(k, Math.floor(v * factor));
    total = Array.from(alloc.values()).reduce((a, b) => a + b, 0);
    if (total > availableMinutes) {
      // Final hard cap: reduce largest allocations first.
      const keys = Array.from(alloc.entries()).sort((a, b) => b[1] - a[1]);
      let excess = total - availableMinutes;
      for (const [k, v] of keys) {
        if (excess <= 0) break;
        const cut = Math.min(excess, v);
        alloc.set(k, v - cut);
        excess -= cut;
      }
    }
  }
  return alloc;
}

// ------------------------------------------------------------------
// Activity templates — subject-type specific, phase-aware, band-aware.
// Every task carries a concrete action, subject, topic (when real
// evidence exists), duration and expected outcome.
// ------------------------------------------------------------------
function bandOf(p: SubjectProfile): 'foundation' | 'targeted' | 'maintenance' {
  if (p.marksPct === null) return 'targeted';
  if (p.marksPct < 50) return 'foundation';
  if (p.marksPct < 75) return 'targeted';
  return 'maintenance';
}

function focusOf(p: SubjectProfile): { topic: string; fromSyllabus: boolean; smartTopics: string[] } {
  // 1. Prefer real topics extracted from DB syllabus text
  const syllabusFound = syllabusTopics(p.syllabusText);
  if (syllabusFound.length > 0) {
    return { topic: syllabusFound[0], fromSyllabus: true, smartTopics: syllabusFound };
  }
  // 2. Fall back to subject-name-based smart topics (better than generic phrase)
  const smart = smartTopicsForSubject(p);
  return { topic: smart[0], fromSyllabus: false, smartTopics: smart };
}

type PhaseKey = 'diagnosis' | 'targeted' | 'practice' | 'problems' | 'reinforce' | 'assess' | 'review';

const PHASE_KEYS: PhaseKey[] = ['diagnosis', 'targeted', 'practice', 'problems', 'reinforce', 'assess', 'review'];

interface TaskTemplate {
  tasks: (p: SubjectProfile, focus: string, minutes: number) => string[];
  outcome: (p: SubjectProfile, focus: string) => string;
}

function withFallback(focus: string | null): string {
  return focus && focus !== WEAK_TOPIC_FALLBACK ? focus : WEAK_TOPIC_FALLBACK;
}

// Templates per subject type. `focus` is either a real syllabus topic or
// the honest fallback phrase.
const TYPE_TEMPLATES: Record<string, Record<PhaseKey, TaskTemplate>> = {
  programming: {
    diagnosis: {
      tasks: (p, f, m) => [`Hand-trace ${m} min of core <${p.name}> algorithms (${withFallback(f)}) to identify exactly where understanding breaks`, `Run through 5 small trace exercises and mark the ones you cannot complete — 25 min`],
      outcome: () => 'A list of the 2-3 specific algorithm concepts that need focused work',
    },
    targeted: {
      tasks: (p, f, m) => [`Implement 3 targeted coding problems on ${withFallback(f)} and analyze their time complexity — ${m} min`, `Compare your implementation against a reference solution — 20 min`],
      outcome: () => 'Working implementations with correct complexity notes',
    },
    practice: {
      tasks: (p, f, m) => [`Solve 5 guided coding problems on ${withFallback(f)} with incremental hints — ${m} min`],
      outcome: () => '5 completed problems, hint-free on the last 2',
    },
    problems: {
      tasks: (p, f, m) => [`Solve 8 coding problems covering ${withFallback(f)} under a strict timer — ${m} min`, `Log the problems where the approach took longer than 10 min — 15 min`],
      outcome: () => 'Timed attempt with per-problem timing logged',
    },
    reinforce: {
      tasks: (p, f, m) => [`Re-implement from scratch (no notes) the problems you failed in <${p.name}> — ${m} min`],
      outcome: () => 'Failed problems now solved without reference',
    },
    assess: {
      tasks: (p, f, m) => [`Mixed timed problem set across all subjects — ${Math.min(m, 60)} min`, `Score it against a simple rubric (correctness / complexity / speed) — 15 min`],
      outcome: () => 'A comparable readiness score per subject',
    },
    review: {
      tasks: (p, f, m) => [`Review this week's solutions and classify mistakes (concept vs careless) — ${m} min`, `Write 3 "next week" focus cards for recurring mistakes`],
      outcome: () => 'A prioritized error log and next-week focus list',
    },
  },
  database: {
    diagnosis: {
      tasks: (p, f, m) => [`Write 5 diagnostic SQL queries on ${withFallback(f)} to reveal weak clauses — ${m} min`],
      outcome: () => 'Identified weak SQL clauses and schema concepts',
    },
    targeted: {
      tasks: (p, f, m) => [`Practice ${withFallback(f)} with 5 worked examples (joins, grouping, subqueries) — ${m} min`],
      outcome: () => '5 completed examples with correct output predicted before running',
    },
    practice: {
      tasks: (p, f, m) => [`Solve 5 normalization problems focusing on 2NF → 3NF decomposition — ${Math.min(m, 45)} min`],
      outcome: () => 'Correct decompositions with no partial dependencies',
    },
    problems: {
      tasks: (p, f, m) => [`Solve transaction/concurrency problems (schedules, isolation levels, ACID) — ${m} min`],
      outcome: () => 'Correct schedule classification and conflict reasoning',
    },
    reinforce: {
      tasks: (p, f, m) => [`Redo the normalization and query problems from days 2-3 without notes — ${m} min`],
      outcome: () => 'Weak queries now answered from memory',
    },
    assess: {
      tasks: (p, f, m) => [`Mixed assessment: 10 queries + 3 normalization problems + 2 transaction questions — ${Math.min(m, 60)} min`],
      outcome: () => 'Per-topic readiness scores',
    },
    review: {
      tasks: (p, f, m) => [`Review assessment answers; re-attempt every wrong question once — ${m} min`],
      outcome: () => 'Error log with corrected answers',
    },
  },
  blockchain: {
    diagnosis: {
      tasks: (p, f, m) => [`Explain ${withFallback(f)} in your own words; note gaps against the syllabus — ${m} min`],
      outcome: () => 'A self-audit of which consensus/architecture concepts are unclear',
    },
    targeted: {
      tasks: (p, f, m) => [`Compare PoW vs PoS using 3 real consensus scenarios (security, energy, finality) — ${m} min`],
      outcome: () => 'A written comparison table for 3 scenarios',
    },
    practice: {
      tasks: (p, f, m) => [`Trace the blockchain transaction lifecycle end-to-end on paper — ${Math.min(m, 45)} min`, `Label each step with its cryptographic primitive — 15 min`],
      outcome: () => 'A correct end-to-end lifecycle trace',
    },
    problems: {
      tasks: (p, f, m) => [`Solve 5 conceptual/application questions on ${withFallback(f)} — ${m} min`],
      outcome: () => '5 answered questions, verified against the syllabus',
    },
    reinforce: {
      tasks: (p, f, m) => [`Re-explain ${withFallback(f)} and write 5 one-line takeaways from memory — ${m} min`],
      outcome: () => 'Concise memory-anchored notes',
    },
    assess: {
      tasks: (p, f, m) => [`Mixed assessment: consensus comparison + transaction lifecycle + platform features — ${Math.min(m, 60)} min`],
      outcome: () => 'Readiness score per blockchain topic',
    },
    review: {
      tasks: (p, f, m) => [`Review the assessment and re-do wrong answers; list remaining doubts — ${m} min`],
      outcome: () => 'A residual-questions list for the next week',
    },
  },
  networks: {
    diagnosis: {
      tasks: (p, f, m) => [`Work 3 diagnostic subnetting exercises on ${withFallback(f)} — ${m} min`],
      outcome: () => 'Identified subnetting/protocol gaps',
    },
    targeted: {
      tasks: (p, f, m) => [`Compare key protocols (${withFallback(f)}) in a table: function, ports, reliability — ${m} min`],
      outcome: () => 'A correct protocol comparison table',
    },
    practice: {
      tasks: (p, f, m) => [`Solve 5 numerical problems (addressing, throughput, delay) — ${Math.min(m, 45)} min`],
      outcome: () => '5 solved numericals with unit checks',
    },
    problems: {
      tasks: (p, f, m) => [`Trace packet flow through the stack for 3 scenarios — ${m} min`],
      outcome: () => 'Correct packet-flow traces for 3 scenarios',
    },
    reinforce: {
      tasks: (p, f, m) => [`Redo the failed subnetting exercises from memory — ${m} min`],
      outcome: () => 'Subnetting now done without reference',
    },
    assess: {
      tasks: (p, f, m) => [`Mixed assessment: subnetting + protocol comparison + packet-flow — ${Math.min(m, 60)} min`],
      outcome: () => 'Per-topic readiness scores',
    },
    review: {
      tasks: (p, f, m) => [`Review wrong answers; re-solve once — ${m} min`],
      outcome: () => 'Corrected error log',
    },
  },
  ai_ml: {
    diagnosis: {
      tasks: (p, f, m) => [`Re-derive ${withFallback(f)} from first principles; flag uncertain steps — ${m} min`],
      outcome: () => 'A list of concepts that need focused study',
    },
    targeted: {
      tasks: (p, f, m) => [`Compare model families (${withFallback(f)}) across bias/variance, data needs, interpretability — ${m} min`],
      outcome: () => 'A correct model-comparison table',
    },
    practice: {
      tasks: (p, f, m) => [`Work 3 confusion-matrix / metric exercises by hand — ${Math.min(m, 45)} min`],
      outcome: () => 'Correctly computed metrics',
    },
    problems: {
      tasks: (p, f, m) => [`Implement 2 small models/tasks covering ${withFallback(f)} and evaluate them — ${m} min`],
      outcome: () => '2 small working implementations with metrics',
    },
    reinforce: {
      tasks: (p, f, m) => [`Re-derive the week's weakest concept from scratch — ${m} min`],
      outcome: () => 'Concept re-derived without notes',
    },
    assess: {
      tasks: (p, f, m) => [`Mixed assessment: concept MCQs + metric exercises + 1 implementation — ${Math.min(m, 60)} min`],
      outcome: () => 'Per-topic readiness scores',
    },
    review: {
      tasks: (p, f, m) => [`Review and re-do wrong items; note open questions — ${m} min`],
      outcome: () => 'Corrected error log',
    },
  },
  lab: {
    diagnosis: {
      tasks: (p, f, m) => [`Re-run 3 previous lab exercises for <${p.name}> from scratch and note failures — ${m} min`],
      outcome: () => 'Known-good baseline exercises identified',
    },
    targeted: {
      tasks: (p, f, m) => [`Implement the lab component of ${withFallback(f)} with expected outputs — ${m} min`],
      outcome: () => 'Working implementation with verified outputs',
    },
    practice: {
      tasks: (p, f, m) => [`Write and run 5 mini-experiments covering the lab syllabus — ${Math.min(m, 45)} min`],
      outcome: () => '5 recorded outputs matched to expectations',
    },
    problems: {
      tasks: (p, f, m) => [`Debug and fix the failed experiments from day 3 — ${m} min`],
      outcome: () => 'Failed experiments now passing',
    },
    reinforce: {
      tasks: (p, f, m) => [`Redo the weakest lab exercise end-to-end without reference — ${m} min`],
      outcome: () => 'Lab exercise completed from memory',
    },
    assess: {
      tasks: (p, f, m) => [`Timed lab-style exercise covering all experiments — ${Math.min(m, 60)} min`],
      outcome: () => 'Readiness score per experiment',
    },
    review: {
      tasks: (p, f, m) => [`Review the week's outputs; document recurring errors — ${m} min`],
      outcome: () => 'Error log with fixes',
    },
  },
  theory: {
    diagnosis: {
      tasks: (p, f, m) => [`Self-test on ${withFallback(f)} using 5 diagnostic questions; mark wrong answers — ${m} min`],
      outcome: () => 'Identified weak topics from your own answers',
    },
    targeted: {
      tasks: (p, f, m) => [`Study ${withFallback(f)} from your notes and summarize each concept in 2 lines — ${m} min`],
      outcome: () => 'Two-line summaries for every weak concept',
    },
    practice: {
      tasks: (p, f, m) => [`Answer 5 application questions on ${withFallback(f)} and verify against notes — ${Math.min(m, 45)} min`],
      outcome: () => '5 verified answers',
    },
    problems: {
      tasks: (p, f, m) => [`Write timed answers to 3 past-paper style questions on ${withFallback(f)} — ${m} min`],
      outcome: () => '3 timed answers ready for self-marking',
    },
    reinforce: {
      tasks: (p, f, m) => [`Re-explain ${withFallback(f)} aloud without notes; re-read any part you stumble on — ${m} min`],
      outcome: () => 'Fluency in previously weak topics',
    },
    assess: {
      tasks: (p, f, m) => [`Mixed assessment across all subjects — ${Math.min(m, 60)} min`, `Self-mark against notes — 15 min`],
      outcome: () => 'Per-subject readiness scores',
    },
    review: {
      tasks: (p, f, m) => [`Review the week; re-answer every wrong question once — ${m} min`],
      outcome: () => 'Corrected error log and next-week plan',
    },
  },
};

function tasksForDay(profile: SubjectProfile, phase: PhaseKey, minutes: number): { tasks: string[]; expectedOutcome: string; focus: string; topics: string[] } {
  const type = detectSubjectType(profile);
  const template = TYPE_TEMPLATES[type] ?? TYPE_TEMPLATES.theory;
  const { topic, fromSyllabus, smartTopics } = focusOf(profile);
  const focus = topic; // always a real topic (from syllabus or subject-name inference)
  const tasks = template[phase].tasks(profile, focus, minutes);
  const expectedOutcome = template[phase].outcome(profile, focus);
  // Topics for display: use real syllabus topics > smart inferred topics
  const topics = fromSyllabus ? syllabusTopics(profile.syllabusText) : smartTopics;
  return { tasks, expectedOutcome, focus, topics };
}

function buildDays(
  scored: Scored[],
  allocations: Map<string, number>,
  availableMinutes: number,
  availableHours: number,
): { days: PlanDay[]; attendanceNote: string | null; assumptions: string[] } {
  const ranked = scored
    .filter(s => s.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const weak = ranked.filter(s => s.profile.marksPct !== null && s.profile.marksPct < 75);
  const strong = ranked.filter(s => s.profile.marksPct !== null && s.profile.marksPct >= 75);
  const top = ranked[0];
  const second = ranked[1] ?? top;
  const third = ranked[2] ?? second;

  const attendanceNote = (() => {
    const low = scored
      .filter(s => s.profile.attendancePct !== null && s.profile.attendancePct < 75)
      .map(s => s.profile.name);
    if (low.length === 0) return null;
    return `Attendance is below the available threshold (75%) in ${low.join(', ')} — prioritize attending upcoming sessions in those subjects.`;
  })();

  // Day schedule: week progression phases mapped onto real subject needs.
  const schedule: { day: number; subject: SubjectProfile; phase: PhaseKey }[] = [];
  if (top) {
    schedule.push({ day: 1, subject: top.profile, phase: 'diagnosis' });
    schedule.push({ day: 2, subject: (second && second.profile.key !== top.profile.key ? second : third).profile, phase: 'targeted' });
    schedule.push({ day: 3, subject: (third && third.profile.key !== top.profile.key && third.profile.key !== second?.profile.key ? third : top).profile, phase: 'practice' });
    schedule.push({ day: 4, subject: (weak[1] ?? top).profile, phase: 'problems' });
    schedule.push({ day: 5, subject: top.profile, phase: 'reinforce' });
  }
  if (scored.length === 0) return { days: [], attendanceNote: null, assumptions: [] };

  const days: PlanDay[] = [];
  for (const item of schedule) {
    const minutes = allocations.get(item.subject.key) ?? MIN_SUBJECT_MINUTES;
    const { tasks, expectedOutcome, focus, topics } = tasksForDay(item.subject, item.phase, minutes);
    const phase = PROGRESSION[item.day - 1];
    days.push({
      day: item.day,
      phase: phase.phase,
      subject: item.subject.name,
      focus,
      topics,
      tasks,
      duration_minutes: Math.min(minutes, availableMinutes),
      expectedOutcome,
    });
  }

  // Day 6: mixed assessment across all subjects.
  {
    const phase = PROGRESSION[5];
    const all = [...scored].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    const subjects = all.map(s => s.profile.name).join(', ');
    const total = Math.min(availableMinutes, allocations.size > 0 ? Array.from(allocations.values()).reduce((a, b) => a + b, 0) : availableMinutes);
    days.push({
      day: 6,
      phase: phase.phase,
      subject: 'All subjects',
      focus: 'Mixed assessment of every subject studied this week',
      topics: all.map(s => s.profile.name),
      tasks: [
        `Timed mixed assessment covering: ${subjects} — ${Math.min(total, 60)} min`,
        `Self-mark each section against your notes; record per-subject scores — 20 min`,
      ],
      duration_minutes: Math.min(total, availableMinutes),
      expectedOutcome: 'A per-subject readiness score for next week',
    });
  }

  // Day 7: review + self-assessment.
  {
    const phase = PROGRESSION[6];
    const all = [...scored].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    days.push({
      day: 7,
      phase: phase.phase,
      subject: 'All subjects',
      focus: 'Consolidate the week and plan next week',
      topics: all.map(s => s.profile.name),
      tasks: [
        `Re-answer every wrong question from the week (all subjects) — ${Math.min(availableMinutes, 45)} min`,
        `Write a 1-page weekly summary: concepts fixed, concepts still weak — 20 min`,
        `Draft next week's focus list from the still-weak areas — 10 min`,
      ],
      duration_minutes: Math.min(availableMinutes, 75),
      expectedOutcome: 'A weekly summary and a concrete next-week plan',
    });
  }

  const assumptions: string[] = [];
  if (weak.length === 0 && scored.length > 0) {
    assumptions.push('No subject fell below 75% marks — the week is maintenance-focused.');
  }
  assumptions.push(
    availableHours !== DEFAULT_DAILY_HOURS
      ? `Study time from your query: ${availableHours} h/day.`
      : `Study time not stated in the query — assumed default of ${DEFAULT_DAILY_HOURS} h/day.`,
  );
  const noSyllabus = scored.filter(s => !s.profile.syllabusText || s.profile.syllabusText.trim() === '').map(s => s.profile.name);
  if (noSyllabus.length > 0) {
    // Note: tasks still use smart subject-name-based topics, NOT a generic phrase
    assumptions.push(`Syllabus text not seeded for ${noSyllabus.join(', ')} — tasks derived from subject name and type. Add syllabus via admin for topic-level personalization.`);
  }

  // Allocate an explicit share to every task; displayed task totals and day totals agree.
  for (const day of days) {
    const budget = Math.min(availableMinutes, day.duration_minutes);
    const share = Math.floor(budget / day.tasks.length);
    day.tasks = day.tasks.map((task, i) => {
      const minutes = share + (i < budget % day.tasks.length ? 1 : 0);
      return `${task.replace(/\b\d+(?:\.\d+)? min\b/g, 'the allotted time').replace(/ — the allotted time/g, '')} — ${minutes} min`;
    });
    day.duration_minutes = budget;
  }
  return { days, attendanceNote, assumptions };
}

function planConfidence(scored: Scored[]): { value: number; label: string } {
  // Confidence reflects evidence completeness per the signals actually
  // present (marks, attendance, assignment, trend/syllabus).
  const signalCounts = scored.map(s => s.signals.length);
  if (scored.length === 0) return { value: 0.4, label: 'low' };
  const avgSignals = signalCounts.reduce((a, b) => a + b, 0) / scored.length;
  if (avgSignals >= 3.5) return { value: 0.9, label: 'high' };
  if (avgSignals >= 2.5) return { value: 0.75, label: 'medium' };
  if (avgSignals >= 1.5) return { value: 0.6, label: 'medium' };
  return { value: 0.4, label: 'low' };
}

export async function runPlanningAgent(context: StudentContext): Promise<AgentOutput> {
  const profiles = buildProfiles(context);
  const scored = scoreSubjects(profiles);
  const available = parseAvailableHours(context.query);
  const availableMinutes = Math.round(available.hours * 60);
  const allocations = allocateMinutes(scored, availableMinutes);

  const withSignals = scored.filter(s => s.score !== null);
  const ranked = withSignals.slice().sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const priorities: PriorityEntry[] = ranked.map((s) => {
    const score = s.score ?? 0;
    const p = s.profile;
    const evidence: string[] = [];
    if (p.marksPct !== null) evidence.push(`${p.marksPct}% internal marks`);
    if (p.attendancePct !== null) evidence.push(`${p.attendancePct}% attendance`);
    evidence.push(p.assignmentStatus === 'PENDING' ? 'no assignment submission recorded' : 'assignment submitted');
    if (p.trendDelta !== null) {
      evidence.push(p.trendDelta < 0 ? `declining CAT trend (${p.cat1} → ${p.cat2}/50)` : `stable/improving CAT trend (${p.cat1} → ${p.cat2}/50)`);
    }
    return {
      subject: p.name,
      code: p.code,
      priorityLevel: levelOf(score),
      priorityScore: score,
      allocatedMinutesPerDay: allocations.get(p.key) ?? 0,
      evidence,
      reason: `priority score ${score}/100 from ${s.signals.join(', ')} signals`,
    };
  });

  const { days, attendanceNote, assumptions } = buildDays(scored, allocations, availableMinutes, available.hours);

  const confidence = planConfidence(scored);
  const weakAreas = ranked.filter(s => (s.profile.marksPct ?? 100) < 75 || (s.profile.attendancePct ?? 100) < 75).map(s => s.profile.name);
  const signalsUsed = Array.from(new Set(scored.flatMap(s => s.signals)));

  const studyPlan: StudyPlan = {
    duration_days: 7,
    daily_hours: available.hours,
    priority_subjects: priorities.map(p => p.subject),
    days,
    studentProfile: {
      riskLevel: context.riskScore?.band ?? null,
      availableHoursPerDay: available.hours,
      hoursAreAssumed: available.assumed,
      weakAreas,
      signalsUsed,
    },
    priorities,
    attendanceNote,
    assumptions,
    confidence,
    progression: PROGRESSION,
  };

  const evidence: Evidence[] = ranked.slice(0, 5).map(s => ({
    source: 'SubjectProfile',
    value: `${s.profile.name} (${s.profile.code}): score ${s.score}/100`,
    context: `${s.profile.marksPct ?? 'n/a'}% marks, ${s.profile.attendancePct ?? 'n/a'}% attendance, ${s.profile.assignmentStatus}`,
  }));

  const riskLine = studyPlan.studentProfile.riskLevel
    ? `Academic risk band: ${studyPlan.studentProfile.riskLevel}. `
    : '';
  const priorityLines = priorities.map(
    p => `• ${p.subject} — ${p.priorityLevel} (${p.evidence.join(', ')}; ${p.allocatedMinutesPerDay} min/day)`,
  ).join('\n');
  const recommendation =
    `7-day study plan · ${available.hours} h/day${available.assumed ? ' (assumed default — not stated in your query)' : ''}. ` +
    `${riskLine}\nPriority subjects:\n${priorityLines}\n` +
    (attendanceNote ? `${attendanceNote}\n` : '') +
    `Progression: Day 1 diagnosis → Day 3 guided practice → Day 5 weak-area reinforcement → Day 6 mixed assessment → Day 7 review. ` +
    `Plan confidence: ${confidence.label} (${Math.round(confidence.value * 100)}%).`;

  const reasoningParts = [
    `Generated 7-day plan for ${profiles.length} subject(s) using priority scoring over available signals only`,
    `weights: marks ${W_MARKS}, attendance ${W_ATTENDANCE}, assignment ${W_ASSIGNMENT}, trend ${W_TREND}`,
    `${priorities.filter(p => p.priorityLevel === 'HIGH').length} HIGH-priority subject(s)`,
    `daily capacity ${available.hours}h (${available.assumed ? 'assumed' : 'from query'})`,
    `confidence ${confidence.label} (${Math.round(confidence.value * 100)}%) from evidence completeness`,
  ];

  return {
    agentId: 'planning',
    recommendation,
    evidence,
    reasoning: reasoningParts.join('; '),
    confidence: confidence.value,
    metadata: {
      studyPlan,
      pending_assignment_subjects: scored
        .filter(s => s.profile.assignmentStatus === 'PENDING')
        .map(s => s.profile.name),
      priority_signals: signalsUsed,
    },
  };
}
