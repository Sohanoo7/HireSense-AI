from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "HireSense AI"
    app_env: str = "development"
    debug: bool = True
    database_url: str = "sqlite:///./hiresense.db"
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    secret_key: str = "change-me-in-production"
    access_token_expire_minutes: int = 720
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    max_upload_size_mb: int = 10
    upload_dir: str = "uploads"
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

settings = Settings()
if settings.app_env.lower() == "production":
    if settings.secret_key == "change-me-in-production" or len(settings.secret_key) < 32:
        raise RuntimeError("A strong SECRET_KEY is required in production.")
    if not settings.cors_origins.strip() or "*" in {origin.strip() for origin in settings.cors_origins.split(",")}:
        raise RuntimeError("Wildcard origins are not allowed in production.")
