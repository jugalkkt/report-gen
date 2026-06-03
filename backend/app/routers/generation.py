from fastapi import APIRouter

router = APIRouter()


@router.get("/")
def generation_status():
    return {"status": "idle"}
