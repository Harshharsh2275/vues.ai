from pydantic import BaseModel
from typing import Optional


class InferenceRequest(BaseModel):
    user_id: str
    message: str
    context_window: Optional[list[dict]] = None  # prior conversation turns


class InferenceResponse(BaseModel):
    reply: str
    model_used: str
    tokens_used: Optional[int] = None
