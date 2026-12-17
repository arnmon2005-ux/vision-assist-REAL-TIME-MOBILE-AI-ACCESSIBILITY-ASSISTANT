import os
from pathlib import Path

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parent.parent
MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.6-flash"]
TASKS = {
    "scene": "Describe the scene in 2 or 3 short sentences, most important things first.",
    "read": "Read out all visible text exactly. If there is none, say so.",
    "obstacle": "List obstacles or hazards with position (left, ahead, right) and rough nearness. "
                "Be brief. Never say the path is safe.",
}
app = FastAPI(title="Accessibility Assistant API")


class Req(BaseModel):
    image: str = Field(max_length=4_000_000)  # base64 JPEG
    task: str = "scene"
    language: str = "English"


@app.get("/api/health")
def health():
    return {"ok": True, "has_key": bool(os.getenv("GEMINI_API_KEY"))}


@app.post("/api/describe")
async def describe(req: Req):
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        raise HTTPException(503, "GEMINI_API_KEY is not set on the server")
    if req.task not in TASKS or req.language not in ("English", "Hindi", "Bengali"):
        raise HTTPException(400, "Unknown task or language")
    prompt = f"You help a blind person. {TASKS[req.task]} Reply in {req.language}, plain text only."
    body = {"contents": [{"parts": [
        {"text": prompt},
        {"inline_data": {"mime_type": "image/jpeg", "data": req.image}},
    ]}]}
    error = "AI request failed"
    async with httpx.AsyncClient(timeout=25) as client:
        for model in MODELS:
            try:
                r = await client.post(
                    f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                    headers={"x-goog-api-key": key}, json=body)
                data = r.json()
            except (httpx.HTTPError, ValueError):
                continue
            try:
                parts = data["candidates"][0]["content"]["parts"]
                text = "".join(p.get("text", "") for p in parts if not p.get("thought")).strip()
                if text:
                    return {"description": text}
            except (KeyError, IndexError):
                error = data.get("error", {}).get("message", error)
    raise HTTPException(502, error)


@app.get("/")
def index():
    return FileResponse(ROOT / "index.html")


@app.get("/app.js")
def script():
    return FileResponse(ROOT / "app.js")
