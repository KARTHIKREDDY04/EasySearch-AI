from datetime import datetime, timezone
from typing import List, Optional, Dict, Any

from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def oid(x: str) -> ObjectId:
    return ObjectId(x)


class SessionService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.sessions = db["assistant_sessions"]
        self.messages = db["assistant_messages"]

    async def create_session(self, user_id: str, title: str) -> str:
        now = now_utc()
        doc = {
            "user_id": user_id,
            "title": title,
            "created_at": now,
            "updated_at": now,
        }
        res = await self.sessions.insert_one(doc)
        return str(res.inserted_id)

    async def list_sessions(self, user_id: str) -> List[dict]:
        cursor = self.sessions.find({"user_id": user_id}).sort("updated_at", -1)
        return await cursor.to_list(length=200)

    async def get_session(self, user_id: str, session_id: str) -> Optional[dict]:
        return await self.sessions.find_one({"_id": oid(session_id), "user_id": user_id})

    async def delete_session(self, user_id: str, session_id: str) -> bool:
        sess = await self.get_session(user_id, session_id)
        if not sess:
            return False

        await self.messages.delete_many({"session_id": session_id, "user_id": user_id})
        res = await self.sessions.delete_one({"_id": oid(session_id), "user_id": user_id})
        return res.deleted_count == 1

    async def add_message(
        self,
        user_id: str,
        session_id: str,
        role: str,
        content: str,
        meta: Optional[Dict[str, Any]] = None,
    ) -> str:
        now = now_utc()

        doc = {
            "user_id": user_id,
            "session_id": session_id,
            "role": role,
            "content": content,
            "meta": meta or {},
            "created_at": now,
        }
        res = await self.messages.insert_one(doc)

        # update session updated_at
        await self.sessions.update_one(
            {"_id": oid(session_id), "user_id": user_id},
            {"$set": {"updated_at": now}},
        )
        return str(res.inserted_id)

    async def get_messages(self, user_id: str, session_id: str) -> List[dict]:
        cursor = self.messages.find(
            {"user_id": user_id, "session_id": session_id}
        ).sort("created_at", 1)
        return await cursor.to_list(length=2000)
