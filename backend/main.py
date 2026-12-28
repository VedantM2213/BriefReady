"""The web server. It checks the input, builds the brief and sends it back."""

import time
from collections import defaultdict, deque

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request

from ai_client import AIUnavailable
from brief_service import create_brief
from schemas import Brief, BriefRequest

load_dotenv()

app = FastAPI(title="BriefReady API", docs_url="/api/docs", openapi_url="/api/openapi.json")

MAX_REQUESTS = 8
WINDOW_SECONDS = 60
recent_requests: dict[str, deque[float]] = defaultdict(deque)


def check_rate_limit(request: Request) -> None:
    """Allow each visitor a few requests a minute, so nobody uses up our AI limit."""
    visitor = request.headers.get("x-real-ip") or (request.client.host if request.client else "")
    now = time.monotonic()
    times = recent_requests[visitor]
    while times and now - times[0] > WINDOW_SECONDS:
        times.popleft()
    if len(times) >= MAX_REQUESTS:
        raise HTTPException(429, "Too many requests. Please wait a minute and try again.")
    times.append(now)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/brief")
async def brief(body: BriefRequest, request: Request) -> Brief:
    if not body.message.strip():
        raise HTTPException(400, "Paste the client's request first.")
    check_rate_limit(request)
    try:
        return await create_brief(body.message)
    except AIUnavailable:
        raise HTTPException(
            503, "The AI service is busy or unavailable. Your text is safe. Please try again shortly."
        )