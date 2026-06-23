import os
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent.parent
ML_DIR = BASE_DIR / "app" / "ml"
MODEL_DIR = ML_DIR / "saved_models"

# Create directories if they don't exist
MODEL_DIR.mkdir(parents=True, exist_ok=True)

class Settings:
    PROJECT_NAME: str = "LifeOS AI"
    API_V1_STR: str = "/api/v1"
    
    BASE_DIR: Path = BASE_DIR
    MODEL_DIR: Path = MODEL_DIR
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database
    POSTGRES_SERVER: str = os.getenv("POSTGRES_SERVER", "localhost")
    POSTGRES_USER: str = os.getenv("POSTGRES_USER", "postgres")
    POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "postgres")
    POSTGRES_DB: str = os.getenv("POSTGRES_DB", "lifeos")
    POSTGRES_PORT: str = os.getenv("POSTGRES_PORT", "5432")
    
    @property
    def DATABASE_URL(self) -> str:
        env_url = os.getenv("DATABASE_URL")
        if env_url:
            if env_url.startswith("sqlite:///"):
                db_path = env_url[len("sqlite:///"):].replace("/", os.sep)
                if not os.path.isabs(db_path) or db_path.startswith("."):
                    if db_path.startswith(f".{os.sep}"):
                        db_path = db_path[2:]
                    elif db_path.startswith("."):
                        db_path = db_path[1:]
                    return f"sqlite:///{ (BASE_DIR / db_path).as_posix() }"
            return env_url
        
        # Default fallback to local SQLite database in BASE_DIR
        return f"sqlite:///{BASE_DIR.as_posix()}/lifeos.db"

settings = Settings()
