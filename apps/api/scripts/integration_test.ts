import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

const AI_URL = 'http://localhost:8000';
const API_URL = 'http://localhost:3001';
const STUDENT_ID = 'CSE2021001';

const QUERIES: { id: number; label: string; query: string; expectedAgents: string[] }[] = [
  {
    id: 1,
    label: 'EXAM_PREPARATION + MARK_ANALYSIS',
    query: 'My AI internal is 58% and exam is in 30 days. How do I prepare?',
    expectedAgents: ['learning', 'planning', 'risk'],
  },
  {
    id: 2,
    label: 'CAREER_GUIDANCE',
    query: 'I want to get placed in a product company. What should I do?',
    expectedAgents: ['career', 'roadmap'],
  },
  {
    id: 3,
    label: 'ATTENDANCE_QUERY',
    query: 'My CN attendance is 74%. Will I be detained?',
    expectedAgents: ['performance', 'risk'],
  },
  {
    id: 4,
    label: 'STUDY_PLAN',
    query: 'How should I plan my 4-hour daily study routine for 5 subjects?',
    expectedAgents: ['planning', 'learning'],
  },
  {
    id: 5,
    label: 'ROADMAP_REQUEST',
    query: 'Give me a complete CSE final year semester roadmap',
    expectedAgents: ['roadmap', 'resource'],
  },
];

async function predictIntents(query: string): Promise<{ intent: string; secondary_intents: string[]; confidence: number }> {
  const resp = await axios.post(`${AI_URL}/predict`, { query }, { timeout: 120000 });
  return resp.data;
}

async function run() {
  const results: any[] = [];

  for (const q of QUERIES) {
    const intentInfo = await predictIntents(q.query);

    const recommendResp = await axios.post(
      `${API_URL}/api/recommend`,
      { studentId: STUDENT_ID, query: q.query },
      { timeout: 120000 },
    );

    const log = await prisma.recommendationLog.findFirst({
      where: { query: q.query },
      orderBy: { createdAt: 'desc' },
    });

    const agentsUsed = log?.agentsUsed ?? [];
    const expected = [...q.expectedAgents].sort();
    const actual = [...agentsUsed].sort();
    const missing = expected.filter((a) => !actual.includes(a));
    const extra = actual.filter((a) => !expected.includes(a));

    results.push({
      queryId: q.id,
      label: q.label,
      query: q.query,
      detectedIntent: {
        primary: intentInfo.intent,
        secondary: intentInfo.secondary_intents,
        confidence: Math.round(intentInfo.confidence * 1000) / 1000,
      },
      expectedAgents: q.expectedAgents,
      agentsSelected: agentsUsed,
      agentMatch: { pass: missing.length === 0, missing, extra },
      confidenceScore: log?.confidenceScore ?? null,
      recommendationSummary: recommendResp.data?.summary ?? recommendResp.data,
      recommendationLogCreated: Boolean(log),
    });
    console.log(
      `Q${q.id} [${q.label}] intent=${intentInfo.intent} agents=${agentsUsed.join(',')} match=${missing.length === 0 ? 'PASS' : 'FAIL(-' + missing.join(',') + ')'} log=${Boolean(log)}`,
    );
  }

  const allMatch = results.every((r) => r.agentMatch.pass && r.recommendationLogCreated);
  const output = {
    studentId: STUDENT_ID,
    date: new Date().toISOString(),
    pass: allMatch,
    results,
  };

  const outPath = path.resolve(__dirname, '../../ai/data/integration_test_results.json');
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf-8');
  console.log(`\nAll agent matches + log rows: ${allMatch ? 'PASS' : 'FAIL'}`);
  console.log('Saved to', outPath);
}

run().finally(() => prisma.$disconnect());