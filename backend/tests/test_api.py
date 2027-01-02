import os
os.environ["DATABASE_URL"]="sqlite:///./test_api_hiresense.db"
os.environ["SECRET_KEY"]="test-secret"
from fastapi.testclient import TestClient
from app.main import app
from app.db.database import Base, engine
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)
client=TestClient(app)

def test_health():
    response=client.get("/health")
    assert response.status_code==200
    assert response.json()["status"]=="healthy"

def test_register_login_and_protected_dashboard():
    email="qa-user@example.com"
    response=client.post("/api/auth/register",json={"name":"QA User","email":email,"password":"TestPassword123"})
    assert response.status_code==200
    token=response.json()["access_token"]
    headers={"Authorization":f"Bearer {token}"}
    assert client.get("/api/auth/me",headers=headers).status_code==200
    assert client.get("/api/dashboard/stats",headers=headers).status_code==200

def test_job_creation_and_list():
    login=client.post("/api/auth/login",json={"email":"qa-user@example.com","password":"TestPassword123"})
    headers={"Authorization":f"Bearer {login.json()['access_token']}"}
    response=client.post("/api/jobs",headers=headers,json={"title":"Data Analyst","department":"Data","location":"Remote","description":"Analyse business data and build dashboards using Python SQL and Power BI.","required_skills":["Python","SQL","Power BI"]})
    assert response.status_code==200
    assert response.json()["title"]=="Data Analyst"
    assert len(client.get("/api/jobs",headers=headers).json())>=1


def test_resume_upload_and_matching_pipeline():
    login=client.post("/api/auth/login",json={"email":"qa-user@example.com","password":"TestPassword123"})
    headers={"Authorization":f"Bearer {login.json()['access_token']}"}
    content=b"Jordan Lee\\njordan.lee@example.com\\nPython SQL Power BI React\\nBuilt dashboards and analysed business datasets using Python and SQL."
    upload=client.post("/api/resumes/upload",headers=headers,files={"file":("jordan_resume.txt",content,"text/plain")})
    assert upload.status_code==200, upload.text
    candidate_id=upload.json()["candidate"]["id"]
    jobs=client.get("/api/jobs",headers=headers).json()
    job_id=jobs[0]["id"]
    matched=client.post(f"/api/matching/jobs/{job_id}/run",headers=headers)
    assert matched.status_code==200, matched.text
    assert any(x["candidate_id"]==candidate_id for x in matched.json()["results"])
    repeated = client.post(f"/api/matching/jobs/{job_id}/run", headers=headers)
    assert repeated.status_code == 200
    saved = client.get(f"/api/matching/jobs/{job_id}/results", headers=headers).json()
    assert sum(row["candidate_id"] == candidate_id for row in saved) == 1

def test_protected_endpoint_rejects_anonymous_request():
    response=client.get("/api/candidates")
    assert response.status_code==401

def test_recruiter_workspace_isolation():
    def signup(email):
        response = client.post("/api/auth/register", json={"name":"Isolation QA","email":email,"password":"TestPassword123"})
        assert response.status_code == 200, response.text
        return {"Authorization": "Bearer " + response.json()["access_token"]}

    a = signup("isolated-a@example.com")
    b = signup("isolated-b@example.com")
    job = client.post("/api/jobs", headers=a, json={"title":"Software Developer","description":"Develop secure Python software and SQL services.","required_skills":["Python","SQL"]})
    assert job.status_code == 200, job.text
    job_id = job.json()["id"]
    upload = client.post("/api/resumes/upload", headers=a, files={"file":("sample.txt",b"Alex Example\nPython SQL software development and test automation experience.","text/plain")})
    assert upload.status_code == 200, upload.text
    candidate_id = upload.json()["candidate"]["id"]
    assert client.post(f"/api/matching/jobs/{job_id}/run", headers=a).status_code == 200
    assert client.get("/api/jobs", headers=b).json() == []
    assert client.get("/api/candidates", headers=b).json() == []
    assert client.get("/api/dashboard/stats", headers=b).json() == {"total_candidates":0,"active_jobs":0,"matches_run":0,"average_match_score":0.0}
    for method, url in [
        ("GET", f"/api/candidates/{candidate_id}"),
        ("DELETE", f"/api/candidates/{candidate_id}"),
        ("DELETE", f"/api/jobs/{job_id}"),
        ("POST", f"/api/matching/jobs/{job_id}/run"),
        ("GET", f"/api/matching/jobs/{job_id}/results"),
        ("GET", f"/api/matching/candidates/{candidate_id}/jobs/{job_id}/analysis"),
        ("POST", f"/api/interviews/generate?candidate_id={candidate_id}&job_id={job_id}"),
    ]:
        assert client.request(method, url, headers=b).status_code == 404, url
    assert client.get(f"/api/candidates/{candidate_id}", headers=a).status_code == 200
    assert client.get(f"/api/matching/jobs/{job_id}/results", headers=a).status_code == 200


def test_validation_omits_untrusted_values_and_returns_request_id():
    response = client.post("/api/auth/register", json={
        "name": "   ", "email": "invalid-demo-inbox", "password": "short",
    })
    assert response.status_code == 422
    assert response.headers.get("x-request-id")
    assert "invalid-demo-inbox" not in response.text
    assert all("input" not in entry for entry in response.json()["detail"])


def test_login_rate_limit_has_retry_after_and_only_uses_the_client_bucket():
    from fastapi import Request
    from app.core.rate_limit import consume_budget, limit_login

    def single_login_budget(request: Request):
        consume_budget("test-login", request.client.host, 1, 300)

    app.dependency_overrides[limit_login] = single_login_budget
    try:
        details = {"email": "unknown-workspace@example.com", "password": "TestPassword123"}
        first = TestClient(app, client=("192.0.2.11", 5000))
        second = TestClient(app, client=("192.0.2.12", 5000))
        assert first.post("/api/auth/login", json=details).status_code == 401
        limited = first.post("/api/auth/login", json=details)
        assert limited.status_code == 429
        assert 0 < int(limited.headers["retry-after"]) <= 300
        assert second.post("/api/auth/login", json=details).status_code == 401
    finally:
        app.dependency_overrides.pop(limit_login, None)


def test_recruiter_can_parse_generated_pdf_and_docx():
    from io import BytesIO
    from docx import Document
    import pymupdf

    response = client.post("/api/auth/register", json={
        "name": "Document QA", "email": "format-qa@example.com", "password": "TestPassword123",
    })
    headers = {"Authorization": "Bearer " + response.json()["access_token"]}
    profile = "Taylor Example develops Python and SQL software and tests dashboards."

    with pymupdf.open() as pdf:
        pdf.new_page().insert_text((40, 50), profile)
        pdf_bytes = pdf.tobytes()
    document = Document()
    document.add_paragraph(profile)
    docx_bytes = BytesIO()
    document.save(docx_bytes)

    for filename, content in [("sample.pdf", pdf_bytes), ("sample.docx", docx_bytes.getvalue())]:
        upload = client.post("/api/resumes/upload", headers=headers, files={"file": (filename, content)})
        assert upload.status_code == 200, upload.json()
        assert {"python", "sql"} <= {skill.lower() for skill in upload.json()["candidate"]["skills"]}

    invalid = client.post("/api/resumes/upload", headers=headers, files={"file": ("invalid.pdf", b"plain text")})
    assert invalid.status_code == 400
