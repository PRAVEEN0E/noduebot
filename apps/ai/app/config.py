import os
import json
from dotenv import load_dotenv

# Load .env at startup so MODEL_TYPE / BERT_MODEL_DIR / TQDM_DISABLE are
# always applied — the service must never silently fall back to BART
# merely because the environment file was not passed on the CLI.
load_dotenv()

# tqdm writes progress bars to stderr; under uvicorn/systemd redirects this
# raised OSErrors. Disable it by default (overridable via the environment).
os.environ.setdefault("TQDM_DISABLE", "1")

from pydantic_settings import BaseSettings  # noqa: E402
from typing import List  # noqa: E402

class Settings(BaseSettings):
    APP_NAME: str = "EduFusion AI Service"
    INTENT_MODEL_NAME: str = "facebook/bart-large-mnli"
    EMBEDDING_MODEL_NAME: str = "sentence-transformers/all-MiniLM-L6-v2"
    CONFIDENCE_THRESHOLD: float = 0.5
    MAX_SECONDARY_INTENTS: int = 3
    INTENTS_CONFIG_PATH: str = os.path.join(os.path.dirname(__file__), "..", "config", "intents.json")

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()

def load_intents() -> List[str]:
    with open(settings.INTENTS_CONFIG_PATH, "r") as f:
        return json.load(f)

# Load taxonomy once during startup
INTENT_TAXONOMY = load_intents()
