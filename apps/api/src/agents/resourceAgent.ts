import { AgentOutput } from '../types/agent';
import { StudentContext } from '../types/student';
import { noDueNestDb } from '../db/noduenest';

export async function runResourceAgent(context: StudentContext): Promise<AgentOutput> {
  const weak = Object.entries(context.internalMarks).filter(([, mark]) => typeof mark === 'number' && mark < 60).map(([name]) => name);
  const materials = await noDueNestDb.material.findMany({
    where: { Subject: { StudentSubject: { some: { studentId: context.studentId } }, ...(weak.length ? { name: { in: weak } } : {}) } },
    include: { Subject: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 10,
  });
  const resources = materials.filter(m => /^https?:\/\//i.test(m.fileUrl)).map(m => ({ subject: m.Subject.name, title: m.title, url: m.fileUrl }));
  return {
    agentId: 'resource',
    recommendation: resources.length ? resources.map(r => `${r.subject}: [${r.title.replace(/[\[\]]/g, '')}](${encodeURI(r.url).replace(/[()]/g, c => c === '(' ? '%28' : '%29')})`).join('\n')
      : 'No course resources have been uploaded for these subjects. Ask your instructor to add materials.',
    evidence: resources.map(r => ({ source: 'CourseMaterial', value: r.title, context: r.subject })),
    reasoning: 'Instructor uploads for enrolled subjects, prioritizing weak subjects.',
    confidence: resources.length ? 0.8 : 0,
    metadata: { resources }
  };
}
