# app/services/auth_service.py
from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

from bson import ObjectId

from app.core.config import settings
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_token,
    now_utc,
)
from app.db.mongo import users_col, refresh_tokens_col, password_resets_col


class AuthService:
    """
    Auth service for:
      - register/login
      - refresh access token
      - logout / logout-all
      - forgot/reset password
    Uses MongoDB collections:
      users_col
      refresh_tokens_col
      password_resets_col
    """

    # ---------------------------
    # Helpers
    # ---------------------------
    @staticmethod
    def _refresh_token_hash(raw: str) -> str:
        # store hash only (never store raw refresh token)
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    @staticmethod
    def _gen_refresh_token() -> str:
        return secrets.token_urlsafe(48)

    @staticmethod
    def _gen_reset_token() -> str:
        return secrets.token_urlsafe(32)

    # ---------------------------
    # Register
    # ---------------------------
    async def register(self, name: str, email: str, password: str) -> Dict[str, Any]:
        email = (email or "").strip().lower()
        if not email or "@" not in email:
            raise ValueError("Invalid email")
        if not password or len(password) < 6:
            raise ValueError("Password must be at least 6 characters")

        existing = await users_col.find_one({"email": email})
        if existing:
            raise ValueError("Email already registered")

        user_doc = {
            "name": (name or "").strip(),
            "email": email,
            "password_hash": hash_password(password),
            "created_at": now_utc(),
            "updated_at": now_utc(),
            "is_active": True,
        }

        res = await users_col.insert_one(user_doc)
        user_id = res.inserted_id

        access_token = create_access_token({"sub": str(user_id)})
        refresh_token = await self._issue_refresh_token(user_id)

        return {
            "user_id": str(user_id),
            "access_token": access_token,
            "refresh_token": refresh_token,
        }

    # ---------------------------
    # Login
    # ---------------------------
    async def login(self, email: str, password: str) -> Dict[str, Any]:
        email = (email or "").strip().lower()
        user = await users_col.find_one({"email": email})

        if not user:
            raise ValueError("Invalid email or password")

        if not user.get("is_active", True):
            raise ValueError("Account disabled")

        if not verify_password(password, user.get("password_hash", "")):
            raise ValueError("Invalid email or password")

        user_id = user["_id"]

        access_token = create_access_token({"sub": str(user_id)})
        refresh_token = await self._issue_refresh_token(user_id)

        return {
            "user_id": str(user_id),
            "access_token": access_token,
            "refresh_token": refresh_token,
        }

    # ---------------------------
    # Refresh Token Flow
    # ---------------------------
    async def refresh_access_token(self, refresh_token: str) -> Dict[str, Any]:
        """
        Validate refresh token in DB and create new access token.
        """
        refresh_token = (refresh_token or "").strip()
        if not refresh_token:
            raise ValueError("Missing refresh token")

        token_hash = self._refresh_token_hash(refresh_token)

        token_doc = await refresh_tokens_col.find_one({"token_hash": token_hash})
        if not token_doc:
            raise ValueError("Invalid refresh token")

        # expiry
        expires_at: datetime = token_doc["expires_at"]
        if expires_at <= now_utc():
            # delete expired token
            await refresh_tokens_col.delete_one({"_id": token_doc["_id"]})
            raise ValueError("Refresh token expired")

        user_id = token_doc["user_id"]
        access_token = create_access_token({"sub": str(user_id)})

        return {
            "access_token": access_token,
            "user_id": str(user_id),
        }

    async def logout(self, refresh_token: str) -> Dict[str, Any]:
        """
        Revoke one refresh token session.
        """
        refresh_token = (refresh_token or "").strip()
        if not refresh_token:
            return {"revoked": False}

        token_hash = self._refresh_token_hash(refresh_token)
        res = await refresh_tokens_col.delete_one({"token_hash": token_hash})

        return {"revoked": res.deleted_count == 1}

    async def logout_all(self, user_id: str) -> Dict[str, Any]:
        """
        Revoke all refresh tokens for this user.
        """
        if not ObjectId.is_valid(user_id):
            raise ValueError("Invalid user id")

        uid = ObjectId(user_id)
        res = await refresh_tokens_col.delete_many({"user_id": uid})
        return {"revoked_all": True, "count": res.deleted_count}

    # ---------------------------
    # Forgot Password
    # ---------------------------
    async def create_password_reset(self, email: str) -> Dict[str, Any]:
        """
        Creates password reset token in DB (TTL index should delete later).
        You will later connect it to email sending.
        """
        email = (email or "").strip().lower()
        user = await users_col.find_one({"email": email})
        if not user:
            # don't leak existence
            return {"ok": True}

        uid = user["_id"]

        raw_token = self._gen_reset_token()
        token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()

        expires_at = now_utc() + timedelta(minutes=30)

        await password_resets_col.insert_one(
            {
                "user_id": uid,
                "token_hash": token_hash,
                "expires_at": expires_at,
                "created_at": now_utc(),
            }
        )

        # In production: email raw_token to user
        return {"ok": True, "reset_token": raw_token}

    async def reset_password(self, token: str, new_password: str) -> Dict[str, Any]:
        token = (token or "").strip()
        if not token:
            raise ValueError("Missing token")
        if not new_password or len(new_password) < 6:
            raise ValueError("Password must be at least 6 characters")

        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()

        doc = await password_resets_col.find_one({"token_hash": token_hash})
        if not doc:
            raise ValueError("Invalid or expired token")

        expires_at: datetime = doc["expires_at"]
        if expires_at <= now_utc():
            await password_resets_col.delete_one({"_id": doc["_id"]})
            raise ValueError("Token expired")

        uid = doc["user_id"]

        await users_col.update_one(
            {"_id": uid},
            {
                "$set": {
                    "password_hash": hash_password(new_password),
                    "updated_at": now_utc(),
                }
            },
        )

        # delete this reset token
        await password_resets_col.delete_one({"_id": doc["_id"]})

        # revoke all refresh tokens after password reset
        await refresh_tokens_col.delete_many({"user_id": uid})

        return {"ok": True}

    # ---------------------------
    # Internal: Issue refresh token
    # ---------------------------
    async def _issue_refresh_token(self, user_id: ObjectId) -> str:
        raw = self._gen_refresh_token()
        token_hash = self._refresh_token_hash(raw)

        expires_at = now_utc() + timedelta(days=int(settings.REFRESH_TOKEN_EXPIRE_DAYS))

        await refresh_tokens_col.insert_one(
            {
                "user_id": user_id,
                "token_hash": token_hash,
                "expires_at": expires_at,
                "created_at": now_utc(),
            }
        )

        return raw
