import { AgentOutput, Evidence } from '../types/agent';
import { StudentContext } from '../types/student';

export async function runRiskAgent(context: StudentContext): Promise<AgentOutput> {
  const marks = context.internalMarks || {};
  const attendance = context.attendance || {};
  const assignments = context.assignments || [];

  // Only available evidence is scored — missing marks/attendance are NEVER
  // treated as zero or as a negative signal.
  const attendanceValues = Object.values(attendance).filter((v): v is number => typeof v === 'number' && v >= 0);
  const lowAttendance = Object.entries(attendance).filter(
    ([, pct]) => typeof pct === 'number' && pct < 65
  );

  const markValues: { subject: string; pct: number }[] = [];
  for (const [subject, data] of Object.entries(marks)) {
    if (typeof data === 'object' && data !== null && 'mark' in data && 'maxMark' in data) {
      const d = data as { mark: number; maxMark: number };
      markValues.push({ subject, pct: Math.round((d.mark / d.maxMark) * 100) });
    } else if (typeof data === 'number') {
      markValues.push({ subject, pct: data });
    }
  }
  const lowMarks = markValues.filter((m) => m.pct < 50);

  // Assignment status: pending = mapped subject with no submission
  const submittedSubjects = new Set(
    assignments.flatMap((a: any) => [a.subjectCode, a.subjectName, a.subjectId].filter(Boolean))
  );
  const pendingSubjects = (context.subjects ? Object.keys(context.subjects) : [])
    .filter((s) => !submittedSubjects.has(s));

  const evidence: Evidence[] = [];
  const insights: string[] = [];

  if (lowAttendance.length > 0) {
    evidence.push({ source: 'AttendanceData', value: lowAttendance.map(([s, p]) => `${s}: ${p}%`), context: 'below 65% — debarment risk' });
    insights.push(`Low attendance: ${lowAttendance.map(([s, p]) => `${s} (${p}%)`).join(', ')}`);
  }
  if (lowMarks.length > 0) {
    evidence.push({ source: 'MarksData', value: lowMarks.map((m) => `${m.subject}: ${m.pct}%`), context: 'below 50% — fail risk' });
    insights.push(`Low marks: ${lowMarks.map((m) => `${m.subject} (${m.pct}%)`).join(', ')}`);
  }
  const weakWithPending = [...new Set([...lowMarks.map((m) => m.subject), ...lowAttendance.map(([s]) => s)])]
    .filter((s) => pendingSubjects.includes(s));
  if (weakWithPending.length > 0) {
    evidence.push({ source: 'AssignmentData', value: weakWithPending.map((s) => `${s} Assignment`), context: 'pending — weak area without submission' });
    insights.push(`Pending assignment in weak area: ${weakWithPending.join(', ')}`);
  }

  const hasRiskSignal = evidence.length > 0;
  const attendanceAvg = attendanceValues.length > 0
    ? Math.round(attendanceValues.reduce((a, b) => a + b, 0) / attendanceValues.length)
    : null;

  const recommendation = hasRiskSignal
    ? `Risk detected: ${insights.join('; ')}. Address immediately to avoid academic penalties.`
    : attendanceValues.length === 0 && markValues.length === 0
      ? 'Insufficient academic data to assess risk — no negative score applied.'
      : 'No significant risk detected based on available data.';

  return {
    agentId: 'risk',
    recommendation,
    evidence,
    reasoning: hasRiskSignal
      ? insights.join('. ')
      : 'No risk signals in available attendance/marks/assignment data.',
    confidence: hasRiskSignal ? 0.9 : 0.5,
    metadata: {
      low_attendance_subjects: lowAttendance.map(([s]) => s),
      low_marks_subjects: lowMarks.map((m) => m.subject),
      pending_assignment_subjects: pendingSubjects,
      attendance_average: attendanceAvg,
      data_availability: {
        marks: markValues.length > 0,
        attendance: attendanceValues.length > 0,
      },
    },
  };
}