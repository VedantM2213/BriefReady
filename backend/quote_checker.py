"""Finds the AI's quote inside the client's message. No match means no proof."""

import re

SAME_CHARACTERS = str.maketrans(
    {"\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"', "\u2013": "-", "\u2014": "-"}
)

# Words just before a quote that can flip or weaken its meaning.
TURNING_WORDS = re.compile(
    r"\b(no|not|without|never|don'?t|doesn'?t|won'?t|maybe|might|perhaps|probably|unsure|if)\b",
    re.IGNORECASE,
)
CLAUSE_END = re.compile(r"[.,;:!?\n]|\bbut\b", re.IGNORECASE)


def find_quote(message: str, quote: str) -> tuple[int, int] | None:
    """Return where the quote starts and ends in the message, or None.

    Capitals, spacing and quotation mark styles may differ. The words may not.
    """
    message = message.translate(SAME_CHARACTERS)
    words = quote.translate(SAME_CHARACTERS).strip(" \t\r\n\"'.,").split()
    if not words:
        return None

    pattern = r"\s+".join(re.escape(word) for word in words)
    # The lookarounds stop "art" from matching inside "start".
    match = re.search(rf"(?<!\w){pattern}(?!\w)", message, re.IGNORECASE)
    return match.span() if match else None


def turning_word_before(message: str, start: int) -> str | None:
    """Return a word such as "no" or "maybe" sitting just before the quote."""
    before = message[:start].translate(SAME_CHARACTERS)
    same_clause = CLAUSE_END.split(before)[-1]
    last_words = " ".join(same_clause.split()[-5:])
    match = TURNING_WORDS.search(last_words)
    return match.group(0) if match else None