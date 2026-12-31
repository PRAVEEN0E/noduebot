import { AgentOutput, Evidence } from '../types/agent';

export interface FusedResponse {
  recommendations: { recommendation: string; evidence: Evidence[]; sourceAgents: string[] }[];
  conflicts: string[];
  metadata: Record<string, any>;
}

export function fuse(outputs: AgentOutput[]): FusedResponse {
  const recommendations: FusedResponse['recommendations'] = [];
  const conflicts: string[] = [];
  const metadata: Record<string, any> = {};

  for (const out of outputs) {
    // Collect metadata (study plan, performance data, etc.)
    if (out.metadata && Object.keys(out.metadata).length > 0) {
      for (const [key, value] of Object.entries(out.metadata)) {
        if (!metadata[key]) {
          metadata[key] = value;
        }
      }
    }

    // Deduplication check
    const existing = recommendations.find(r => r.recommendation === out.recommendation);
    if (existing) {
      existing.sourceAgents.push(out.agentId);
      existing.evidence.push(...out.evidence);
    } else {
      recommendations.push({
        recommendation: out.recommendation,
        evidence: [...out.evidence],
        sourceAgents: [out.agentId]
      });
    }
  }

  // Preserve disagreements in numeric evidence instead of treating team size as conflict.
  const seen = new Map<string, string>();
  for (const out of outputs) {
    for (const [subject, pct] of Object.entries(out.metadata?.subject_percentages ?? out.metadata?.all_subject_percentages ?? {})) {
      const value = JSON.stringify(pct);
      if (seen.has(subject) && seen.get(subject) !== value) conflicts.push(`Conflicting marks evidence for ${subject}`);
      seen.set(subject, value);
    }
  }

  return { recommendations, conflicts, metadata };
}
