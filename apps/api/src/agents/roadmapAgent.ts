import { AgentOutput, Evidence } from '../types/agent';
import { StudentContext } from '../types/student';

const DEPT_STACK: Record<string, { core: string[]; career: string }> = {
  CSE: { core: ['DSA + C++/Java', 'DBMS + SQL', 'Operating Systems', 'Web (React/Node)'], career: 'Software Engineer / SDE' },
  CS:  { core: ['DSA + C++/Java', 'DBMS + SQL', 'Operating Systems', 'Web (React/Node)'], career: 'Software Engineer / SDE' },
  IT:  { core: ['Web (React/Node)', 'DBMS + SQL', 'Cloud basics (AWS)', 'DSA'], career: 'Software / IT Engineer' },
  ECE: { core: ['Embedded C', 'Digital Design', 'PCB / Verilog', 'Python'], career: 'Embedded / VLSI Engineer' },
  EEE: { core: ['Power systems', 'Control systems', 'Python', 'MATLAB'], career: 'Power / Control Engineer' },
  ME:  { core: ['CAD (SolidWorks)', 'Thermodynamics', 'Manufacturing', 'Python'], career: 'Design / Manufacturing Engineer' },
};

function subjectCareerMap(subjects: Record<string, any>): string {
  const names = Object.keys(subjects || {}).join(', ');
  if (!names) return 'Current subjects map to the core career domain of your department.';
  return `Subjects like ${names} build the academic foundation for the ${DEPT_STACK[subjects.dept || '']?.career || 'department career domain'}.`;
}

function weakSubjects(context: StudentContext): string[] {
  const marks = context.internalMarks || {};
  return Object.entries(marks)
    .filter(([, v]: [string, any]) => (typeof v === 'number' ? v : v?.mark ?? 0) < 60)
    .map(([subject]) => subject);
}

export async function runRoadmapAgent(context: StudentContext): Promise<AgentOutput> {
  const stack = DEPT_STACK[context.department] || DEPT_STACK.CSE;
  const weak = weakSubjects(context);
  const semester = context.semester || null;
  const isFinalYear = semester !== null && semester >= 7;

  const phases = [
    {
      phase: 'Immediate (next 2 weeks)',
      targets: [
        `Fix weak foundations: ${weak.length ? weak.join(', ') : 'revision of core topics'} (score > 65% in next internal)`,
        'Set up a fixed 4-hour daily study block with subject rotation',
      ],
    },
    {
      phase: 'This semester',
      targets: [
        `Master core stack: ${stack.core.join(', ')}`,
        'Complete 2 mini-projects applying the core stack',
        isFinalYear ? 'Start placement preparation: 3 DSA problems/day' : 'Reach 75% attendance in every subject',
      ],
    },
    {
      phase: 'Next 6 months',
      targets: [
        `Full-stack build: 1 production-grade project + deployment`,
        isFinalYear
          ? 'Aptitude + communication ready; mock interview score > 7/10'
          : `Internship applications: ${stack.career} roles, portfolio online`,
        'Track weekly: 5 study sessions, 1 mock test, 1 project commit',
      ],
    },
  ];

  const evidence: Evidence[] = [
    ...(semester ? [{ source: 'semester', value: semester, context: `Semester ${semester}${isFinalYear ? ' (final year — placement focus)' : ''}` }] : []),
    { source: 'department', value: context.department, context: `Technology roadmap for ${context.department}` },
    ...(weak.length ? [{ source: 'internalMarks', value: weak, context: `Weak subjects to prioritize: ${weak.join(', ')}` }] : []),
    ...(context.assignments?.length
      ? [{ source: 'AssignmentData', value: context.assignments.length, context: 'Assignment workload considered in roadmap' }]
      : []),
    ...(context.recommendationHistory?.length
      ? [{ source: 'recommendationHistory', value: context.recommendationHistory.length, context: 'Continuity: roadmap builds on previous advice' }]
      : []),
  ];

  return {
    agentId: 'roadmap',
    recommendation: `Phase-wise roadmap: ${phases.map((p) => `${p.phase} → ${p.targets[0]}`).join('; ')}. Technology stack: ${stack.core.join(', ')}. Career target: ${stack.career}.`,
    evidence,
    reasoning: `Derived from semester ${semester}, ${context.department} department stack, and current marks${weak.length ? ` (weak: ${weak.join(', ')})` : ''}.`,
    confidence: 0.78,
    metadata: {
      phases,
      technologyStack: stack.core,
      milestones: phases.map((p) => ({ phase: p.phase, targets: p.targets })),
      subjectToCareer: subjectCareerMap(context.subjects),
      careerTarget: stack.career,
    },
  };
}
