from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List

from app.core.database import get_db
from app.models.models import Actor
from app.schemas.schemas import ActorResponse, ActorCreate, Actor as ActorSchema

router = APIRouter(prefix="/actors", tags=["actors"])

@router.get("/", response_model=List[ActorResponse])
async def get_actors(db: AsyncSession = Depends(get_db)):
    # FIX: Use selectinload to eagerly load the movies relationship
    query = select(Actor).options(selectinload(Actor.movies))
    result = await db.execute(query)
    actors = result.scalars().all()
    
    # Because we use 'from_attributes=True' in schemas and ActorResponse 
    # expects List[MovieShort], FastAPI/Pydantic handles the conversion 
    # automatically! No need for manual loops.
    return actors

@router.get("/{actor_id}", response_model=ActorResponse)
async def get_actor(actor_id: int, db: AsyncSession = Depends(get_db)):
    # FIX: Use selectinload here as well
    query = select(Actor).where(Actor.id == actor_id).options(selectinload(Actor.movies))
    result = await db.execute(query)
    actor = result.scalar_one_or_none()
    
    if not actor:
        raise HTTPException(status_code=404, detail="Actor not found")

    return actor

@router.post("/", response_model=ActorSchema)
async def create_actor(actor: ActorCreate, db: AsyncSession = Depends(get_db)):
    # .dict() is deprecated in Pydantic V2, use .model_dump()
    db_actor = Actor(**actor.model_dump())
    db.add(db_actor)
    await db.commit()
    await db.refresh(db_actor)
    return db_actor