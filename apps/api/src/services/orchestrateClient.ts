import axios from 'axios';

const AI_SERVICE_URL = process.env.PYTHON_AI_URL || 'http://localhost:8000';

export interface SecondaryIntent {
  intent: string;
  confidence: number;
}

export interface OrchestratePayload {
  query: string;
  context?: {
    student_id?: string;
    marks?: object[];
    attendance?: object[];
    assignments?: object[];
  };
}

export interface OrchestrateResult {
  query: string;
  intent: string;
  confidence: number;
  confidence_level: string;
  confidence_factors: string[];
  selected_agents: string[];
  skipped_agents: string[];
  selection_scores: Record<string, number>;
  insights: string[];
  recommendations: object[];
  risk: object;
  priority_subjects: string[];
  roadmap: object;
  evidence: object[];
  evidence_trace: object[];
  summary: string;
  failed_agents: Record<string, string>;
  processing: {
    agent_count: number;
    successful_agents: number;
    total_latency_ms: number;
    intent: string;
    intent_confidence: number;
  };
}

export async function orchestrateQuery(payload: OrchestratePayload): Promise<OrchestrateResult> {
  const response = await axios.post<OrchestrateResult>(
    `${AI_SERVICE_URL}/orchestrate`,
    payload,
    { timeout: 120_000 } // BART inference can be slow on CPU
  );
  return response.data;
}
