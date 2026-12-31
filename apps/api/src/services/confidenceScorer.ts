import { FusedResponse } from './fusionEngine';
import { StudentContext } from '../types/student';

export function score(fusedResponse: FusedResponse, studentContext: StudentContext, intents: string[], agentConfidenceOverride?: number, intentConfidence = 0): number {
  if (fusedResponse.recommendations.length === 0) return 0;
  // Heuristic evidence score, not a calibrated probability. No evidence
  // earns no evidence credit; absent contradiction is only neutral support.
  const w1 = 0.25;
  const w2 = 0.30;
  const w3 = 0.30;
  const w4 = 0.15;

  // Agent-level confidence — the planning agent now reports evidence-driven
  // confidence (marks/attendance/assignment/trend completeness) instead of
  // the old constant 0.85, so the fused score moves with data quality.
  const agentConfidence = agentConfidenceOverride ?? 0;
  const evidenceStrength = fusedResponse.recommendations.reduce((acc, r) => acc + Math.min(1, r.evidence.length / 3), 0) / fusedResponse.recommendations.length;
  const intentMatch = Math.max(0, Math.min(1, intentConfidence));
  const interAgentAgreement = fusedResponse.conflicts.length === 0 ? 0.5 : 0;

  let finalScore = (w1 * agentConfidence) + (w2 * evidenceStrength) + (w3 * intentMatch) + (w4 * interAgentAgreement);
  
  // Ensure within [0, 1]
  return Math.max(0, Math.min(1, finalScore));
}
