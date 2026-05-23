import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logger import setup_logging   # ✅ FIX: correct function name

from app.db.indexes import ensure_indexes

from app.api.routes.auth import router as auth_router
from app.api.routes.assistant import router as assistant_router
from app.api.routes.papers import router as papers_router   # ✅ include papers api

from app.services.vectorizer_service import VectorizerService
from app.services.model_service import ModelService
from app.services.assistant_service import AssistantService


# ✅ 1) setup logging first
setup_logging(level="INFO")
logger = logging.getLogger(__name__)

app = FastAPI(title=settings.APP_NAME)

# ✅ 2) middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  
],

    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ 3) routers
app.include_router(auth_router)
app.include_router(assistant_router)
app.include_router(papers_router)   # ✅ FIX: now papers api works

# ✅ 4) services
ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")

vectorizer_service = VectorizerService(ARTIFACTS_DIR)
model_service = ModelService(ARTIFACTS_DIR)
assistant_service = AssistantService(model_service, vectorizer_service)


@app.on_event("startup")
async def on_startup():
    logger.info("Starting application...")

    await ensure_indexes()
    vectorizer_service.load()
    model_service.load()

    logger.info("Startup completed ✅")


@app.get("/")
def root():
    return {"status": "ok", "app": settings.APP_NAME}
