from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.models.models import Genre as GenreModel  # Alias for DB Model
from app.schemas.schemas import Genre as GenreSchema, GenreCreate # Alias for Schema

router = APIRouter(prefix="/genres", tags=["genres"])

@router.get("/", response_model=List[GenreSchema])
async def get_genres(db: AsyncSession = Depends(get_db)):
    # Standard select query - no relationships needed for basic genre list
    query = select(GenreModel)
    result = await db.execute(query)
    genres = result.scalars().all()
    return genres

@router.post("/", response_model=GenreSchema)
async def create_genre(genre: GenreCreate, db: AsyncSession = Depends(get_db)):
    # Use .model_dump() for Pydantic V2
    db_genre = GenreModel(**genre.model_dump())
    db.add(db_genre)
    await db.commit()
    await db.refresh(db_genre)
    return db_genre