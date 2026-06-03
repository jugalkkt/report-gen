import uuid
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.core.auth import get_current_user_id
from app.core.supabase import get_supabase

router = APIRouter()


class CreateProjectRequest(BaseModel):
    name: str = "Untitled Project"


@router.post("/")
async def create_project(
    body: CreateProjectRequest,
    user_id: str = Depends(get_current_user_id),
):
    supabase = get_supabase()
    row = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "name": body.name,
        "status": "intake",
    }
    result = supabase.table("projects").insert(row).execute()
    return result.data[0]


@router.get("/")
async def list_projects(user_id: str = Depends(get_current_user_id)):
    supabase = get_supabase()
    result = (
        supabase.table("projects")
        .select("*")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )
    return result.data


@router.get("/{project_id}")
async def get_project(
    project_id: str,
    user_id: str = Depends(get_current_user_id),
):
    supabase = get_supabase()
    result = (
        supabase.table("projects")
        .select("*, project_files(*)")
        .eq("id", project_id)
        .eq("user_id", user_id)
        .single()
        .execute()
    )
    return result.data
