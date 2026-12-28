"""The shapes of data that move between the AI, our code and the browser."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Category = Literal[
    "purpose",
    "deliverable",
    "pages",
    "feature",
    "deadline",
    "budget",
    "written_content",
    "images",
    "done",
    "style",
    "constraint",
    "other",
]
Status = Literal["confirmed", "unclear", "missing"]


# ---------- What the AI must send to us ----------


class StrictModel(BaseModel):
    """Refuses any field we did not ask for. Groq's strict mode needs this."""

    model_config = ConfigDict(extra="forbid")


class AIPoint(StrictModel):
    category: Category
    text: str
    quote: str
    is_clear: bool
    question: str


class AIOpenDecision(StrictModel):
    text: str
    question: str


class AIReply(StrictModel):
    points: list[AIPoint]
    open_decisions: list[AIOpenDecision]


class AIQuoteFix(StrictModel):
    number: int
    quote: str


class AIQuoteFixes(StrictModel):
    fixes: list[AIQuoteFix]


# ---------- What the browser sends to us ----------


class BriefRequest(BaseModel):
    message: str = Field(max_length=4000)


# ---------- What we send to the browser ----------


class Point(BaseModel):
    id: str
    category: Category
    status: Status
    text: str
    quote: str | None = None
    start: int | None = None
    end: int | None = None
    vague_words: list[str] = []
    reason: str | None = None
    question: str | None = None
    priority: int


class RejectedPoint(BaseModel):
    text: str
    quote: str


class Brief(BaseModel):
    points: list[Point]
    rejected: list[RejectedPoint]