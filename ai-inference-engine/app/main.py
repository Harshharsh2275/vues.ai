from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routes import inference

app = FastAPI(
    title="Vues AI - Inference Engine",
    description="AI inference service for Instagram analytics coaching",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(inference.router, prefix="/api/v1/inference", tags=["inference"])


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "ai-inference-engine"}
