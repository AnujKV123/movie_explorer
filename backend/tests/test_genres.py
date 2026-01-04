import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.core.database import get_db
from app.models.models import Base, Genre

# --- Database Setup for Testing ---
# Using sqlite+asyncpg for an in-memory test database
TEST_DATABASE_URL = "sqlite+asyncpg:///:memory:"

engine = create_async_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = async_sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
async def db_session():
    """Create fresh database tables for every test case."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with TestingSessionLocal() as session:
        yield session
        await session.close()
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.fixture(scope="function")
async def client(db_session):
    """Override get_db dependency to use the test database session."""
    async def override_get_db():
        yield db_session
    
    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()

# --- Tests ---

@pytest.mark.asyncio
async def test_create_genre(client):
    """Test POST /genres/ - Successfully create a new genre."""
    payload = {"name": "Horror"}
    response = await client.post("/genres/", json=payload)
    
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Horror"
    assert "id" in data

@pytest.mark.asyncio
async def test_get_genres_empty(client):
    """Test GET /genres/ - Return empty list when no genres exist."""
    response = await client.get("/genres/")
    
    assert response.status_code == 200
    assert response.json() == []

@pytest.mark.asyncio
async def test_get_genres_populated(client, db_session: AsyncSession):
    """Test GET /genres/ - Return list of genres after insertion."""
    # Seed data directly via DB session
    genre1 = Genre(name="Action")
    genre2 = Genre(name="Comedy")
    db_session.add_all([genre1, genre2])
    await db_session.commit()

    response = await client.get("/genres/")
    
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    names = [item["name"] for item in data]
    assert "Action" in names
    assert "Comedy" in names

@pytest.mark.asyncio
async def test_create_genre_missing_data(client):
    """Test POST /genres/ - Return 422 if payload is invalid."""
    payload = {} # Missing 'name'
    response = await client.post("/genres/", json=payload)
    
    assert response.status_code == 422