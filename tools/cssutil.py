"""Tiny dependency-free CSS helpers shared by the extraction / build scripts."""
import re


def strip_comments(s: str) -> str:
    return re.sub(r"/\*.*?\*/", "", s, flags=re.S)


def norm(rule: str) -> str:
    """Normalise a rule for equality comparison (comments + whitespace removed)."""
    s = strip_comments(rule)
    s = re.sub(r"\s+", "", s)
    s = s.replace('"', "'")
    s = re.sub(r";\s*}", "}", s)
    return s


def top_rules(css: str):
    """Split a stylesheet into top-level rule chunks (at-rules kept whole).
    Strings, parens and comments are respected."""
    out = []
    i = 0
    n = len(css)
    start = 0
    depth = 0
    sel_start = 0
    while i < n:
        if css.startswith("/*", i):
            j = css.find("*/", i)
            i = j + 2 if j >= 0 else n
            continue
        c = css[i]
        if c == "\\":
            # an escape: never let the next character open/close a string or a block
            i += 2
            continue
        if c in "\"'":
            q = c
            i += 1
            while i < n and css[i] != q:
                if css[i] == "\\":
                    i += 1
                i += 1
        elif c == "{":
            depth += 1
            if depth == 1:
                sel_start = start
        elif c == "}":
            depth -= 1
            if depth == 0:
                out.append(css[sel_start : i + 1])
                start = i + 1
        i += 1
    return out


def selector_of(rule: str) -> str:
    return re.sub(r"\s+", " ", rule.split("{", 1)[0]).strip()


def body_of(rule: str) -> str:
    return rule.split("{", 1)[1] if "{" in rule else ""
