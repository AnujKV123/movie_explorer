import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app  # Adjust based on your actual entry point
from app.core.database import get_db
from app.models.models import Base, Director, Genre, Actor

# --- Setup In-Memory Database for Testing ---
DATABASE_URL = "sqlite+asyncpg:///:memory:"

engine = create_async_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = async_sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
async def db_session():
    """Create a fresh database for each test."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with TestingSessionLocal() as session:
        yield session
        await session.close()
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.fixture(scope="function")
async def client(db_session):
    """Dependency override to use the testing session."""
    async def override_get_db():
        yield db_session
    
    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()

# --- Mock Data Fixture ---
@pytest.fixture
async def seed_data(db_session: AsyncSession):
    director = Director(name="Christopher Nolan", bio="Visionary", birth_date="1970-07-30")
    genre = Genre(name="Sci-Fi")
    actor = Actor(name="Leonardo DiCaprio", bio="Lead", birth_date="1974-11-11")
    
    db_session.add_all([director, genre, actor])
    await db_session.commit()
    return {"director_id": 1, "genre_id": 1, "actor_id": 1}

# --- Test Cases ---

@pytest.mark.asyncio
async def test_create_movie(client, seed_data):
    """Test creating a movie with relationships."""
    payload = {
        "title": "Inception",
        "description": "Dream within a dream",
        "release_year": 2010,
        "rating": 8.8,
        "duration_minutes": 148,
        "poster_url": "http://example.com/poster.jpg",
        "director_id": seed_data["director_id"],
        "genre_ids": [seed_data["genre_id"]],
        "actor_ids": [seed_data["actor_id"]]
    }
    response = await client.post("/movies/", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Inception"
    assert data["director_id"] == seed_data["director_id"]

@pytest.mark.asyncio
async def test_get_movies_filter_genre(client, seed_data):
    """Test that filtering by genre ID works correctly."""
    # First, create a movie
    await client.post("/movies/", json={
        "title": "Interstellar",
        "description": "Space travel",
        "release_year": 2014,
        "rating": 8.6,
        "duration_minutes": 169,
        "director_id": seed_data["director_id"],
        "genre_ids": [seed_data["genre_id"]]
    })
    
    # Filter by existing genre
    response = await client.get(f"/movies/?genre_id={seed_data['genre_id']}")
    assert response.status_code == 200
    assert len(response.json()) == 1
    
    # Filter by non-existent genre
    response = await client.get("/movies/?genre_id=999")
    assert response.status_code == 200
    assert len(response.json()) == 0

@pytest.mark.asyncio
async def test_get_single_movie_not_found(client):
    """Test 404 response for invalid movie ID."""
    response = await client.get("/movies/9999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Movie not found"

@pytest.mark.asyncio
async def test_create_movie_invalid_director(client):
    """Test error handling when director does not exist."""
    payload = {
        "title": "Fake Movie",
        "description": "No director",
        "release_year": 2023,
        "rating": 5.0,
        "duration_minutes": 90,
        "director_id": 999  # Non-existent
    }
    response = await client.post("/movies/", json=payload)
    assert response.status_code == 400
    assert "Director not found" in response.json()["detail"]