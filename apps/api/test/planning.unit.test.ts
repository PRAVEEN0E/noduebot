import { describe, it, expect } from 'vitest';
import { runPlanningAgent } from '../src/agents/planningAgent';
import type { StudentContext } from '../src/types/student';

// ------------------------------------------------------------------
// Unit tests for the adaptive study-plan agent. These run without the
// AI service: synthetic contexts exercise the deterministic priority
// scoring, time allocation, subject-type templates, attendance handling,
// fallback phrasing and confidence logic.
// ------------------------------------------------------------------

const BASE: StudentContext = {
  studentId: 'test-student',
  department: 'CSE',
  semester: 5,
  attendance: {},
  internalMarks: {},
  subjects: {},
  examSchedule: {},
  recommendationHistory: [],
  assignments: [],
};

function subj(partial: Partial<StudentContext['subjects'][string]>): StudentContext['subjects'][string] {
  return {
    code: 'CS101',
    name: 'Data Structures',
    subjectType: 'programming',
    syllabusText: null,
    marks: { internalTotal: null, cat1: null, cat2: null },
    attendancePercent: null,
    marksAvailable: false,
    attendanceAvailable: false,
    assignmentStatus: 'PENDING',
    ...partial,
  };
}

const ctx = (subjects: StudentContext['subjects']): StudentContext => ({ ...BASE, subjects });

const GENERIC_PHRASES = [
  'Review all chapter summaries',
  'Solve 10 practice problems',
  'Create flashcards',
];

describe('planning agent — personalization', () => {
  it('ranks a weak programming subject above a strong database subject', async () => {
    const context = ctx({
      weak: subj({
        code: 'CS101', name: 'Data Structures', subjectType: 'programming',
        marks: { internalTotal: 35, cat1: 20, cat2: 15 }, marksAvailable: true,
        attendancePercent: 58, attendanceAvailable: true,
      }),
      strong: subj({
        code: 'CS202', name: 'DBMS', subjectType: 'database',
        marks: { internalTotal: 85, cat1: 45, cat2: 40 }, marksAvailable: true,
        attendancePercent: 92, attendanceAvailable: true,
        assignmentStatus: 'SUBMITTED',
      }),
    });
    const out = await runPlanningAgent(context);
    const plan = out.metadata.studyPlan;
    expect(plan.priorities[0].code).toBe('CS101');
    expect(plan.priorities[0].allocatedMinutesPerDay).toBeGreaterThan(plan.priorities[1].allocatedMinutesPerDay);
    expect(plan.days[0].subject).toContain('Data Structures');
  });

  it('produces different plans for two different students on the same query', async () => {
    const weak = await runPlanningAgent(ctx({
      a: subj({
        code: 'CS101', name: 'Data Structures', subjectType: 'programming',
        marks: { internalTotal: 30, cat1: 18, cat2: 12 }, marksAvailable: true,
        attendancePercent: 50, attendanceAvailable: true,
      }),
      b: subj({
        code: '23AMO37', name: 'Blockchain', subjectType: 'blockchain',
        marks: { internalTotal: 45, cat1: 25, cat2: 20 }, marksAvailable: true,
        attendancePercent: 80, attendanceAvailable: true,
        assignmentStatus: 'SUBMITTED',
      }),
    }));
    const strong = await runPlanningAgent(ctx({
      a: subj({
        code: 'CS101', name: 'Data Structures', subjectType: 'programming',
        marks: { internalTotal: 88, cat1: 46, cat2: 42 }, marksAvailable: true,
        attendancePercent: 95, attendanceAvailable: true,
        assignmentStatus: 'SUBMITTED',
      }),
      b: subj({
        code: '23AMO37', name: 'Blockchain', subjectType: 'blockchain',
        marks: { internalTotal: 40, cat1: 22, cat2: 18 }, marksAvailable: true,
        attendancePercent: 45, attendanceAvailable: true,
      }),
    }));

    const weakPlan = weak.metadata.studyPlan;
    const strongPlan = strong.metadata.studyPlan;
    expect(weakPlan.priorities[0].code).not.toBe(strongPlan.priorities[0].code);
    expect(weakPlan.days[0].subject).not.toBe(strongPlan.days[0].subject);
    expect(JSON.stringify(weakPlan.days)).not.toBe(JSON.stringify(strongPlan.days));
  });

  it('uses real syllabus topics when available and the honest fallback otherwise', async () => {
    const withSyllabus = await runPlanningAgent(ctx({
      b: subj({
        code: '23AMO37', name: 'Blockchain', subjectType: 'blockchain',
        marks: { internalTotal: 50, cat1: 30, cat2: 20 }, marksAvailable: true,
        attendancePercent: 58, attendanceAvailable: true,
        syllabusText: 'UNIT I - Introduction to Blockchain\nConsensus mechanisms, Bitcoin architecture\nUNIT II - Ethereum & Smart Contracts\nSolidity basics',
      }),
    }));
    const day1 = withSyllabus.metadata.studyPlan.days[0];
    expect(day1.focus).toContain('Consensus mechanisms');
    expect(day1.focus).not.toContain('UNIT II');
    expect(day1.topics.length).toBeGreaterThan(0);

    const noSyllabus = await runPlanningAgent(ctx({
      b: subj({
        code: '23AMO37', name: 'Blockchain', subjectType: 'blockchain',
        marks: { internalTotal: 50, cat1: 30, cat2: 20 }, marksAvailable: true,
        attendancePercent: 58, attendanceAvailable: true,
        syllabusText: null,
      }),
    }));
    const day = noSyllabus.metadata.studyPlan.days[0];
    expect(day.focus).toBeDefined();
    expect(day.focus.length).toBeGreaterThan(0);
    const assumptions = noSyllabus.metadata.studyPlan.assumptions.join(' ');
    expect(assumptions).toContain('Syllabus text not seeded');
  });

  it('flags low attendance as an attendance note, not as a study task', async () => {
    const out = await runPlanningAgent(ctx({
      a: subj({
        code: 'CS101', name: 'Data Structures', subjectType: 'programming',
        marks: { internalTotal: 55, cat1: 30, cat2: 25 }, marksAvailable: true,
        attendancePercent: 62, attendanceAvailable: true,
      }),
      b: subj({
        code: 'CS202', name: 'DBMS', subjectType: 'database',
        marks: { internalTotal: 75, cat1: 40, cat2: 35 }, marksAvailable: true,
        attendancePercent: 90, attendanceAvailable: true,
      }),
    }));
    const plan = out.metadata.studyPlan;
    expect(plan.attendanceNote).toMatch(/attendance|attend/i);
    expect(plan.attendanceNote).toContain('Data Structures');
    const allTasks = plan.days.flatMap((d: { tasks: string[] }) => d.tasks).join(' ');
    expect(allTasks).not.toMatch(/attend/i);
  });

  it('respects the study time stated in the query and never exceeds it', async () => {
    const out = await runPlanningAgent({
      ...ctx({
        a: subj({
          code: 'CS101', name: 'Data Structures', subjectType: 'programming',
          marks: { internalTotal: 40, cat1: 22, cat2: 18 }, marksAvailable: true,
          attendancePercent: 60, attendanceAvailable: true,
        }),
        b: subj({
          code: 'CS202', name: 'DBMS', subjectType: 'database',
          marks: { internalTotal: 70, cat1: 36, cat2: 34 }, marksAvailable: true,
          attendancePercent: 85, attendanceAvailable: true,
        }),
      }),
      query: 'Give me a plan for 2 hours a day',
    });
    const plan = out.metadata.studyPlan;
    expect(plan.daily_hours).toBe(2);
    expect(plan.studentProfile.hoursAreAssumed).toBe(false);
    for (const day of plan.days) {
      expect(day.duration_minutes).toBeLessThanOrEqual(120);
    }
  });

  it('defaults to the assumed 3 h/day when the query states no time', async () => {
    const out = await runPlanningAgent({
      ...ctx({
        a: subj({
          code: 'CS101', name: 'Data Structures', subjectType: 'programming',
          marks: { internalTotal: 40, cat1: 22, cat2: 18 }, marksAvailable: true,
          attendancePercent: 60, attendanceAvailable: true,
        }),
      }),
      query: 'Give me a 7-day study plan',
    });
    const plan = out.metadata.studyPlan;
    expect(plan.daily_hours).toBe(3);
    expect(plan.studentProfile.hoursAreAssumed).toBe(true);
    expect(plan.assumptions.join(' ')).toMatch(/3 h\/day/i);
  });

  it('never emits the old generic template strings', async () => {
    const out = await runPlanningAgent(ctx({
      a: subj({
        code: 'CS101', name: 'Data Structures', subjectType: 'programming',
        marks: { internalTotal: 40, cat1: 22, cat2: 18 }, marksAvailable: true,
        attendancePercent: 60, attendanceAvailable: true,
      }),
      b: subj({
        code: 'CS202', name: 'DBMS', subjectType: 'database',
        marks: { internalTotal: 70, cat1: 36, cat2: 34 }, marksAvailable: true,
        attendancePercent: 85, attendanceAvailable: true,
      }),
      c: subj({
        code: 'CS281', name: 'Web Tech Lab', subjectType: 'lab',
        marks: { internalTotal: 65, cat1: 33, cat2: 32 }, marksAvailable: true,
        attendancePercent: 88, attendanceAvailable: true,
      }),
    }));
    const text = JSON.stringify(out.metadata.studyPlan);
    for (const phrase of GENERIC_PHRASES) {
      expect(text).not.toContain(phrase);
    }
  });

  it('handles syllabus text with escaped newlines (literal \\n as stored in DB)', async () => {
    const out = await runPlanningAgent(ctx({
      b: subj({
        code: '23AMO37', name: 'Blockchain', subjectType: 'blockchain',
        marks: { internalTotal: 50, cat1: 30, cat2: 20 }, marksAvailable: true,
        attendancePercent: 58, attendanceAvailable: true,
        syllabusText: 'UNIT I – Introduction to Blockchain: Consensus mechanisms, Bitcoin architecture.\\n\\nUNIT II – Ethereum & Smart Contracts: Solidity basics, Gas mechanism.',
      }),
    }));
    const day1 = out.metadata.studyPlan.days[0];
    expect(day1.focus).toContain('Consensus mechanisms');
    expect(day1.focus).not.toContain('UNIT');
    expect(day1.focus).not.toContain('\\n');
  });

  it('reports higher confidence when more evidence signals are available', async () => {
    const rich = await runPlanningAgent(ctx({
      a: subj({
        code: 'CS101', name: 'Data Structures', subjectType: 'programming',
        marks: { internalTotal: 40, cat1: 22, cat2: 18 }, marksAvailable: true,
        attendancePercent: 60, attendanceAvailable: true,
      }),
    }));
    const poor = await runPlanningAgent(ctx({
      a: subj({
        code: 'CS101', name: 'Data Structures', subjectType: 'programming',
        marks: { internalTotal: null, cat1: null, cat2: null }, marksAvailable: false,
        attendancePercent: null, attendanceAvailable: false,
      }),
    }));
    expect(rich.metadata.studyPlan.confidence.value).toBeGreaterThan(poor.metadata.studyPlan.confidence.value);
    expect(rich.metadata.studyPlan.confidence.label).not.toBe('low');
  });

  it('treats a pending assignment as higher priority than a submitted one', async () => {
    const out = await runPlanningAgent(ctx({
      done: subj({
        code: 'CS201', name: 'DSA', subjectType: 'programming',
        marks: { internalTotal: 56, cat1: 32, cat2: 24 }, marksAvailable: true,
        attendancePercent: 66, attendanceAvailable: true,
        assignmentStatus: 'SUBMITTED',
      }),
      pending: subj({
        code: 'CS202', name: 'DBMS', subjectType: 'database',
        marks: { internalTotal: 78, cat1: 40, cat2: 38 }, marksAvailable: true,
        attendancePercent: 78, attendanceAvailable: true,
        assignmentStatus: 'PENDING',
      }),
    }));
    const plan = out.metadata.studyPlan;
    expect(plan.priorities[0].code).toBe('CS202');
    expect(plan.priorities[0].evidence.join(' ')).toContain('no assignment submission recorded');
  });
});