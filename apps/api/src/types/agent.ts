export interface Evidence {
  source: string;
  value: any;
  context?: string;
}

export interface AgentOutput {
  agentId: string;
  recommendation: string;
  evidence: Evidence[];
  reasoning: string;
  confidence: number;
  metadata: Record<string, any>;
}
