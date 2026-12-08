"""Word normalisation shared by forced alignment (studio.py) and the speech check (voice.py)."""
import re

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def num_words(n):
    if n < 20:
        return [ONES[n]]
    if n < 100:
        return [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000:
        return [ONES[n // 100], "hundred"] + (num_words(n % 100) if n % 100 else [])
    if n < 1000000:
        return num_words(n // 1000) + ["thousand"] + (num_words(n % 1000) if n % 1000 else [])
    return [ONES[int(c)] for c in str(n)]


def norm_tokens(word):
    """One script/ASR word -> list of normalised tokens (lowercase, no punctuation, numbers spelled out)."""
    w = word.lower().replace("’", "'").replace("&", " and ").replace("%", " percent ")
    out = []
    for part in re.split(r"[\s\-‐-―/:_]+", w):
        part = re.sub(r"[^a-z0-9]", "", part)      # apostrophes dropped too: "balancer's" == "balancers"
        if not part:
            continue
        if part.isdigit():
            out += num_words(int(part))
        else:
            out.append(part)
    return out
