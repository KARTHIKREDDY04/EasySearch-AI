from app.db.mongo import users_col, refresh_tokens_col, password_resets_col, queries_col

from app.db.mongo import papers_col
async def ensure_indexes() -> None:
    # users
    await users_col.create_index("email", unique=True)

    # refresh tokens
    await refresh_tokens_col.create_index("user_id")
    await refresh_tokens_col.create_index("token_hash", unique=True)
    await refresh_tokens_col.create_index("expires_at", expireAfterSeconds=0)  # TTL

    # password resets
    await password_resets_col.create_index("user_id")
    await password_resets_col.create_index("expires_at", expireAfterSeconds=0)  # TTL

    # queries history
    await queries_col.create_index([("user_id", 1), ("created_at", -1)])
        # queries history
    await queries_col.create_index([("user_id", 1), ("created_at", -1)])

    # ✅ saved papers
    await papers_col.create_index("user_id")
    await papers_col.create_index("created_at")
    await papers_col.create_index([("user_id", 1), ("title", 1)], unique=True)
