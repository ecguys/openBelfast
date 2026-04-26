from fastapi import APIRouter
from services.planning import get_planning_by_postcode

router = APIRouter()

@router.get("/planning/{postcode}")
def planning_lookup(postcode: str):
    return get_planning_by_postcode(postcode)
