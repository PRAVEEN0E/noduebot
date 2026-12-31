import { AgentOutput, Evidence } from '../types/agent';
import { StudentContext } from '../types/student';

const DEPARTMENT_SKILLS: Record<string, { tech: string[]; domain: string }> = {
  CSE: { tech: ['Data Structures & Algorithms', 'Operating Systems / DBMS', 'System Design'], domain: 'software engineering' },
  CS:  { tech: ['Data Structures & Algorithms', 'Operating Systems / DBMS', 'System Design'], domain: 'software engineering' },
  IT:  { tech: ['Data Structures & Algorithms', 'Web Technologies', 'Cloud / DevOps'], domain: 'software engineering' },
  ECE: { tech: ['Digital Logic / VLSI', 'Embedded Systems', 'C Programming'], domain: 'electronics' },
  EEE: { tech: ['Circuit Analysis', 'Control Systems', 'Power Systems'], domain: 'power & energy' },
  ME:  { tech: ['Thermodynamics', 'Manufacturing', 'CAD / Design'], domain: 'mechanical' },
};

const COMPANY_TIERS = {
  product: {
    focus: 'DSA (LeetCode Medium), system design, strong CS fundamentals',
    aptitudeWeight: 0.3,
  },
  service: {
    focus: 'DSA basics, SQL, programming languages, aptitude and verbal',
    aptitudeWeight: 0.5,
  },
  startup: {
    focus: 'full-stack building skills, DSA basics, product thinking, rapid prototyping',
    aptitudeWeight: 0.2,
  },
};

function meanInternalMark(context: StudentContext): number {
  const values = Object.values(context.internalMarks || {});
  if (values.length === 0) return 0;
  return values.reduce((acc: number, v: any) => acc + (typeof v === 'number' ? v : v?.mark ?? 0), 0) / values.length;
}

function semestersLeft(context: StudentContext): number {
  const semester = context.semester || 1;
  return Math.max(1, 8 - semester);
}

export async function runCareerAgent(context: StudentContext): Promise<AgentOutput> {
  if (!context.semester || Object.keys(context.internalMarks).length === 0) {
    return { agentId: 'career', recommendation: 'Placement readiness cannot be estimated until semester and marks are recorded.',
      evidence: [], reasoning: 'Required academic data is unavailable.', confidence: 0,
      metadata: { placementReadiness: 'Unknown', preparationTimelineWeeks: null, skillGaps: [], resources: [] } };
  }
  const tierKey: string = (context as any).targetCompanyTier || 'product';
  const tier =
    (COMPANY_TIERS as Record<string, { focus: string; aptitudeWeight: number }>)[tierKey] ||
    COMPANY_TIERS.product;

  const avg = meanInternalMark(context);
  const readiness: 'Low' | 'Medium' | 'High' = avg >= 75 ? 'High' : avg >= 60 ? 'Medium' : 'Low';

  const deptSkills = DEPARTMENT_SKILLS[context.department] || DEPARTMENT_SKILLS.CSE;
  const semestersLeftCount = semestersLeft(context);
  const weeksLeft = semestersLeftCount * 16;

  const skillGaps = [
    { skill: `${deptSkills.tech[0]} (${tier.focus.split(',')[0]})`, severity: 'high' },
    { skill: `Quantitative aptitude & logical reasoning (${tier.focus.split(',')[2] || 'aptitude'})`, severity: 'medium' },
    { skill: 'Communication & resume/portfolio', severity: 'medium' },
  ];

  const timelineWeeks = readiness === 'High' ? Math.round(weeksLeft * 0.5) : Math.round(weeksLeft * 0.75);

  const evidence: Evidence[] = [
    { source: 'internalMarks', value: avg, context: `Current internal average ${avg.toFixed(1)}% → readiness ${readiness}` },
    { source: 'semester', value: context.semester, context: `${semestersLeftCount} semester(s) remain before placement season` },
    { source: 'department', value: context.department, context: `Domain stack for ${context.department}` },
    ...(context.recommendationHistory?.length
      ? [{ source: 'recommendationHistory', value: context.recommendationHistory.length, context: `${context.recommendationHistory.length} previous recommendations — continuing from prior advice` }]
      : []),
  ];

  return {
    agentId: 'career',
    recommendation: `Placement readiness: ${readiness.toUpperCase()}. ${skillGaps[0].skill}; ${skillGaps[1].skill}; ${skillGaps[2].skill}. Prepare over ${timelineWeeks} weeks targeting a ${tierKey} company tier.`,
    evidence,
    reasoning: `Based on internal average ${avg.toFixed(1)}%, ${context.department} domain, and ${semestersLeftCount} semesters remaining.`,
    confidence: 0.8,
    metadata: {
      placementReadiness: readiness,
      skillGaps: skillGaps.map((g) => g.skill),
      preparationTimelineWeeks: timelineWeeks,
      resources: [
        { category: 'DSA', resource: tier.focus.split(',')[0] },
        { category: 'System Design', resource: 'Grokking System Design, Designing Data-Intensive Applications' },
        { category: 'Aptitude', resource: 'Aptitude books (quant + verbal), mock tests weekly' },
        { category: 'Communication', resource: 'mock interviews, group discussions, resume review' },
      ],
      targetCompanyTier: tierKey,
    },
  };
}
