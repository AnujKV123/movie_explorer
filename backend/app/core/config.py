from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # Default to 'db' (Docker service name) instead of 'localhost'
    database_url: str = "postgresql+asyncpg://user:password@db/movie_explorer"
    secret_key: str = "your-secret-key"
    debug: bool = True

    # Modern Pydantic V2 configuration
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()