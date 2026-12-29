"""Builds the brief: the AI proposes, this code checks."""

import ai_client
from quote_checker import find_quote, turning_word_before
from rules import (
    PRIORITY,
    REQUIRED,
    TECHNICAL,
    VAGUE_WORDS,
    find_vague_words,
    is_order_to_the_tool,
)
from schemas import AIOpenDecision, AIPoint, Brief, Point, RejectedPoint


async def create_brief(message: str) -> Brief:
    reply = await ai_client.read_request(message)
    proven, unproven = _split_by_proof(message, reply.points)

    if unproven:
        proven_later, unproven = await _retry_quotes(message, unproven)
        proven += proven_later

    points = _remove_repeats([_label(message, point, span) for point, span in proven])
    points += _vague_words_the_ai_missed(message, points)
    points += _missing_details(points)
    points += _open_decisions(reply.open_decisions)

    # Python's sort is stable, so equal priorities keep the client's order.
    points.sort(key=lambda point: point.priority)
    for number, point in enumerate(points, start=1):
        point.id = f"p{number}"

    rejected = [RejectedPoint(text=point.text, quote=point.quote) for point in unproven]
    return Brief(points=points, rejected=rejected)


def _split_by_proof(message: str, points: list[AIPoint]):
    proven, unproven = [], []
    for point in points:
        span = find_quote(message, point.quote)
        if span:
            proven.append((point, span))
        else:
            unproven.append(point)
    return proven, unproven


async def _retry_quotes(message: str, points: list[AIPoint]):
    """Give the AI one chance to correct quotes we could not find."""
    try:
        reply = await ai_client.fix_quotes(message, points)
    except ai_client.AIUnavailable:
        return [], points

    better = {fix.number: fix.quote for fix in reply.fixes}
    retried = [
        point.model_copy(update={"quote": better.get(number) or point.quote})
        for number, point in enumerate(points, start=1)
    ]
    return _split_by_proof(message, retried)


def _label(message: str, point: AIPoint, span: tuple[int, int]) -> Point:
    """Decide Confirmed or Unclear. The AI's opinion can only lower the label."""
    start, end = span
    quote = message[start:end]
    vague = [word for word, _, _ in find_vague_words(quote)]
    turning_word = turning_word_before(message, start)

    reason = None
    if is_order_to_the_tool(message, start, end):
        reason = "This sentence gives orders to the tool, so it is not proof"
    elif vague:
        reason = "Vague wording: " + ", ".join(f"“{word}”" for word in vague)
    elif turning_word:
        reason = f"“{turning_word}” comes just before these words and may change the meaning"
    elif not point.is_clear:
        reason = "This could be understood in more than one way"

    question = None
    if reason:
        our_questions = [VAGUE_WORDS[word][1] for word in vague if VAGUE_WORDS[word]]
        question = (
            point.question.strip()
            or next(iter(our_questions), None)
            or f"Can you tell us more about this: “{quote}”?"
        )

    return Point(
        id="",
        category=point.category,
        status="unclear" if reason else "confirmed",
        text=point.text[:1].upper() + point.text[1:],
        quote=quote,
        start=start,
        end=end,
        vague_words=vague,
        reason=reason,
        question=question,
        priority=PRIORITY[point.category],
    )


def _remove_repeats(points: list[Point]) -> list[Point]:
    """Drop a point that has the same category and the same quote as another."""
    unique = {}
    for point in points:
        unique.setdefault((point.category, point.start, point.end), point)
    return list(unique.values())


def _vague_words_the_ai_missed(message: str, points: list[Point]) -> list[Point]:
    """Flag vague words ourselves, so this never depends on the AI."""
    added: list[Point] = []
    for word, start, end in find_vague_words(message):
        meaning = VAGUE_WORDS[word]
        already_flagged = any(
            point.status == "unclear" and point.start <= start and end <= point.end
            for point in points + added
        )
        if meaning is None or already_flagged:
            continue
        category, question = meaning
        written = message[start:end]
        added.append(
            Point(
                id="",
                category=category,
                status="unclear",
                text=f"What “{written}” means here",
                quote=written,
                start=start,
                end=end,
                vague_words=[word],
                reason=f"Vague wording: “{word}”",
                question=question,
                priority=PRIORITY[category],
            )
        )
    return added


def _missing_details(points: list[Point]) -> list[Point]:
    mentioned = {point.category for point in points}
    return [
        Point(
            id="",
            category=category,
            status="missing",
            text=name,
            question=question,
            priority=PRIORITY[category],
        )
        for category, (name, question) in REQUIRED.items()
        if category not in mentioned
    ]


def _open_decisions(decisions: list[AIOpenDecision]) -> list[Point]:
    return [
        Point(
            id="",
            category="other",
            status="missing",
            text=decision.text[:1].upper() + decision.text[1:],
            question=decision.question,
            priority=PRIORITY["feature"],
        )
        for decision in decisions[:3]
        if not TECHNICAL.search(decision.text)
    ]