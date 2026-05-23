# app/services/assistant_service.py
import numpy as np
from datetime import datetime, timezone
from typing import Dict, Any, List
from bson import ObjectId

from app.db.mongo import queries_col
from app.services.paper_search_service import PaperSearchService


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


class AssistantService:
    """
    FREE Assistant pipeline (NO OpenAI):
      1) Vectorize text
      2) Predict subject area (top-1 + top-k)
      3) Search + return 10 papers (FREE APIs)
      4) Save query history in MongoDB
    """

    def __init__(self, model_service, vectorizer_service):
        self.model_service = model_service
        self.vectorizer_service = vectorizer_service
        self.paper_search = PaperSearchService()

        # Optional labels
        self.labels = getattr(model_service, "labels", None)

    # ---------------------------
    # Top-K prediction
    # ---------------------------
    def analyze_text(self, text: str, top_k: int = 5) -> List[Dict[str, Any]]:
        x = self.vectorizer_service.transform([text])
        preds = self.model_service.predict(x)[0]

        idx = np.argsort(preds)[-top_k:][::-1]

        results = []
        for i in idx:
            label = self._decode_label(int(i))
            results.append({"label": label, "score": float(preds[i])})
        return results

    def _decode_label(self, idx: int) -> str:
        if hasattr(self.model_service, "decode_index"):
            try:
                return self.model_service.decode_index(idx)
            except Exception:
                pass

        if isinstance(self.labels, list) and 0 <= idx < len(self.labels):
            return str(self.labels[idx])

        return f"class_{idx}"

    # ---------------------------
    # Main query pipeline (FREE)
    # ---------------------------
    async def run_query(self, user_id: str, text: str) -> Dict[str, Any]:
        # a) prediction
        top_preds = self.analyze_text(text, top_k=5)
        subject_area = top_preds[0]["label"]
        confidence = top_preds[0]["score"]

        # b) FREE paper search (10 papers)
        papers = await self.paper_search.search(
            query=f"{subject_area} {text[:250]}",
            limit=10,
        )

        # c) NO GPT answer anymore
        gpt_answer = None

        # d) save to mongo
        await queries_col.insert_one(
            {
                "user_id": ObjectId(user_id),
                "text": text[:20000],
                "subject_area": subject_area,
                "confidence": float(confidence),
                "top_predictions": top_preds,
                "papers": [p.model_dump() for p in papers],
                "gpt_answer": gpt_answer,
                "created_at": now_utc(),
            }
        )

        return {
            "subject_area": subject_area,
            "model_confidence": float(confidence),
            "top_predictions": top_preds,
            "top_papers": [p.model_dump() for p in papers],
            "gpt_answer": None,
            "meta": {
                "saved": True,
                "papers_source": ["SemanticScholar", "Crossref", "OpenAlex", "arXiv"],
            },
        }

    # ---------------------------
    # History
    # ---------------------------
    async def history(self, user_id: str, limit: int = 20) -> List[Dict[str, Any]]:
        cursor = (
            queries_col.find({"user_id": ObjectId(user_id)})
            .sort("created_at", -1)
            .limit(limit)
        )

        items = []
        async for q in cursor:
            q["id"] = str(q["_id"])
            del q["_id"]
            q["user_id"] = str(q["user_id"])
            items.append(q)

        return items
