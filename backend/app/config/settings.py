import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI YouTube Learning Assistant"
    
    # Paths
    BASE_DIR: Path = Path(__file__).resolve().parent.parent.parent
    CACHE_DIR: Path = BASE_DIR / "data"
    
    # Cache Subdirectories
    @property
    def TRANSCRIPT_CACHE_DIR(self) -> Path:
        return self.CACHE_DIR / "transcripts"
        
    @property
    def VECTORSTORE_CACHE_DIR(self) -> Path:
        return self.CACHE_DIR / "vectorstores"
        
    @property
    def HISTORY_FILE(self) -> Path:
        return self.CACHE_DIR / "history.json"
    
    # Models
    EMBEDDING_MODEL_NAME: str = "sentence-transformers/all-MiniLM-L6-v2"
    LLM_MODEL_NAME: str = "google/flan-t5-base"
    
    # Hugging Face API Token (optional, triggers Serverless Inference API)
    HUGGINGFACEHUB_API_TOKEN: str | None = None
    
    # Groq Settings (optional, triggers Groq Inference)
    GROQ_API_KEY: str | None = None
    GROQ_MODEL_NAME: str = "llama-3.1-8b-instant"
    
    # CORS Origins
    CORS_ORIGINS: list[str] = ["*"]
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()

# Ensure directories exist
settings.TRANSCRIPT_CACHE_DIR.mkdir(parents=True, exist_ok=True)
settings.VECTORSTORE_CACHE_DIR.mkdir(parents=True, exist_ok=True)
