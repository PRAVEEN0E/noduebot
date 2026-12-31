import { AgentOutput, Evidence } from '../types/agent';
import { StudentContext } from '../types/student';

export async function runPerformanceAgent(context: StudentContext): Promise<AgentOutput> {
  const marks = context.internalMarks || {};
  const attendance = context.attendance || {};
  const assignments = context.assignments || [];

  const subjectData: Record<string, { mark: number; maxMark: number; pct: number }> = {};
  for (const [subject, data] of Object.entries(marks)) {
    if (typeof data === 'object' && data !== null && 'mark' in data && 'maxMark' in data) {
      const d = data as { mark: number; maxMark: number };
      subjectData[subject] = {
        mark: d.mark,
        maxMark: d.maxMark,
        pct: Math.round((d.mark / d.maxMark) * 100),
      };
    } else if (typeof data === 'number') {
      subjectData[subject] = { mark: data, maxMark: 100, pct: data };
    }
  }

  const pcts = Object.values(subjectData).map(d => d.pct);
  const overallAvg = pcts.length > 0 ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : null;

  const weakSubjects = Object.entries(subjectData)
    .filter(([, d]) => d.pct < 60)
    .map(([s]) => s);

  const strongSubjects = Object.entries(subjectData)
    .filter(([, d]) => d.pct >= 75)
    .map(([s]) => s);

  const avgAttendance = Object.values(attendance).filter((v): v is number => typeof v === 'number');
  const attendanceAvg = avgAttendance.length > 0
    ? Math.round(avgAttendance.reduce((a, b) => a + b, 0) / avgAttendance.length)
    : null;

  const submittedSubjects = new Set(
    assignments.flatMap((a: any) => [a.subjectCode, a.subjectName, a.subjectId].filter(Boolean))
  );

  const pendingSubjects = (context.subjects ? Object.keys(context.subjects) : [])
    .filter((s) => !submittedSubjects.has(s));

  const insights: string[] = [];
  if (overallAvg !== null) insights.push(`Overall average: ${overallAvg}%`);
  if (weakSubjects.length > 0) insights.push(`Weak subjects: ${weakSubjects.join(', ')}`);
  if (strongSubjects.length > 0) insights.push(`Strong subjects: ${strongSubjects.join(', ')}`);
  if (attendanceAvg !== null) insights.push(`Average attendance: ${attendanceAvg}%`);
  if (assignments.length > 0) insights.push(`${assignments.length} assignment(s) submitted`);
  if (pendingSubjects.length > 0) insights.push(`Pending assignments: ${pendingSubjects.join(', ')}`);

  const evidence: Evidence[] = Object.entries(subjectData).slice(0, 6).map(([subject, data]) => ({
    source: 'PerformanceAnalysis',
    value: `${subject}: ${data.pct}% (${data.mark}/${data.maxMark})`,
    context: data.pct < 60 ? 'below passing' : data.pct < 75 ? 'needs improvement' : 'good',
  }));

  for (const subject of pendingSubjects.slice(0, 5)) {
    if (!subjectData[subject]) {
      evidence.push({
        source: 'AssignmentData',
        value: `${subject} Assignment`,
        context: 'pending — no submission recorded in DB-1',
      });
    }
  }

  const recommendation = weakSubjects.length > 0
    ? `Improve in ${weakSubjects.join(', ')}. Current average is ${overallAvg}%.`
    : overallAvg === null
      ? 'Insufficient marks data to assess performance — complete assignments and track upcoming assessments.'
      : `Maintain performance. Average is ${overallAvg}%.`;

  return {
    agentId: 'performance',
    recommendation,
    evidence,
    reasoning: insights.length > 0 ? insights.join('. ') : 'Performance data analyzed.',
    confidence: Object.keys(subjectData).length > 0 ? 0.85 : 0.50,
    metadata: {
      overall_average_pct: overallAvg,
      subject_percentages: Object.fromEntries(
        Object.entries(subjectData).map(([s, d]) => [s, d.pct])
      ),
      weak_subjects: weakSubjects,
      strong_subjects: strongSubjects,
      total_assessments: Object.keys(subjectData).length,
      attendance_average: attendanceAvg,
      assignment_count: assignments.length,
      pending_assignment_subjects: pendingSubjects,
      actionRequest: weakSubjects.length > 0
        ? { type: 'STUDY_PLAN', action: 'CREATE_STUDY_PLAN', subjects: weakSubjects, query: `Create a personalized study plan focused on: ${weakSubjects.join(', ')}` }
        : null,
    },
  };
}