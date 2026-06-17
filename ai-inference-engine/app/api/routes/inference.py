from fastapi import APIRouter, HTTPException
from app.models.schemas import InferenceRequest, InferenceResponse

router = APIRouter()


@router.post("/chat", response_model=InferenceResponse)
async def chat_inference(request: InferenceRequest):
    """Generate AI coaching response for a creator query."""
    # TODO: wire up Gemini / OpenAI client
    raise HTTPException(status_code=501, detail="Not implemented yet")


@router.post("/analyze-content")
async def analyze_content(caption: str, hashtags: list[str] | None = None):
    """Analyze Instagram content quality and suggest improvements."""
    # TODO: implement content analysis pipeline
    raise HTTPException(status_code=501, detail="Not implemented yet")


@router.post("/predict-performance")
async def predict_performance(post_data: dict):
    """Predict engagement metrics for a draft post."""
    # TODO: implement ML prediction model
    raise HTTPException(status_code=501, detail="Not implemented yet")
