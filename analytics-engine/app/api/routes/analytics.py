from fastapi import APIRouter, HTTPException
from app.models.schemas import MetricsRequest, MetricsResponse

router = APIRouter()


@router.get("/profile/{username}")
async def get_profile_analytics(username: str):
    """Fetch and return aggregated analytics for an Instagram profile."""
    # TODO: integrate Apify scraper + PostgreSQL query
    raise HTTPException(status_code=501, detail="Not implemented yet")


@router.get("/posts/{username}")
async def get_post_analytics(username: str, limit: int = 20):
    """Return per-post engagement metrics for a creator."""
    # TODO: implement post metrics aggregation
    raise HTTPException(status_code=501, detail="Not implemented yet")


@router.get("/competitors")
async def get_competitor_analytics(usernames: list[str]):
    """Return side-by-side metrics for a list of competitor accounts."""
    # TODO: implement competitor benchmarking
    raise HTTPException(status_code=501, detail="Not implemented yet")


@router.post("/sync/{username}")
async def trigger_sync(username: str):
    """Enqueue a background job to scrape and refresh an account's data."""
    # TODO: push job to BullMQ / Celery queue
    raise HTTPException(status_code=501, detail="Not implemented yet")
