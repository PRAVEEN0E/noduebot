from sentence_transformers import SentenceTransformer
import torch
from typing import List

class Embedder:
    def __init__(self):
        self._model = None

    @property
    def model(self):
        if self._model is None:
            device = 'cuda' if torch.cuda.is_available() else 'cpu'
            self._model = SentenceTransformer("all-MiniLM-L6-v2", device=device)
            self._model.eval()
        return self._model

    def encode(self, text: str) -> List[float]:
        with torch.no_grad():
            embedding = self.model.encode(text, convert_to_numpy=True, normalize_embeddings=True)
        return embedding.tolist()

embedder = Embedder()
