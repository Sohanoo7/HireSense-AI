import io, re
from pathlib import Path
import pymupdf
from docx import Document

SKILL_BANK = ["python","java","javascript","typescript","react","node.js","fastapi","django","sql","postgresql","mysql","mongodb","excel","power bi","tableau","pandas","numpy","machine learning","deep learning","generative ai","llm","langchain","aws","azure","docker","git","html","css","c++","communication","data analysis","nlp","scikit-learn"]

def extract_text(filename: str, content: bytes) -> str:
    suffix = Path(filename).suffix.lower()
    if suffix == ".pdf":
        with pymupdf.open(stream=content, filetype="pdf") as document:
            return "\n".join(page.get_text() for page in document).strip()
    if suffix == ".docx":
        doc = Document(io.BytesIO(content))
        return "\n".join(p.text for p in doc.paragraphs).strip()
    if suffix == ".txt":
        return content.decode("utf-8", errors="ignore").strip()
    raise ValueError("Unsupported file type. Upload PDF, DOCX or TXT.")

def parse_resume(text: str) -> dict:
    clean = re.sub(r"\s+", " ", text).strip()
    email = (re.search(r"[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}", clean) or [None])[0] or ""
    phone = (re.search(r"(?:\+?\d[\d\s().-]{7,}\d)", clean) or [None])[0] or ""
    lines = [x.strip() for x in text.splitlines() if x.strip()]
    name = lines[0][:150] if lines else "Candidate"
    low = clean.lower()
    skills = [s for s in SKILL_BANK if re.search(r"(?<![a-z0-9])" + re.escape(s) + r"(?![a-z0-9])", low)]
    return {"name": name, "email": email, "phone": phone, "headline": "", "skills": skills,
            "education": "", "experience": "", "summary": clean[:1200], "resume_text": text}
