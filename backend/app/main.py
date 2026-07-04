import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parent.parent))

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings
from app.routers.endpoints import router as api_router


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API service for processing YouTube URLs and running RAG pipelines over transcripts.",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(api_router)

@app.on_event("startup")
async def startup_event():
    print(f"==================================================")
    print(f" Starting {settings.PROJECT_NAME}")
    print(f" Embedding Model: {settings.EMBEDDING_MODEL_NAME}")
    print(f" LLM Model: {settings.LLM_MODEL_NAME}")
    print(f" Local Cache Dir: {settings.CACHE_DIR.resolve()}")
    print(f" Hugging Face Token Available: {settings.HUGGINGFACEHUB_API_TOKEN is not None}")
    print(f"==================================================")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
