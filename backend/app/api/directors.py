from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List

from app.core.database import get_db
from app.models.models import Director
from app.schemas.schemas import DirectorResponse, DirectorCreate, Director as DirectorSchema

router = APIRouter(prefix="/directors", tags=["directors"])

@router.get("/", response_model=List[DirectorResponse])
async def get_directors(db: AsyncSession = Depends(get_db)):
    # FIX: Explicitly load the movies relationship to avoid "MissingGreenlet" error
    query = select(Director).options(selectinload(Director.movies))
    result = await db.execute(query)
    directors = result.scalars().all()

    # With from_attributes=True in your schemas, Pydantic handles the 
    # nested MovieShort conversion automatically. No manual loops needed!
    return directors

@router.get("/{director_id}", response_model=DirectorResponse)
async def get_director(director_id: int, db: AsyncSession = Depends(get_db)):
    # FIX: Use selectinload for the single fetch as well
    query = (
        select(Director)
        .where(Director.id == director_id)
        .options(selectinload(Director.movies))
    )
    result = await db.execute(query)
    director = result.scalar_one_or_none()
    
    if not director:
        raise HTTPException(status_code=404, detail="Director not found")

    return director

@router.post("/", response_model=DirectorSchema)
async def create_director(director: DirectorCreate, db: AsyncSession = Depends(get_db)):
    # Use model_dump() (Pydantic V2) instead of .dict()
    db_director = Director(**director.model_dump())
    db.add(db_director)
    await db.commit()
    await db.refresh(db_director)
    return db_director