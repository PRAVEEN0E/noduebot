from abc import ABC, abstractmethod
from typing import List, Tuple

class BaseIntentDetector(ABC):
    @abstractmethod
    def predict(self, query: str) -> Tuple[str, float, List[Tuple[str, float]]]:
        """
        Predicts the intent of a given query.
        
        Returns:
            Tuple containing:
            - primary_intent (str)
            - confidence (float)
            - secondary_intents (List of Tuple(intent, confidence))
        """
        pass
