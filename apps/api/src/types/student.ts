export interface StudentSubjectProfile {
  code: string;
  name: string;
  subjectType: string | null;
  syllabusText: string | null;
  marks: { internalTotal: number | null; cat1: number | null; cat2: number | null };
  attendancePercent: number | null;
  marksAvailable: boolean;
  attendanceAvailable: boolean;
  assignmentStatus: 'SUBMITTED' | 'PENDING';
}

export interface StudentContext {
  studentId: string;
  department: string;
  semester: number;
  attendance: Record<string, number>;
  internalMarks: Record<string, any>;
  subjects: Record<string, StudentSubjectProfile>;
  examSchedule: Record<string, any>;
  recommendationHistory: any[];
  assignments: any[];
  query?: string;
  riskScore?: { score: number | null; band: string | null; narrative: string | null } | null;
}