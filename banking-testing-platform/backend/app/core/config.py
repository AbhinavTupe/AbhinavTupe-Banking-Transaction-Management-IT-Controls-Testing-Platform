from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_DIR = Path(__file__).resolve().parents[3]
DATABASE_DIR = ROOT_DIR / "database"
DATABASE_DIR.mkdir(parents=True, exist_ok=True)


class Settings(BaseSettings):
    app_name: str = "Banking Transaction Management & IT Controls Testing Platform"
    database_url: str = f"sqlite:///{DATABASE_DIR / 'banking_platform.db'}"
    jwt_secret_key: str = "change-this-secret-for-production-use"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    duplicate_transfer_window_seconds: int = 120
    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
