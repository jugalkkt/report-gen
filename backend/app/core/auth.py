from fastapi import Header, HTTPException
from app.core.supabase import get_supabase


async def get_current_user_id(authorization: str = Header(...)) -> str:
    try:
        token = authorization.split("Bearer ")[-1].strip()
        supabase = get_supabase()
        response = supabase.auth.get_user(token)
        if not response.user:
            raise HTTPException(status_code=401, detail="Invalid token")
        return response.user.id
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")
