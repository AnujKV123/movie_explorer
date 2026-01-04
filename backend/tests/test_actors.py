import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.pool import StaticPool
from datetime import date

from app.main import app
from app.core.database import get_db
from app.models.models import Base, Actor, Movie, Director

# --- Database Setup for Testing ---
TEST_DATABASE_URL = "sqlite+asyncpg:///:memory:"

engine = create_async_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = async_sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
async def db_session():
    """Create fresh database tables for every test."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with TestingSessionLocal() as session:
        yield session
        await session.close()
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.fixture(scope="function")
async def client(db_session):
    """Override get_db dependency."""
    async def override_get_db():
        yield db_session
    
    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()

# --- Test Cases ---

@pytest.mark.asyncio
async def test_create_actor(client):
    """Test POST /actors/ - Create a new actor."""
    payload = {
        "name": "Cillian Murphy",
        "bio": "Irish actor",
        "birth_date": "1976-05-25"
    }
    response = await client.post("/actors/", json=payload)
    
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Cillian Murphy"
    assert "id" in data

@pytest.mark.asyncio
async def test_get_actor_by_id_with_movies(client, db_session: AsyncSession):
    """Test GET /actors/{id} - Ensure many-to-many movie relationship works."""
    # 1. Setup: Need a Director (FK requirement), a Movie, and an Actor
    director = Director(name="Christopher Nolan", bio="Director", birth_date=date(1970, 7, 30))
    db_session.add(director)
    await db_session.flush()

    actor = Actor(name="Tom Hardy", bio="English actor", birth_date=date(1977, 9, 15))
    movie = Movie(
        title="Dunkirk",
        description="WW2 Evacuation",
        release_year=2017,
        rating=7.8,
        duration_minutes=106,
        director_id=director.id
    )
    
    # Associate actor with movie (Many-to-Many)
    actor.movies.append(movie)
    db_session.add(actor)
    await db_session.commit()

    # 2. Test API
    response = await client.get(f"/actors/{actor.id}")
    
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Tom Hardy"
    assert len(data["movies"]) == 1
    assert data["movies"][0]["title"] == "Dunkirk"

@pytest.mark.asyncio
async def test_get_actors_list(client, db_session: AsyncSession):
    """Test GET /actors/ - Retrieve all actors."""
    db_session.add_all([
        Actor(name="Actor A", bio="Bio A", birth_date=date(1980, 1, 1)),
        Actor(name="Actor B", bio="Bio B", birth_date=date(1985, 5, 5))
    ])
    await db_session.commit()

    response = await client.get("/actors/")
    assert response.status_code == 200
    assert len(response.json()) >= 2

@pytest.mark.asyncio
async def test_get_actor_not_found(client):
    """Test GET /actors/{id} - Return 404 for non-existent actor."""
    response = await client.get("/actors/9999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Actor not found"

@pytest.mark.asyncio
async def test_create_actor_invalid_date(client):
    """Test POST /actors/ - Validate date format error handling."""
    payload = {
        "name": "Invalid Date Actor",
        "bio": "Bio",
        "birth_date": "not-a-date"
    }
    response = await client.post("/actors/", json=payload)
    assert response.status_code == 422 # Pydantic validation error