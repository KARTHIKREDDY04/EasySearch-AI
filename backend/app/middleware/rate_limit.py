# app/middleware/rate_limit.py
import time
from typing import Optional
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

from app.db.mongo import db


# Collection to store rate limit counters
rate_limit_col = db["rate_limits"]


async def ensure_rate_limit_indexes():
    # TTL index: auto delete old entries
    await rate_limit_col.create_index("expires_at", expireAfterSeconds=0)
    await rate_limit_col.create_index("key", unique=True)


class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    MongoDB-based rate limiter.

    Example:
        60 requests per 60 seconds per user/ip
    """

    def __init__(
        self,
        app,
        max_requests: int = 60,
        window_seconds: int = 60,
        include_paths: Optional[list[str]] = None,
        exclude_paths: Optional[list[str]] = None,
    ):
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.include_paths = include_paths or []
        self.exclude_paths = exclude_paths or []

    def _should_check(self, path: str) -> bool:
        if self.exclude_paths and any(path.startswith(p) for p in self.exclude_paths):
            return False
        if self.include_paths:
            return any(path.startswith(p) for p in self.include_paths)
        return True

    def _client_key(self, request: Request) -> str:
        """
        Priority:
          1) authenticated user id
          2) IP address
        """
        user = getattr(request.state, "user", None)
        if user and user.get("_id"):
            return f"user:{str(user['_id'])}"

        ip = request.client.host if request.client else "unknown"
        return f"ip:{ip}"

    async def dispatch(self, request: Request, call_next):
        if not self._should_check(request.url.path):
            return await call_next(request)

        key = self._client_key(request)

        now = int(time.time())
        expires_at = now + self.window_seconds

        doc = await rate_limit_col.find_one({"key": key})

        if not doc:
            await rate_limit_col.insert_one(
                {
                    "key": key,
                    "count": 1,
                    "reset_at": expires_at,
                    "expires_at": expires_at,
                }
            )
            return await call_next(request)

        # reset if window passed
        if now > doc["reset_at"]:
            await rate_limit_col.update_one(
                {"key": key},
                {"$set": {"count": 1, "reset_at": expires_at, "expires_at": expires_at}},
            )
            return await call_next(request)

        # still in same window
        if doc["count"] >= self.max_requests:
            retry_after = doc["reset_at"] - now
            return JSONResponse(
                status_code=429,
                content={
                    "detail": "Rate limit exceeded",
                    "retry_after_seconds": retry_after,
                },
                headers={"Retry-After": str(retry_after)},
            )

        await rate_limit_col.update_one({"key": key}, {"$inc": {"count": 1}})
        return await call_next(request)
