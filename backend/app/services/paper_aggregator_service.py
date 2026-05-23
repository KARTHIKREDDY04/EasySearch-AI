# app/services/paper_aggregator_service.py
from typing import List, Dict, Any
import httpx

from app.schemas.assistant import PaperItem
from app.utils.links import google_scholar_search_url


class PaperAggregatorService:
    async def search_all(self, query: str, limit: int = 10) -> List[PaperItem]:
        query = (query or "").strip()
        if len(query) < 3:
            return []

        results: List[PaperItem] = []

        # 1) Semantic Scholar
        results.extend(await self._search_semantic_scholar(query, limit=limit))

        # 2) OpenAlex
        results.extend(await self._search_openalex(query, limit=limit))

        # 3) Crossref
        results.extend(await self._search_crossref(query, limit=limit))

        # 4) arXiv
        results.extend(await self._search_arxiv(query, limit=limit))

        # Remove duplicates by normalized title
        seen = set()
        unique: List[PaperItem] = []
        for p in results:
            key = (p.title or "").strip().lower()
            if not key or key in seen:
                continue
            seen.add(key)

            # If url missing -> Scholar search link fallback
            if not p.url:
                p.url = google_scholar_search_url(p.title)

            unique.append(p)
            if len(unique) >= limit:
                break

        return unique

    async def _search_semantic_scholar(self, query: str, limit: int = 10) -> List[PaperItem]:
        base = "https://api.semanticscholar.org/graph/v1/paper/search"
        params = {"query": query, "limit": limit, "fields": "title,url,authors,year,venue,abstract"}
        async with httpx.AsyncClient(timeout=25) as client:
            r = await client.get(base, params=params)
            r.raise_for_status()
            data = r.json()

        out = []
        for p in data.get("data", []):
            authors = [a.get("name") for a in (p.get("authors") or []) if a.get("name")]
            out.append(
                PaperItem(
                    title=p.get("title") or "Untitled",
                    url=p.get("url"),
                    authors=authors or None,
                    year=p.get("year"),
                    venue=p.get("venue"),
                    abstract=p.get("abstract"),
                    source="Semantic Scholar",
                )
            )
        return out

    async def _search_openalex(self, query: str, limit: int = 10) -> List[PaperItem]:
        base = "https://api.openalex.org/works"
        params = {"search": query, "per-page": limit}
        async with httpx.AsyncClient(timeout=25) as client:
            r = await client.get(base, params=params)
            r.raise_for_status()
            data = r.json()

        out = []
        for w in data.get("results", []):
            authors = []
            for a in (w.get("authorships") or []):
                name = ((a.get("author") or {}).get("display_name"))
                if name:
                    authors.append(name)

            title = w.get("title") or "Untitled"
            year = w.get("publication_year")

            # best link: primary_location.landing_page_url else doi
            url = None
            primary_loc = (w.get("primary_location") or {})
            url = primary_loc.get("landing_page_url")
            if not url:
                doi = w.get("doi")
                if doi:
                    url = doi

            out.append(
                PaperItem(
                    title=title,
                    url=url,
                    authors=authors or None,
                    year=year,
                    venue=((primary_loc.get("source") or {}).get("display_name")),
                    abstract=None,
                    source="OpenAlex",
                )
            )
        return out

    async def _search_crossref(self, query: str, limit: int = 10) -> List[PaperItem]:
        base = "https://api.crossref.org/works"
        params = {"query": query, "rows": limit}
        async with httpx.AsyncClient(timeout=25) as client:
            r = await client.get(base, params=params)
            r.raise_for_status()
            data = r.json()

        out = []
        items = ((data.get("message") or {}).get("items") or [])
        for it in items:
            title = (it.get("title") or ["Untitled"])[0]
            year = None
            issued = ((it.get("issued") or {}).get("date-parts") or [])
            if issued and issued[0]:
                year = issued[0][0]

            authors = []
            for a in (it.get("author") or []):
                name = " ".join([a.get("given", ""), a.get("family", "")]).strip()
                if name:
                    authors.append(name)

            url = it.get("URL")  # DOI link
            venue = (it.get("container-title") or [None])[0]

            out.append(
                PaperItem(
                    title=title,
                    url=url,
                    authors=authors or None,
                    year=year,
                    venue=venue,
                    abstract=None,
                    source="Crossref",
                )
            )
        return out

    async def _search_arxiv(self, query: str, limit: int = 10) -> List[PaperItem]:
        # arXiv returns Atom XML
        base = "http://export.arxiv.org/api/query"
        params = {"search_query": f"all:{query}", "start": 0, "max_results": limit}

        async with httpx.AsyncClient(timeout=25) as client:
            r = await client.get(base, params=params)
            r.raise_for_status()
            xml = r.text

        # Minimal parsing without extra libs
        out = []
        entries = xml.split("<entry>")
        for e in entries[1:]:
            title = self._between(e, "<title>", "</title>").replace("\n", " ").strip()
            link = self._between(e, '<link rel="alternate" type="text/html" href="', '"')
            published = self._between(e, "<published>", "</published>")
            year = int(published[:4]) if published and published[:4].isdigit() else None

            authors = []
            chunks = e.split("<author>")
            for c in chunks[1:]:
                name = self._between(c, "<name>", "</name>").strip()
                if name:
                    authors.append(name)

            out.append(
                PaperItem(
                    title=title or "Untitled",
                    url=link or None,
                    authors=authors or None,
                    year=year,
                    venue="arXiv",
                    abstract=None,
                    source="arXiv",
                )
            )
        return out

    def _between(self, text: str, a: str, b: str) -> str:
        try:
            i = text.index(a) + len(a)
            j = text.index(b, i)
            return text[i:j]
        except Exception:
            return ""
