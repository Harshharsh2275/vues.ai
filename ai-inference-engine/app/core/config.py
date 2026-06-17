from pydantic_settings import BaseSettings
from typing import list


class Settings(BaseSettings):
    APP_ENV: str = "development"
    SECRET_KEY: str = "change-me-in-production"
    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:8000"]

    # AI model settings
    MODEL_PROVIDER: str = "gemini"  # gemini | openai
    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""

    # Qdrant vector store
    QDRANT_URL: str = "http://localhost:6333"
    QDRANT_API_KEY: str = ""
    QDRANT_COLLECTION: str = "vues_ai_embeddings"

    class Config:
        env_file = ".env"


settings = Settings()
