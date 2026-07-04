import json
from datetime import datetime
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from app.config.settings import settings
from app.utils.youtube import extract_video_id, get_video_info
from app.vectorstore.manager import VectorStoreManager
from app.chains.rag_chain import RAGChainService

router = APIRouter()

# --- Request & Response Models ---

class ProcessVideoRequest(BaseModel):
    url: str = Field(..., description="The full YouTube video URL to process")

class VideoMetadata(BaseModel):
    video_id: str
    title: str
    thumbnail_url: str
    author_name: str
    video_url: str
    processed_at: str

class ChatRequest(BaseModel):
    video_id: str = Field(..., description="The processed 11-char YouTube video ID")
    question: str = Field(..., description="The question to ask about the video transcript")

class ChatSource(BaseModel):
    text: str
    timestamp: int
    url: str
    score: float

class ChatResponse(BaseModel):
    answer: str
    sources: List[ChatSource]
    confidence: float

class ActionRequest(BaseModel):
    video_id: str = Field(..., description="The processed 11-char YouTube video ID")

class TextResponse(BaseModel):
    content: str

# --- Helper Functions for History Storage ---

def load_history() -> List[Dict[str, Any]]:
    """Loads the history log from a local JSON file."""
    history_file = settings.HISTORY_FILE
    if not history_file.exists():
        return []
    try:
        with open(history_file, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []

def save_history(history: List[Dict[str, Any]]) -> None:
    """Saves the history log to a local JSON file."""
    settings.HISTORY_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(settings.HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(history, f, ensure_ascii=False, indent=2)

# --- Routes ---

@router.get("/health", tags=["Health"], response_model=Dict[str, str])
async def health_check():
    """Returns the operational status of the service."""
    return {"status": "ok", "message": "Service is healthy and running"}

@router.post("/process-video", tags=["Video Processing"], response_model=VideoMetadata)
async def process_video(payload: ProcessVideoRequest):
    """
    Validates a YouTube URL, retrieves its title/thumbnail, fetches its transcript,
    splits/embeds the content, and creates/saves a FAISS index.
    Registers the video in the local history cache.
    """
    try:
        video_id = extract_video_id(payload.url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    try:
        # Fetch metadata (title, author, thumbnail)
        info = get_video_info(video_id)
        
        # Build Vector Store (also handles transcript fetching and caching internally)
        # This will raise ValueError if transcript fetching fails.
        VectorStoreManager.get_vectorstore(video_id)
        
        # Update history
        history = load_history()
        # Check if already in history, if so, update processed_at
        existing_idx = next((i for i, item in enumerate(history) if item["video_id"] == video_id), None)
        
        metadata = {
            "video_id": video_id,
            "title": info["title"],
            "thumbnail_url": info["thumbnail_url"],
            "author_name": info["author_name"],
            "video_url": info["video_url"],
            "processed_at": datetime.now().isoformat()
        }
        
        if existing_idx is not None:
            history[existing_idx] = metadata
        else:
            history.insert(0, metadata)
            
        save_history(history)
        
        return VideoMetadata(**metadata)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process video: {str(e)}")

@router.post("/chat", tags=["AI Pipeline"], response_model=ChatResponse)
async def chat(payload: ChatRequest):
    """
    Retrieves chunks matching the question from the video vector store,
    prompts the Hugging Face model, and generates a context-bounded response.
    """
    if not payload.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
        
    try:
        result = RAGChainService.answer_question(payload.video_id, payload.question)
        return ChatResponse(**result)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Video has not been processed yet. Run /process-video first.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error running chat: {str(e)}")

@router.post("/summarize", tags=["AI Capabilities"], response_model=TextResponse)
async def summarize(payload: ActionRequest):
    """
    Generates a high-level overview and bulleted key takeaways from the video transcript.
    """
    try:
        summary = RAGChainService.generate_summary(payload.video_id)
        return TextResponse(content=summary)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Video has not been processed yet. Run /process-video first.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating summary: {str(e)}")

@router.post("/notes", tags=["AI Capabilities"], response_model=TextResponse)
async def get_notes(payload: ActionRequest):
    """
    Generates structured learning notes, covering main topics, core concepts, and tools/tech referenced.
    """
    try:
        notes = RAGChainService.generate_notes(payload.video_id)
        return TextResponse(content=notes)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Video has not been processed yet. Run /process-video first.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating study notes: {str(e)}")

@router.post("/quiz", tags=["AI Capabilities"], response_model=TextResponse)
async def get_quiz(payload: ActionRequest):
    """
    Generates an interactive quiz based on the video context containing MCQs and comprehension questions.
    """
    try:
        quiz = RAGChainService.generate_quiz(payload.video_id)
        return TextResponse(content=quiz)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Video has not been processed yet. Run /process-video first.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating quiz: {str(e)}")

@router.get("/history", tags=["History Management"], response_model=List[VideoMetadata])
async def get_history():
    """
    Returns a history list of all processed YouTube videos.
    """
    return [VideoMetadata(**item) for item in load_history()]

@router.delete("/history", tags=["History Management"], response_model=Dict[str, str])
async def delete_history(video_id: Optional[str] = Query(None, description="Specific video ID to remove from history")):
    """
    Clears the history. If video_id is supplied, deletes only that video's history, transcript, and vector store cache.
    Otherwise, wipes all history and cache data.
    """
    try:
        history = load_history()
        
        if video_id:
            # Delete single video files
            VectorStoreManager.delete_vectorstore(video_id)
            history = [item for item in history if item["video_id"] != video_id]
            save_history(history)
            return {"status": "success", "message": f"Successfully deleted video cache for ID {video_id}."}
        else:
            # Delete all history and files
            for item in history:
                VectorStoreManager.delete_vectorstore(item["video_id"])
            save_history([])
            return {"status": "success", "message": "Successfully cleared all video caches and history logs."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to clear history: {str(e)}")
