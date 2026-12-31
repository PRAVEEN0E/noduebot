from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional
from ..base.agent_result import AgentResult


class BaseAgent(ABC):
    """Abstract base class for all EduFusion AI agents."""

    name: str = "base_agent"
    supported_intents: List[str] = []
    required_context: List[str] = []
    priority: int = 5  # 1 = highest priority

    @abstractmethod
    async def execute(self, context: Dict[str, Any]) -> AgentResult:
        """
        Execute the agent with given student context.

        Args:
            context: Dictionary containing student academic data relevant to this agent.

        Returns:
            AgentResult with findings, confidence, and evidence.
        """
        pass

    def validate_input(self, context: Dict[str, Any]) -> tuple[bool, str]:
        """
        Check that required context keys are present.

        Returns:
            (is_valid, reason) tuple.
        """
        for key in self.required_context:
            if key not in context or context[key] is None:
                return False, f"Missing required context: {key}"
        return True, ""

    def explain(self, result: AgentResult) -> str:
        """
        Returns a human-readable explanation of this agent's result.
        """
        if result.status == "insufficient_data":
            return f"{self.name}: Insufficient data to generate findings."
        return f"{self.name}: {result.reason}"

    def relevance_score(self, intent: str, secondary_intents: List[str]) -> float:
        """
        Calculates how relevant this agent is to the detected intent.

        Returns:
            Score between 0.0 and 1.0.
        """
        if intent in self.supported_intents:
            return 1.0
        for si in secondary_intents:
            if si in self.supported_intents:
                return 0.6
        return 0.0
