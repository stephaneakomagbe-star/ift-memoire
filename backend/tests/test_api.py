import os
os.environ.pop("NOTION_TOKEN", None)
from fastapi.testclient import TestClient
from app.core.config import get_settings
from app.core.security import hash_password

os.environ["ADMIN_EMAIL"] = "a@b.org"
os.environ["ADMIN_PASSWORD_HASH"] = hash_password("secret-pass")
os.environ["FRONTEND_ORIGIN"] = "http://localhost:5173"
get_settings.cache_clear()
from app.main import app  # noqa: E402

c = TestClient(app, base_url="http://localhost")
ORIGIN = {"Origin": "http://localhost:5173"}


def test_public_demo_data_flagged():
    evs = c.get("/api/events").json()
    assert evs and all(e["demo"] for e in evs)
    assert c.get("/api/stats").json()["demo"] is True


def test_admin_requires_session():
    for path in ["/api/admin/dashboard", "/api/admin/events", "/api/admin/sync/status"]:
        assert c.get(path).status_code == 401
    assert c.post("/api/admin/sync", headers=ORIGIN).status_code == 401


def test_login_wrong_and_right():
    assert c.post("/api/auth/login", json={"email": "a@b.org", "password": "nope"}).status_code == 401
    r = c.post("/api/auth/login", json={"email": "a@b.org", "password": "secret-pass"})
    assert r.status_code == 200
    assert "httponly" in r.headers["set-cookie"].lower()
    assert c.get("/api/admin/dashboard").status_code == 200
    # CSRF : origine absente ou étrangère refusée
    assert c.post("/api/admin/sync").status_code == 403
    assert c.post("/api/admin/sync", headers={"Origin": "http://evil.test"}).status_code == 403
    assert c.post("/api/admin/sync", headers=ORIGIN).status_code == 200
    c.post("/api/auth/logout", headers=ORIGIN)
    assert c.get("/api/admin/dashboard").status_code == 401


def test_publish_needs_validation_and_notion():
    c.post("/api/auth/login", json={"email": "a@b.org", "password": "secret-pass"})
    body = {"title": "Un événement", "validated": False}
    assert c.post("/api/admin/events", json=body, headers=ORIGIN).status_code == 422
    body["validated"] = True
    assert c.post("/api/admin/events", json=body, headers=ORIGIN).status_code == 503


def test_assistant_no_info_without_llm_call():
    r = c.post("/api/assistant/ask", json={"question": "zzzqqq xyzxyz inconnu"}).json()
    assert r["sources"] == [] and "n'existe pas" in r["answer"]


def test_assistant_sources_are_real(monkeypatch):
    from app.services import groq_service
    monkeypatch.setattr(groq_service, "answer_question",
                        lambda q, ctx: {"answer": "Une rencontre a eu lieu.", "used_ids": ["demo-e1", "fake-id"]})
    r = c.post("/api/assistant/ask", json={"question": "rencontre littéraire"}).json()
    assert [s["id"] for s in r["sources"]] == ["demo-e1"]


def test_extraction_schema_rejects_garbage(monkeypatch):
    from app.services import groq_service
    monkeypatch.setattr(groq_service, "_chat_json", lambda s, u: {"title": "T", "speakers": "pas une liste"})
    try:
        groq_service.extract_event("x" * 30)
        assert False
    except groq_service.GroqError:
        pass
