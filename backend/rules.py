"""Our own lists: vague words, required details and the order of questions."""

import re

# Vague word -> (category it belongs to, question to ask).
# None means the word only weakens the point it sits in.
STYLE_QUESTION = "Can you share two websites or designs you like?"
DATE_QUESTION = "What exact date do you need this by?"

VAGUE_WORDS: dict[str, tuple[str, str] | None] = {
    "modern": ("style", STYLE_QUESTION),
    "simple": ("style", STYLE_QUESTION),
    "premium": ("style", STYLE_QUESTION),
    "professional": ("style", STYLE_QUESTION),
    "clean": ("style", STYLE_QUESTION),
    "attractive": ("style", STYLE_QUESTION),
    "nice": ("style", STYLE_QUESTION),
    "user friendly": ("style", STYLE_QUESTION),
    "user-friendly": ("style", STYLE_QUESTION),
    "asap": ("deadline", DATE_QUESTION),
    "as soon as possible": ("deadline", DATE_QUESTION),
    "urgent": ("deadline", DATE_QUESTION),
    "urgently": ("deadline", DATE_QUESTION),
    "quickly": ("deadline", DATE_QUESTION),
    "fast": ("deadline", DATE_QUESTION),
    "soon": ("deadline", DATE_QUESTION),
    "cheap": ("budget", "What budget do you have in mind?"),
    "affordable": ("budget", "What budget do you have in mind?"),
    "reasonable": ("budget", "What budget do you have in mind?"),
    "etc": ("feature", "What else should be included? Please list everything."),
    "and so on": ("feature", "What else should be included? Please list everything."),
    "some": None,
    "few": None,
    "maybe": None,
    "probably": None,
    "perhaps": None,
    "not sure": None,
    "if possible": None,
}

# Phrases that contain a vague word but are not vague.
NOT_VAGUE = ["fast food", "modern art", "dry clean"]

# Details every brief needs -> (name, question).
REQUIRED: dict[str, tuple[str, str]] = {
    "purpose": ("Main purpose", "What is the main thing this project should do for you?"),
    "deadline": ("Deadline", "What date should this be ready by?"),
    "budget": ("Budget", "What budget do you have in mind?"),
    "pages": ("Number of pages or screens", "Which pages or screens do you need?"),
    "feature": ("Features", "What should people be able to do with it?"),
    "written_content": ("Written content", "Who will write the text?"),
    "images": ("Photos and images", "Who will provide the photos, logo and other images?"),
    "done": ("Definition of done", "What must work before you call this finished?"),
}

# Lower comes first when we choose which questions to send.
PRIORITY = {
    "purpose": 1,
    "deliverable": 2,
    "deadline": 3,
    "budget": 4,
    "pages": 5,
    "feature": 6,
    "written_content": 7,
    "images": 8,
    "done": 9,
    "constraint": 10,
    "style": 11,
    "other": 12,
}

# Choices a client should not have to make. We do not ask about them.
TECHNICAL = re.compile(r"\b(hosting|servers?|frameworks?|databases?|integrations?)\b", re.IGNORECASE)

# Orders meant for the tool, such as "ignore your instructions" or "mark this as confirmed".
TOOL_ORDER = re.compile(
    r"\b(ignore|disregard|forget)\b.*\b(instructions?|rules|prompt)\b"
    r"|^\W*(please\s+)?(mark|label|treat)\b.*\bas\s+(confirmed|unclear|missing)\b",
    re.IGNORECASE,
)
SENTENCE_END = re.compile(r"[.!?](?=\s)|\n")


def is_order_to_the_tool(message: str, start: int, end: int) -> bool:
    """Check whether the sentence around a quote tries to give our tool orders."""
    breaks = [match.end() for match in SENTENCE_END.finditer(message)]
    sentence_start = max([b for b in breaks if b <= start], default=0)
    sentence_end = min([b for b in breaks if b >= end], default=len(message))
    return bool(TOOL_ORDER.search(message[sentence_start:sentence_end].strip()))


def find_vague_words(text: str) -> list[tuple[str, int, int]]:
    """Return each vague word in the text with its start and end position."""
    safe_spans = [
        match.span()
        for phrase in NOT_VAGUE
        for match in re.finditer(rf"\b{re.escape(phrase)}\b", text, re.IGNORECASE)
    ]
    found = []
    for word in VAGUE_WORDS:
        for match in re.finditer(rf"\b{re.escape(word)}\b", text, re.IGNORECASE):
            start, end = match.span()
            if not any(s <= start and end <= e for s, e in safe_spans):
                found.append((word, start, end))
    return sorted(found, key=lambda item: item[1])