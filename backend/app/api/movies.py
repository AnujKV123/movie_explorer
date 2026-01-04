from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload
from typing import List, Optional

from app.core.database import get_db
from app.models.models import Movie, Genre, Actor, Director
from app.schemas.schemas import MovieResponse, MovieCreate, Movie as MovieSchema

router = APIRouter(prefix="/movies", tags=["movies"])

@router.get("/", response_model=List[MovieResponse])
async def get_movies(
    genre_id: Optional[int] = Query(None),
    director_id: Optional[int] = Query(None),
    actor_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    release_year: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    # 1. Start query with EAGER LOADING
    query = select(Movie).options(
        selectinload(Movie.director),
        selectinload(Movie.genres),
        selectinload(Movie.actors)
    )

    # 2. Apply filters
    # FIX: Explicit joins ensure the filter applies correctly to the Many-to-Many relationship
    if genre_id:
        query = query.join(Movie.genres).where(Genre.id == genre_id)
    
    if actor_id:
        query = query.join(Movie.actors).where(Actor.id == actor_id)
        
    if director_id:
        query = query.where(Movie.director_id == director_id)
        
    if search:
        query = query.where(Movie.title.ilike(f"%{search}%"))
        
    if release_year:
        query = query.where(Movie.release_year == release_year)

    # 3. Pagination
    query = query.offset(skip).limit(limit)

    result = await db.execute(query)
    
    # IMPORTANT: .unique() removes duplicates caused by joins on Many-to-Many relationships
    movies = result.scalars().unique().all()
    
    return movies

@router.get("/{movie_id}", response_model=MovieResponse)
async def get_movie(movie_id: int, db: AsyncSession = Depends(get_db)):
    query = (
        select(Movie)
        .where(Movie.id == movie_id)
        .options(
            selectinload(Movie.director),
            selectinload(Movie.genres),
            selectinload(Movie.actors)
        )
    )
    result = await db.execute(query)
    
    movie = result.unique().scalar_one_or_none()
    
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")

    return movie

@router.post("/", response_model=MovieSchema)
async def create_movie(movie_in: MovieCreate, db: AsyncSession = Depends(get_db)):
    # 1. Check if director exists
    director = await db.get(Director, movie_in.director_id)
    if not director:
        raise HTTPException(status_code=400, detail="Director not found")

    # 2. Create movie object (exclude relationship IDs for the initial constructor)
    movie_data = movie_in.model_dump(exclude={"genre_ids", "actor_ids"})
    db_movie = Movie(**movie_data)

    # 3. Fetch Genres
    if movie_in.genre_ids:
        genre_query = select(Genre).where(Genre.id.in_(movie_in.genre_ids))
        genre_res = await db.execute(genre_query)
        db_movie.genres = list(genre_res.scalars().all())

    # 4. Fetch Actors
    if movie_in.actor_ids:
        actor_query = select(Actor).where(Actor.id.in_(movie_in.actor_ids))
        actor_res = await db.execute(actor_query)
        db_movie.actors = list(actor_res.scalars().all())

    db.add(db_movie)
    await db.commit()
    await db.refresh(db_movie)
    return db_movie