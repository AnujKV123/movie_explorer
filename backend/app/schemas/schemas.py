from pydantic import BaseModel, ConfigDict, Field
from typing import List, Optional
from datetime import date

# --- Base Schemas ---

class GenreBase(BaseModel):
    name: str

class GenreCreate(GenreBase):
    pass

class Genre(GenreBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# --- Actor Schemas ---

class ActorBase(BaseModel):
    name: str
    bio: str
    birth_date: date

class ActorCreate(ActorBase):
    pass

class Actor(ActorBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# --- Director Schemas ---

class DirectorBase(BaseModel):
    name: str
    bio: str
    birth_date: date

class DirectorCreate(DirectorBase):
    pass

class Director(DirectorBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# --- Movie Schemas ---

class MovieBase(BaseModel):
    title: str
    description: str
    release_year: int
    rating: float
    duration_minutes: int
    # ADDED: Poster URL field
    poster_url: Optional[str] = None

class MovieCreate(MovieBase):
    director_id: int
    genre_ids: List[int] = []
    actor_ids: List[int] = []

class Movie(MovieBase):
    id: int
    director_id: int
    model_config = ConfigDict(from_attributes=True)

# --- Response Schemas ---

class MovieShort(BaseModel):
    """Simplified Movie view to prevent deep nesting loops"""
    id: int
    title: str
    release_year: int
    poster_url: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)

class MovieResponse(MovieBase):
    id: int
    director: Director 
    genres: List[Genre]
    actors: List[Actor]
    model_config = ConfigDict(from_attributes=True)

class DirectorResponse(DirectorBase):
    id: int
    movies: List[MovieShort] 
    model_config = ConfigDict(from_attributes=True)

class ActorResponse(ActorBase):
    id: int
    movies: List[MovieShort]
    model_config = ConfigDict(from_attributes=True)

# --- Filtering/Query Parameters ---

class MovieFilter(BaseModel):
    genre_id: Optional[int] = None
    director_id: Optional[int] = None
    actor_id: Optional[int] = None
    search: Optional[str] = None
    release_year: Optional[int] = None
    skip: int = Field(default=0, ge=0)
    limit: int = Field(default=10, le=100)