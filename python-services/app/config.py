"""Environment-driven configuration. Loaded once at import time."""
from __future__ import annotations

import os
from functools import lru_cache

from dotenv import load_dotenv

load_dotenv()


class Settings:
    host: str = os.getenv("HOST", "0.0.0.0")
    port: int = int(os.getenv("PORT", "8000"))
    env: str = os.getenv("ENV", "development")
    log_level: str = os.getenv("LOG_LEVEL", "info")
    cors_origins: list[str] = [
        o.strip()
        for o in os.getenv(
            "CORS_ORIGINS", "http://localhost:5000,http://localhost:5173"
        ).split(",")
        if o.strip()
    ]

    @property
    def is_prod(self) -> bool:
        return self.env.lower() == "production"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
