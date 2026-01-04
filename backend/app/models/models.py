from datetime import date
from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey, Table
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

# Association tables
movie_genre = Table(
    "movie_genre",
    Base.metadata,
    Column("movie_id", Integer, ForeignKey("movies.id", ondelete="CASCADE"), primary_key=True),
    Column("genre_id", Integer, ForeignKey("genres.id", ondelete="CASCADE"), primary_key=True),
)

movie_actor = Table(
    "movie_actor",
    Base.metadata,
    Column("movie_id", Integer, ForeignKey("movies.id", ondelete="CASCADE"), primary_key=True),
    Column("actor_id", Integer, ForeignKey("actors.id", ondelete="CASCADE"), primary_key=True),
)


class Movie(Base):
    __tablename__ = "movies"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String, index=True)
    description: Mapped[str] = mapped_column(String)
    release_year: Mapped[int] = mapped_column(Integer)
    rating: Mapped[float] = mapped_column(Float)
    duration_minutes: Mapped[int] = mapped_column(Integer)
    
    # ADDED: Poster URL column (nullable allows existing data to not crash, though we will seed it)
    poster_url: Mapped[str] = mapped_column(String, nullable=True)
    
    director_id: Mapped[int] = mapped_column(ForeignKey("directors.id"))

    # Relationships
    director: Mapped["Director"] = relationship("Director", back_populates="movies")
    genres: Mapped[list["Genre"]] = relationship("Genre", secondary=movie_genre, back_populates="movies")
    actors: Mapped[list["Actor"]] = relationship("Actor", secondary=movie_actor, back_populates="movies")


class Director(Base):
    __tablename__ = "directors"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, index=True)
    bio: Mapped[str] = mapped_column(String)
    birth_date: Mapped[date] = mapped_column(Date)

    movies: Mapped[list["Movie"]] = relationship("Movie", back_populates="director")


class Actor(Base):
    __tablename__ = "actors"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, index=True)
    bio: Mapped[str] = mapped_column(String)
    birth_date: Mapped[date] = mapped_column(Date)

    movies: Mapped[list["Movie"]] = relationship("Movie", secondary=movie_actor, back_populates="actors")


class Genre(Base):
    __tablename__ = "genres"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, unique=True, index=True)

    movies: Mapped[list["Movie"]] = relationship("Movie", secondary=movie_genre, back_populates="genres")