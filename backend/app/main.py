from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import files, projects, generation

app = FastAPI(title="report-gen API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.app_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(files.router, prefix="/api/files", tags=["files"])
app.include_router(projects.router, prefix="/api/projects", tags=["projects"])
app.include_router(generation.router, prefix="/api/generation", tags=["generation"])


@app.get("/health")
def health():
    return {"status": "ok"}
