import re
import unicodedata


def slugify(value: str) -> str:
    v = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", v.lower()).strip("-") or "sans-titre"


def tokens(text: str) -> set[str]:
    v = unicodedata.normalize("NFKD", text.lower()).encode("ascii", "ignore").decode()
    return {t for t in re.findall(r"[a-z0-9]{3,}", v)}
