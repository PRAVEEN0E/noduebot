import logging
from contextlib import asynccontextmanager

# Load .env BEFORE any app module reads environment variables
# (MODEL_TYPE / BERT_MODEL_DIR / TQDM_DISABLE). Without this, the
# service silently ran the BART fallback when started without --env-file.
from dotenv import load_dotenv  # noqa: E402

load_dotenv()

import os  # noqa: E402

os.environ.setdefault("TQDM_DISABLE", "1")

from fastapi import FastAPI  # noqa: E402
from .routers import predict  # noqa: E402
from .routers import quiz  # noqa: E402
from .routers import rag  # noqa: E402
from .routers import orchestrate  # noqa: E402
from pathlib import Path  # noqa: E402

MODEL_TYPE = os.getenv('MODEL_TYPE', 'ensemble').lower()
BERT_MODEL_DIR = Path(os.getenv('BERT_MODEL_DIR', str(Path(__file__).resolve().parent.parent / 'models' / 'bert_intent_classifier')))

logger = logging.getLogger("uvicorn.error")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Keep startup independent of optional model downloads."""
    yield


app = FastAPI(
    title="EduFusion AI — Multi-Agent Academic Intelligence",
    description="Provides intent detection, embedding, and multi-agent orchestration for student academic queries.",
    version="3.0.0",
    lifespan=lifespan,
)


@app.get("/health")
async def health_check():
    """Startup health check — reports the active model so a silent BART
    fallback (caused by a missing env file) is immediately visible."""
    return {
        "status": "ok",
        "service": "ai",
        "model_type": MODEL_TYPE,
        "bert_available": (BERT_MODEL_DIR / 'config.json').is_file(),
        "bert_model_dir": str(BERT_MODEL_DIR),
    }


app.include_router(predict.router)
app.include_router(quiz.router)
app.include_router(rag.router)
app.include_router(orchestrate.router)
