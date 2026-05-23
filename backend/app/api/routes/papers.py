from fastapi import APIRouter, Depends, Query
from bson import ObjectId

from app.api.deps import get_current_user
from app.db.mongo import papers_col

router = APIRouter(prefix="/papers", tags=["Papers"])


@router.get("/saved")
async def saved_papers(
    limit: int = Query(default=20, ge=1, le=100),
    user=Depends(get_current_user),
):
    cursor = (
        papers_col.find({"user_id": ObjectId(str(user["_id"]))})
        .sort("created_at", -1)
        .limit(limit)
    )

    results = []
    async for p in cursor:
        p["id"] = str(p["_id"])
        del p["_id"]
        p["user_id"] = str(p["user_id"])
        results.append(p)

    return results
