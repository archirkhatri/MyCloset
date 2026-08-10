from typing import List
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "My Closet"
    
    # Database connection URL
    DATABASE_URL: str = Field(default="postgresql://postgres:postgres@localhost:5432/my_closet")
    
    # Supabase project URL (used to fetch JWKS for ES256 token verification)
    SUPABASE_URL: str = Field(default="https://your-project-ref.supabase.co")

    # Supabase JWT Secret — fallback for HS256 tokens (older projects)
    SUPABASE_JWT_SECRET: str = Field(default="change-me-in-production-very-secret-key-1234567890")
    
    # CORS Origins (Vite frontend defaults, etc.)
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

settings = Settings()
