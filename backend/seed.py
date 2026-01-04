import asyncio
from datetime import date
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker

from app.core.config import settings
from app.models.models import Base, Genre, Actor, Director, Movie

async def seed_database():
    engine = create_async_engine(settings.database_url, echo=True)
    async_session = async_sessionmaker(engine, expire_on_commit=False)

    async with engine.begin() as conn:
        # NOTE: If you just added the poster_url column, existing tables might need 
        # to be dropped to apply the change unless you use Alembic migrations.
        # For development, we drop and recreate to ensure the new schema is applied.
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as session:
        # 1. Check if data exists (Redundant if we drop_all above, but good for safety)
        movie_check = await session.execute(select(Movie).limit(1))
        if movie_check.scalars().first():
            print("Database already contains data. Skipping seed.")
            return

        # 2. Create Lookup Data
        genres = [Genre(name="Action"), Genre(name="Comedy"), Genre(name="Drama"), Genre(name="Sci-Fi")]
        actors = [
            Actor(name="Leonardo DiCaprio", bio="Famous actor", birth_date=date(1974, 11, 11)),
            Actor(name="Scarlett Johansson", bio="Talented actress", birth_date=date(1984, 11, 22)),
            Actor(name="Tom Hanks", bio="Legendary actor", birth_date=date(1956, 7, 9)),
            Actor(name="Emma Watson", bio="Harry Potter star", birth_date=date(1990, 4, 15)),
            Actor(name="Denzel Washington", bio="Award-winning actor", birth_date=date(1954, 12, 28)),
        ]
        directors = [
            Director(name="Christopher Nolan", bio="Visionary director", birth_date=date(1970, 7, 30)),
            Director(name="Steven Spielberg", bio="Master filmmaker", birth_date=date(1946, 12, 18)),
            Director(name="Quentin Tarantino", bio="Iconic director", birth_date=date(1963, 3, 27)),
        ]
        
        session.add_all(genres + actors + directors)
        await session.flush()

        # 3. Create Movies with Poster URLs
        movies_list = [
            Movie(
                title="Inception", 
                description="A mind-bending thriller", 
                release_year=2010, 
                rating=8.8, 
                duration_minutes=148, 
                director=directors[0],
                poster_url="https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg"
            ),
            Movie(
                title="The Shawshank Redemption", 
                description="A story of hope", 
                release_year=1994, 
                rating=9.3, 
                duration_minutes=142, 
                director=directors[1],
                poster_url="https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg"
            ),
            Movie(
                title="Pulp Fiction", 
                description="Non-linear storytelling", 
                release_year=1994, 
                rating=8.9, 
                duration_minutes=154, 
                director=directors[2],
                poster_url="https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg"
            ),
            Movie(
                title="The Dark Knight", 
                description="Batman fights crime", 
                release_year=2008, 
                rating=9.0, 
                duration_minutes=152, 
                director=directors[0],
                poster_url="https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg"
            ),
            Movie(
                title="Forrest Gump", 
                description="Life is like a box of chocolates", 
                release_year=1994, 
                rating=8.8, 
                duration_minutes=142, 
                director=directors[1],
                poster_url="https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg"
            ),
            Movie(
                title="Interstellar", 
                description="Space exploration", 
                release_year=2014, 
                rating=8.6, 
                duration_minutes=169, 
                director=directors[0],
                poster_url="https://image.tmdb.org/t/p/w500/gEU2QniL6E8ahDaNBk95WVEka21.jpg"
            ),
            Movie(
                title="Kill Bill: Vol. 1", 
                description="Revenge story", 
                release_year=2003, 
                rating=8.1, 
                duration_minutes=111, 
                director=directors[2],
                poster_url="https://image.tmdb.org/t/p/w500/v7TaX8kXMXs5yGGxuzLX7APQTAd.jpg"
            ),
            Movie(
                title="Schindler's List", 
                description="Historical drama", 
                release_year=1993, 
                rating=8.9, 
                duration_minutes=195, 
                director=directors[1],
                poster_url="https://image.tmdb.org/t/p/w500/sF1U4EUQS8YHUYjNl3pTXMYjkYB.jpg"
            ),
            Movie(
                title="Django Unchained", 
                description="Western revenge", 
                release_year=2012, 
                rating=8.4, 
                duration_minutes=165, 
                director=directors[2],
                poster_url="https://image.tmdb.org/t/p/w500/7oWY8VDWW7thTzWh3OKQTFZrmN5.jpg"
            ),
            Movie(
                title="The Revenant", 
                description="Survival story", 
                release_year=2015, 
                rating=8.0, 
                duration_minutes=156, 
                director=directors[0],
                poster_url="https://image.tmdb.org/t/p/w500/ji3ecJphATlguKMxdCTOqVzX1vC.jpg"
            ),
        ]
        session.add_all(movies_list)
        await session.commit() 

        # 4. FETCH MOVIES WITH RELATIONSHIPS LOADED
        result = await session.execute(
            select(Movie).options(selectinload(Movie.genres), selectinload(Movie.actors)).order_by(Movie.id)
        )
        db_movies = result.scalars().all()

        # 5. Associate Many-to-Many Relationships
        # Ensure indices match the genre list: 0=Action, 1=Comedy, 2=Drama, 3=Sci-Fi
        
        # Inception (Sci-Fi, Action)
        db_movies[0].genres.extend([genres[3], genres[0]])
        db_movies[0].actors.append(actors[0])
        
        # Shawshank (Drama)
        db_movies[1].genres.append(genres[2])
        db_movies[1].actors.append(actors[2])
        
        # Pulp Fiction (Drama, Action)
        db_movies[2].genres.extend([genres[2], genres[0]])
        db_movies[2].actors.extend([actors[1], actors[4]])
        
        # Dark Knight (Action, Drama)
        db_movies[3].genres.extend([genres[0], genres[2]])
        db_movies[3].actors.append(actors[0])
        
        # Forrest Gump (Drama, Comedy)
        db_movies[4].genres.extend([genres[2], genres[1]])
        db_movies[4].actors.append(actors[2])
        
        # Interstellar (Sci-Fi, Drama)
        db_movies[5].genres.extend([genres[3], genres[2]])
        db_movies[5].actors.append(actors[0])
        
        # Kill Bill (Action)
        db_movies[6].genres.append(genres[0])
        db_movies[6].actors.append(actors[1])
        
        # Schindler's List (Drama)
        db_movies[7].genres.append(genres[2])
        db_movies[7].actors.append(actors[2])
        
        # Django (Action, Drama)
        db_movies[8].genres.extend([genres[0], genres[2]])
        db_movies[8].actors.extend([actors[0], actors[4]])
        
        # Revenant (Drama)
        db_movies[9].genres.append(genres[2])
        db_movies[9].actors.append(actors[0])

        await session.commit()
        print("Database seeded successfully with poster URLs!")

if __name__ == "__main__":
    asyncio.run(seed_database())