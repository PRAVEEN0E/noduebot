import Groq from 'groq-sdk';

const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null;

export interface GroqExplanationInput {
  query: string;
  intent: string;
  insights: string[];
  recommendations: object[];
  risk: object;
  priority_subjects: string[];
  evidence: object[];
}

/**
 * Sends structured evidence to Groq to generate a natural language explanation.
 * The LLM is strictly prompted NOT to invent academic data.
 */
export async function generateExplanation(input: GroqExplanationInput): Promise<string> {
  if (!groq || !process.env.GROQ_API_KEY) {
    return input.insights.join(' ') || 'Analysis complete.';
  }

  const prompt = `You are an academic advisor AI. Based ONLY on the evidence below, write a clear, empathetic, and concise explanation for the student. Do NOT invent marks, attendance, or any data not provided.

Student query: "${input.query}"
Detected intent: ${input.intent}

Academic insights found:
${input.insights.map((i, idx) => `${idx + 1}. ${i}`).join('\n')}

Priority subjects needing attention: ${input.priority_subjects.join(', ') || 'None identified'}

Top recommendations:
${(input.recommendations as any[]).slice(0, 3).map((r: any, i) => `${i + 1}. ${r.action} — ${r.reason}`).join('\n') || 'No specific recommendations.'}

Risk level: ${(input.risk as any)?.risk_level || 'unknown'}

Write a 2–4 sentence natural language explanation that directly addresses the student's question using only the above evidence.`;

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 300,
      temperature: 0.4,
    });
    return response.choices[0]?.message?.content?.trim() || 'Analysis complete.';
  } catch (err) {
    console.error('Groq error:', err);
    return input.insights.join('. ') || 'Analysis complete.';
  }
}
