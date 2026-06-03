import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from app.core.auth import get_current_user_id
from app.core.supabase import get_supabase
from app.services.classifier import classify_file
from app.services.pdf_extractor import extract_pdf_metadata

router = APIRouter()

ALLOWED_EXTENSIONS = {
    ".pdf", ".tex", ".png", ".jpg", ".jpeg", ".gif",
    ".bmp", ".tiff", ".webp", ".csv", ".xlsx", ".xls",
}

MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    project_id: str = Form(...),
    user_id: str = Depends(get_current_user_id),
):
    # Validate extension
    from pathlib import Path
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {ext}")

    content = await file.read()

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File exceeds 50 MB limit")

    # Verify the project belongs to this user
    supabase = get_supabase()
    proj = supabase.table("projects").select("id").eq("id", project_id).eq("user_id", user_id).execute()
    if not proj.data:
        raise HTTPException(status_code=404, detail="Project not found")

    file_type = classify_file(file.filename or "")

    metadata: dict = {}
    if ext == ".pdf":
        metadata = extract_pdf_metadata(content)

    file_id = str(uuid.uuid4())
    storage_path = f"{user_id}/{project_id}/{file_id}{ext}"

    supabase.storage.from_("project-files").upload(
        path=storage_path,
        file=content,
        file_options={"content-type": file.content_type or "application/octet-stream"},
    )

    row = {
        "id": file_id,
        "project_id": project_id,
        "user_id": user_id,
        "storage_path": storage_path,
        "original_name": file.filename,
        "file_type": file_type,
        "extracted_title": metadata.get("title"),
        "extracted_authors": metadata.get("authors"),
        "extracted_year": metadata.get("year"),
    }

    result = supabase.table("project_files").insert(row).execute()
    return result.data[0]


@router.patch("/{file_id}/type")
async def update_file_type(
    file_id: str,
    body: dict,
    user_id: str = Depends(get_current_user_id),
):
    valid_types = {"reference", "template", "data", "figure"}
    new_type = body.get("file_type")
    if new_type not in valid_types:
        raise HTTPException(status_code=400, detail="Invalid file type")

    supabase = get_supabase()
    result = (
        supabase.table("project_files")
        .update({"file_type": new_type})
        .eq("id", file_id)
        .eq("user_id", user_id)
        .execute()
    )
    return result.data[0]


@router.delete("/{file_id}")
async def delete_file(
    file_id: str,
    user_id: str = Depends(get_current_user_id),
):
    supabase = get_supabase()

    file_row = (
        supabase.table("project_files")
        .select("storage_path")
        .eq("id", file_id)
        .eq("user_id", user_id)
        .single()
        .execute()
    )
    if not file_row.data:
        raise HTTPException(status_code=404, detail="File not found")

    supabase.storage.from_("project-files").remove([file_row.data["storage_path"]])
    supabase.table("project_files").delete().eq("id", file_id).execute()

    return {"deleted": file_id}
