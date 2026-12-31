import asyncio
import time
from typing import Any, Dict, List

from ..base.agent_result import AgentResult
from ..base.agent_types import AgentStatus
from ..coordinator.execution_plan import AGENT_DEPENDENCIES
from ..learning.learning_agent import LearningAgent
from ..performance.performance_agent import PerformanceAgent
from ..risk.risk_agent import RiskAgent
from ..roadmap.roadmap_agent import RoadmapAgent
from ..recommendation.recommendation_agent import RecommendationAgent


AGENT_REGISTRY = {
    "learning":       LearningAgent(),
    "performance":    PerformanceAgent(),
    "risk":           RiskAgent(),
    "roadmap":        RoadmapAgent(),
    "recommendation": RecommendationAgent(),
}


class AgentCoordinator:
    """
    Executes selected agents respecting their dependency graph.
    Independent agents run in parallel via asyncio.gather().
    Dependent agents run after their dependencies complete.
    """

    async def execute(
        self, selected_agents: List[str], context: Dict[str, Any]
    ) -> Dict[str, AgentResult]:
        """
        Run all selected agents, respecting the dependency DAG.

        Returns:
            Dict mapping agent_name -> AgentResult
        """
        results: Dict[str, AgentResult] = {}
        remaining = list(dict.fromkeys(selected_agents))
        # Include transitive dependencies so downstream agents receive real results.
        for name in remaining:
            for dependency in AGENT_DEPENDENCIES.get(name, []):
                if dependency not in remaining:
                    remaining.append(dependency)

        # Topological-style execution in waves
        max_rounds = len(remaining) + 1
        for _ in range(max_rounds):
            if not remaining:
                break

            # Find agents whose dependencies are all satisfied
            ready = [
                name for name in remaining
                if all(dep in results for dep in AGENT_DEPENDENCIES.get(name, []))
            ]

            if not ready:
                # Circular dependency or unfulfilled deps — run remaining anyway
                ready = list(remaining)

            # Execute ready agents in parallel
            wave_results = await asyncio.gather(
                *[self._run_agent(name, context, results) for name in ready],
                return_exceptions=False,
            )

            for name, result in zip(ready, wave_results):
                results[name] = result
                remaining.remove(name)

        return results

    async def _run_agent(
        self, name: str, context: Dict[str, Any], prior_results: Dict[str, AgentResult]
    ) -> AgentResult:
        """Runs a single agent, injecting dependency results into context."""
        agent = AGENT_REGISTRY.get(name)
        if agent is None:
            return AgentResult(
                agent=name,
                status=AgentStatus.FAILED,
                reason=f"Agent '{name}' not found in registry",
            )

        # Inject dependency outputs into context for downstream agents
        enriched_context = dict(context)
        for dep in AGENT_DEPENDENCIES.get(name, []):
            if dep in prior_results:
                enriched_context[f"_{dep}_result"] = prior_results[dep].result

        start = time.time()
        try:
            result = await agent.execute(enriched_context)
            result.latency_ms = round((time.time() - start) * 1000, 2)
        except Exception as exc:
            result = AgentResult(
                agent=name,
                status=AgentStatus.FAILED,
                reason="Agent execution raised an exception",
                error=str(exc),
                latency_ms=round((time.time() - start) * 1000, 2),
            )
        return result
