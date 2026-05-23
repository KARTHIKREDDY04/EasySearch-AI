from datetime import timedelta
import secrets
import hashlib

from fastapi import APIRouter, HTTPException, Body, Depends

from app.core.config import settings
from app.core.security import (
    now_utc,
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    hash_token,
)
from app.db.mongo import users_col, refresh_tokens_col, password_resets_col
from app.schemas.auth import RegisterRequest, LoginRequest, TokenResponse
from app.schemas.password_reset import ForgotPasswordRequest, ResetPasswordRequest
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Auth"])


# -----------------------------
# Helpers
# -----------------------------
def _hash_reset_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


# -----------------------------
# Register
# -----------------------------
@router.post("/register")
async def register(payload: RegisterRequest):
    existing = await users_col.find_one({"email": payload.email})
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")

    doc = {
        "name": payload.name,
        "email": payload.email,
        "password_hash": hash_password(payload.password),
        "role": "user",
        "is_verified": False,
        "created_at": now_utc(),
        "updated_at": now_utc(),
        "last_login_at": None,
    }
    res = await users_col.insert_one(doc)
    return {"message": "Registered successfully", "user_id": str(res.inserted_id)}


# -----------------------------
# Login
# -----------------------------
@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest):
    user = await users_col.find_one({"email": payload.email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    await users_col.update_one(
        {"_id": user["_id"]},
        {"$set": {"last_login_at": now_utc(), "updated_at": now_utc()}},
    )

    access_token = create_access_token(
        {"sub": str(user["_id"]), "email": user["email"], "role": user["role"]}
    )
    refresh_token = create_refresh_token()

    await refresh_tokens_col.insert_one(
        {
            "user_id": user["_id"],
            "token_hash": hash_token(refresh_token),
            "created_at": now_utc(),
            "expires_at": now_utc() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
            "revoked": False,
            "revoked_at": None,
        }
    )

    return TokenResponse(access_token=access_token, refresh_token=refresh_token)


# -----------------------------
# Refresh
# -----------------------------
@router.post("/refresh", response_model=TokenResponse)
async def refresh(refresh_token: str = Body(..., embed=True)):
    session = await refresh_tokens_col.find_one(
        {"token_hash": hash_token(refresh_token), "revoked": False}
    )
    if not session:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user = await users_col.find_one({"_id": session["user_id"]})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    new_access = create_access_token(
        {"sub": str(user["_id"]), "email": user["email"], "role": user["role"]}
    )

    # rotate refresh
    new_refresh = create_refresh_token()
    await refresh_tokens_col.update_one(
        {"_id": session["_id"]},
        {
            "$set": {
                "token_hash": hash_token(new_refresh),
                "created_at": now_utc(),
                "expires_at": now_utc() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
            }
        },
    )

    return TokenResponse(access_token=new_access, refresh_token=new_refresh)


# -----------------------------
# Logout
# -----------------------------
@router.post("/logout")
async def logout(refresh_token: str = Body(..., embed=True)):
    res = await refresh_tokens_col.update_one(
        {"token_hash": hash_token(refresh_token), "revoked": False},
        {"$set": {"revoked": True, "revoked_at": now_utc()}},
    )
    if res.modified_count == 0:
        raise HTTPException(status_code=400, detail="Token already revoked or invalid")
    return {"message": "Logged out"}


# -----------------------------
# Protected proof route
# -----------------------------
@router.get("/me")
async def me(user=Depends(get_current_user)):
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "created_at": user.get("created_at"),
    }


# =========================================================
# ✅ PART 2: Forgot Password + Reset Password
# =========================================================

@router.post("/forgot-password")
async def forgot_password(payload: ForgotPasswordRequest):
    """
    DEV MODE:
      - generates token and returns it in response.
    PRODUCTION:
      - send token to email + return generic message.
    """
    user = await users_col.find_one({"email": payload.email})

    # Always return generic message for security
    if not user:
        return {"message": "If the email exists, a reset link has been sent."}

    reset_token = secrets.token_urlsafe(48)
    reset_hash = _hash_reset_token(reset_token)

    await password_resets_col.insert_one(
        {
            "user_id": user["_id"],
            "reset_token_hash": reset_hash,
            "created_at": now_utc(),
            "expires_at": now_utc() + timedelta(minutes=15),
            "used": False,
            "used_at": None,
        }
    )

    # DEV response includes token
    return {
        "message": "Reset token generated (DEV MODE).",
        "reset_token": reset_token,
        "expires_in_minutes": 15,
    }


@router.post("/reset-password")
async def reset_password(payload: ResetPasswordRequest):
    reset_hash = _hash_reset_token(payload.reset_token)

    reset_doc = await password_resets_col.find_one(
        {"reset_token_hash": reset_hash, "used": False}
    )
    if not reset_doc:
        raise HTTPException(status_code=400, detail="Invalid or already used reset token")

    if reset_doc["expires_at"] < now_utc():
        raise HTTPException(status_code=400, detail="Reset token expired. Generate again.")

    # update password
    await users_col.update_one(
        {"_id": reset_doc["user_id"]},
        {"$set": {"password_hash": hash_password(payload.new_password), "updated_at": now_utc()}},
    )

    # mark token used
    await password_resets_col.update_one(
        {"_id": reset_doc["_id"]},
        {"$set": {"used": True, "used_at": now_utc()}},
    )

    return {"message": "Password reset successful"}
