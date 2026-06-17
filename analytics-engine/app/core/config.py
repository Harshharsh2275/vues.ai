from pydantic_settings import BaseSettings
from typing import list


class Settings(BaseSettings):
    APP_ENV: str = "development"
    SECRET_KEY: str = "change-me-in-production"
    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:8001"]

    # Database
    DATABASE_URL: str = "postgresql://user:password@localhost:5432/vues_analytics"

    # Instagram scraping
    APIFY_API_KEY: str = ""

    # Cache
    REDIS_URL: str = "redis://localhost:6379"

    class Config:
        env_file = ".env"


settings = Settings()
