from fastapi import APIRouter, HTTPException
from ..schemas.intent import PredictRequest, PredictResponse

router = APIRouter()

@router.post("/predict", response_model=PredictResponse)
def predict_intent(request: PredictRequest):
    """Run blocking inference in FastAPI's thread pool."""
    from ..models.intent_classifier import intent_classifier
    from ..models.embedder import embedder
    try:
        # Classify intent
        intent, confidence, secondary = intent_classifier.classify(request.query)
        
        # Generate embeddings
        embeddings = embedder.encode(request.query)
        
        return PredictResponse(
            intent=intent,
            confidence=confidence,
            secondary_intents=secondary,
            embeddings=embeddings,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
