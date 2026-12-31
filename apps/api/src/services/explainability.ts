import { FusedResponse } from './fusionEngine';

export interface FinalRecommendation {
  subject: string;
  action: string;
  confidence: number;
  why: string[];
  target: string;
  studyPlan?: any;
  actionRequest?: { type: string; action: string; subjects: string[]; query: string };
}

export function explain(fusedResponse: FusedResponse, evidenceChains: any[], confidence: number): FinalRecommendation {
  const whyReasons = fusedResponse.recommendations.map(r => r.recommendation);

  // Extract study plan from metadata if present
  const studyPlan = fusedResponse.metadata?.studyPlan || null;
  const actionRequest = fusedResponse.metadata?.actionRequest || null;

  return {
    subject: "Academic Performance",
    action: whyReasons[0] || "Review academic progress",
    confidence: Math.round(confidence * 100) / 100,
    why: whyReasons,
    target: "Improve overall standing",
    studyPlan,
    actionRequest,
  };
}
