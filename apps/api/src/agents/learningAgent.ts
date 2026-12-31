import { AgentOutput, Evidence } from '../types/agent';
import { StudentContext } from '../types/student';

export async function runLearningAgent(context: StudentContext): Promise<AgentOutput> {
  const marks = context.internalMarks || {};
  const attendance = context.attendance || {};
  const assignments = context.assignments || [];

  const subjectData: Record<string, { pct: number }> = {};
  for (const [subject, data] of Object.entries(marks)) {
    if (typeof data === 'object' && data !== null && 'mark' in data && 'maxMark' in data) {
      const d = data as { mark: number; maxMark: number };
      subjectData[subject] = { pct: Math.round((d.mark / d.maxMark) * 100) };
    } else if (typeof data === 'number') {
      subjectData[subject] = { pct: data };
    }
  }

  const weakSubjects = Object.entries(subjectData)
    .filter(([, d]) => d.pct < 60)
    .sort((a, b) => a[1].pct - b[1].pct);

  const insights: string[] = [];
  const gaps: { subject: string; percentage: number; gap: number }[] = [];

  for (const [subject, data] of Object.entries(subjectData)) {
    if (data.pct < 60) {
      const gap = 60 - data.pct;
      insights.push(`${subject} is critically low at ${data.pct}% — needs intensive focus`);
      gaps.push({ subject, percentage: data.pct, gap });
    } else if (data.pct < 75) {
      insights.push(`${subject} at ${data.pct}% — can improve with targeted practice`);
    }
  }

  // Check attendance gaps (available data only)
  const lowAttendance = Object.entries(attendance)
    .filter(([, pct]) => typeof pct === 'number' && pct < 75);
  for (const [subject, pct] of lowAttendance) {
    insights.push(`Low attendance in ${subject} (${pct}%) may impact understanding`);
  }

  // Assignment feedback: structured AI feedback attached where available
  const evidence: Evidence[] = weakSubjects.slice(0, 5).map(([subject, data]) => ({
    source: 'LearningAnalysis',
    value: `${subject}: ${data.pct}%`,
    context: `gap: ${60 - data.pct}%`,
  }));

  for (const a of assignments) {
    if (a.aiFeedback) {
      evidence.push({
        source: 'AssignmentData',
        value: `${a.subjectCode ?? a.subjectId} Assignment`,
        context: 'submitted',
      });
      insights.push(`${a.subjectCode ?? a.subjectId} assignment feedback: ${String(a.aiFeedback).slice(0, 120)}`);
    }
  }

  const weakList = weakSubjects.map(([s]) => s);
  const submittedSubjects = new Set(
    assignments.flatMap((a: any) => [a.subjectCode, a.subjectName, a.subjectId].filter(Boolean))
  );
  const pendingSubjects = (context.subjects
    ? Object.keys(context.subjects)
    : []
  ).filter((s) => !submittedSubjects.has(s));

  let recommendation: string;
  if (weakList.length > 0) {
    recommendation = `Focus on: ${weakList.join(', ')}. Allocate 60% of study time to weak areas.`;
  } else if (pendingSubjects.length > 0) {
    recommendation = `No weak marks recorded. Complete pending assignments for: ${pendingSubjects.join(', ')}.`;
  } else {
    recommendation = Object.keys(subjectData).length === 0
      ? 'Insufficient marks data to assess learning gaps. Ask your instructor to record your assessments.'
      : 'Maintain current learning pace. Focus on exam preparation.';
  }

  return {
    agentId: 'learning',
    recommendation,
    evidence,
    reasoning: insights.length > 0
      ? insights.join('. ')
      : 'No significant learning gaps detected from available data.',
    confidence: Object.keys(subjectData).length > 0 ? 0.80 : 0.40,
    metadata: {
      weak_subjects: weakList,
      learning_gaps: gaps,
      priority_order: weakList,
      all_subject_percentages: Object.fromEntries(
        Object.entries(subjectData).map(([s, d]) => [s, d.pct])
      ),
      assignment_count: assignments.length,
    },
  };
}
