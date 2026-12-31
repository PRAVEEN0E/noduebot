import { AgentOutput } from '../types/agent';
import { StudentContext } from '../types/student';
import { runLearningAgent } from '../agents/learningAgent';
import { runPerformanceAgent } from '../agents/performanceAgent';
import { runPlanningAgent } from '../agents/planningAgent';
import { runRiskAgent } from '../agents/riskAgent';
import { runResourceAgent } from '../agents/resourceAgent';
import { runCareerAgent } from '../agents/careerAgent';
import { runRoadmapAgent } from '../agents/roadmapAgent';

type AgentFunction = (context: StudentContext) => Promise<AgentOutput>;

const agentMap: Record<string, AgentFunction> = {
  learning: runLearningAgent,
  performance: runPerformanceAgent,
  planning: runPlanningAgent,
  risk: runRiskAgent,
  resource: runResourceAgent,
  career: runCareerAgent,
  roadmap: runRoadmapAgent,
};

export async function runOrchestrator(selectedAgents: string[], context: StudentContext): Promise<AgentOutput[]> {
  const promises = selectedAgents.map(async (agentId) => {
    try {
      const agentFunc = agentMap[agentId];
      if (agentFunc) {
        return await agentFunc(context);
      }
      return null;
    } catch (e) {
      console.error(`Agent ${agentId} failed:`, e);
      return null;
    }
  });

  const results = await Promise.all(promises);
  return results.filter((res): res is AgentOutput => res !== null);
}
