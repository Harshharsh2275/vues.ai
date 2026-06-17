from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MetricsRequest(BaseModel):
    username: str
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None


class MetricsResponse(BaseModel):
    username: str
    followers: int
    avg_engagement_rate: float
    total_posts: int
    last_synced: datetime
