import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.pool import StaticPool
from datetime import date

from app.main import app
from app.core.database import get_db
from app.models.models import Base, Director, Movie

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
    """Fresh database for every test."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with TestingSessionLocal() as session:
        yield session
        await session.close()
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.fixture(scope="function")
async def client(db_session):
    """Dependency override for get_db."""
    async def override_get_db():
        yield db_session
    
    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()

# --- Tests ---

@pytest.mark.asyncio
async def test_create_director(client):
    """Test POST /directors/ - Create a director."""
    payload = {
        "name": "Quentin Tarantino",
        "bio": "Legendary filmmaker",
        "birth_date": "1963-03-27"
    }
    response = await client.post("/directors/", json=payload)
    
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Quentin Tarantino"
    assert "id" in data

@pytest.mark.asyncio
async def test_get_director_by_id_with_movies(client, db_session: AsyncSession):
    """Test GET /directors/{id} - Ensure it returns the director and their movies."""
    # 1. Manually seed a director and a movie
    director = Director(
        name="Christopher Nolan", 
        bio="Visionary", 
        birth_date=date(1970, 7, 30)
    )
    db_session.add(director)
    await db_session.flush() # Get director.id

    movie = Movie(
        title="Inception",
        description="Dreaming",
        release_year=2010,
        rating=8.8,
        duration_minutes=148,
        director_id=director.id
    )
    db_session.add(movie)
    await db_session.commit()

    # 2. Call API
    response = await client.get(f"/directors/{director.id}")
    
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Christopher Nolan"
    # Ensure the 'movies' list is populated (selectinload check)
    assert len(data["movies"]) == 1
    assert data["movies"][0]["title"] == "Inception"

@pytest.mark.asyncio
async def test_get_directors_list(client, db_session: AsyncSession):
    """Test GET /directors/ - List all directors."""
    db_session.add_all([
        Director(name="Director A", bio="Bio A", birth_date=date(1980, 1, 1)),
        Director(name="Director B", bio="Bio B", birth_date=date(1990, 1, 1))
    ])
    await db_session.commit()

    response = await client.get("/directors/")
    assert response.status_code == 200
    assert len(response.json()) == 2

@pytest.mark.asyncio
async def test_get_director_not_found(client):
    """Test GET /directors/{id} - 404 for invalid ID."""
    response = await client.get("/directors/999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Director not found"