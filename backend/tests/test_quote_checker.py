import pytest

from quote_checker import find_quote, turning_word_before

MESSAGE = "Hi, I need a modern website for my bakery.\nI’ll send the photos on Monday."


@pytest.mark.parametrize(
    "quote",
    [
        "website for my bakery",
        "WEBSITE for my Bakery",  # capitals differ
        "website  for my\nbakery",  # spacing differs
        "I'll send the photos",  # straight apostrophe, message has a curly one
        '"modern website"',  # the AI wrapped it in quotation marks
    ],
)
def test_real_quotes_are_found(quote):
    assert find_quote(MESSAGE, quote) is not None


@pytest.mark.parametrize(
    "quote",
    ["online ordering", "website for the bakery", "web", "modern bakery", "", "  "],
)
def test_invented_or_changed_quotes_are_refused(quote):
    assert find_quote(MESSAGE, quote) is None


def test_position_points_at_the_original_words():
    start, end = find_quote(MESSAGE, "i'll send the photos")
    assert MESSAGE[start:end] == "I’ll send the photos"


@pytest.mark.parametrize(
    ("message", "quote", "expected"),
    [
        ("There is no need for online payment", "online payment", "no"),
        ("Maybe we add a blog", "a blog", "Maybe"),
        ("I don’t want a blog", "a blog", "don't"),
        ("I have no logo. I want a blog", "a blog", None),  # other sentence
        ("I want a blog", "a blog", None),
    ],
)
def test_words_that_change_the_meaning(message, quote, expected):
    start, _ = find_quote(message, quote)
    assert turning_word_before(message, start) == expected