import secrets
import threading
import time
from collections import defaultdict, deque

import bcrypt
from fastapi import Cookie, Depends, HTTPException, Request, status

from .config import Settings, get_settings

COOKIE_NAME = "ift_session"
_sessions: dict[str, tuple[float, str]] = {}
_lock = threading.Lock()


def verify_password(password: str, hashed: str) -> bool:
    if not hashed:
        return False
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except ValueError:
        return False


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt(12)).decode()


def create_session(email: str, ttl: int) -> str:
    token = secrets.token_urlsafe(32)
    with _lock:
        _sessions[token] = (time.time() + ttl, email)
    return token


def destroy_session(token: str | None) -> None:
    if token:
        with _lock:
            _sessions.pop(token, None)


def get_session_email(token: str | None) -> str | None:
    if not token:
        return None
    with _lock:
        item = _sessions.get(token)
        if not item:
            return None
        if item[0] < time.time():
            _sessions.pop(token, None)
            return None
        return item[1]


def require_admin(
    request: Request,
    ift_session: str | None = Cookie(default=None),
    settings: Settings = Depends(get_settings),
) -> str:
    email = get_session_email(ift_session)
    if not email:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Authentification requise.")
    # Protection CSRF : les requêtes qui modifient l'état doivent venir de l'origine du frontend.
    if request.method not in ("GET", "HEAD", "OPTIONS"):
        origin = request.headers.get("origin")
        if origin != settings.frontend_origin.rstrip("/"):
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Origine non autorisée.")
    return email


class RateLimiter:
    def __init__(self, max_calls: int, window: int) -> None:
        self.max_calls, self.window = max_calls, window
        self.hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str) -> None:
        now = time.time()
        q = self.hits[key]
        while q and q[0] < now - self.window:
            q.popleft()
        if len(q) >= self.max_calls:
            raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Trop de requêtes, réessayez plus tard.")
        q.append(now)


login_limiter = RateLimiter(max_calls=5, window=300)
ai_limiter = RateLimiter(max_calls=20, window=60)
