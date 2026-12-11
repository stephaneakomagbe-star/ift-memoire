from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware

from .api.routes import router
from .core.config import get_settings

s = get_settings()
app = FastAPI(title="IFT Mémoire API", version="1.0.0", docs_url="/api/docs" if s.env != "production" else None, redoc_url=None)


class SecurityHeaders(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        res = await call_next(request)
        res.headers["X-Content-Type-Options"] = "nosniff"
        res.headers["X-Frame-Options"] = "DENY"
        res.headers["Referrer-Policy"] = "same-origin"
        if request.url.path.startswith("/api/admin") or request.url.path.startswith("/api/auth"):
            res.headers["Cache-Control"] = "no-store"
        return res


app.add_middleware(SecurityHeaders)
app.add_middleware(CORSMiddleware, allow_origins=[s.frontend_origin.rstrip("/")], allow_credentials=True,
                   allow_methods=["GET", "POST", "PATCH"], allow_headers=["Content-Type"])
app.include_router(router)
