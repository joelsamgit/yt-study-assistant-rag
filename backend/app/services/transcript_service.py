import json
from pathlib import Path
from typing import List, Dict, Any
from youtube_transcript_api import YouTubeTranscriptApi
from langchain_core.documents import Document
from app.config.settings import settings

class TranscriptService:
    @staticmethod
    def get_transcript_cache_path(video_id: str) -> Path:
        return settings.TRANSCRIPT_CACHE_DIR / f"{video_id}.json"

    @classmethod
    def fetch_raw_transcript(cls, video_id: str) -> List[Dict[str, Any]]:
        """
        Fetches the raw transcript from YouTube with fallback settings.
        Caches it locally in JSON format.
        """
        cache_path = cls.get_transcript_cache_path(video_id)
        if cache_path.exists():
            with open(cache_path, "r", encoding="utf-8") as f:
                return json.load(f)

        try:
            api = YouTubeTranscriptApi()
            # Attempt to list transcripts to select english (manual or generated)
            transcript_list = api.list(video_id)
            try:
                # Prefer english manual transcript
                transcript = transcript_list.find_transcript(["en"])
            except Exception:
                try:
                    # Fallback to english auto-generated
                    transcript = transcript_list.find_generated_transcript(["en"])
                except Exception:
                    # Fallback to any manual or auto transcript
                    transcript = next(iter(transcript_list))
            
            raw_data = transcript.fetch().to_raw_data()
        except Exception:
            # Final fallback to standard fetch call
            try:
                raw_data = api.fetch(video_id).to_raw_data()
            except Exception as e:
                raise ValueError(
                    f"Could not retrieve transcripts for video ID {video_id}. "
                    f"It might have captions disabled, be private, or restrict API access."
                )

        # Cache the fetched raw transcript
        with open(cache_path, "w", encoding="utf-8") as f:
            json.dump(raw_data, f, ensure_ascii=False, indent=2)

        return raw_data

    @classmethod
    def get_transcript_documents(cls, video_id: str, target_length: int = 400) -> List[Document]:
        """
        Loads the raw transcript, groups close segments to build context blocks,
        and returns a list of LangChain Document objects with timestamp metadata.
        """
        raw_segments = cls.fetch_raw_transcript(video_id)
        
        merged_chunks = []
        current_chunk_text = []
        current_len = 0
        current_start = None
        
        for seg in raw_segments:
            text = seg.get("text", "").strip()
            if not text:
                continue
            
            # Clean up escape codes or double spaces in text
            text = text.replace("\n", " ").replace("\r", " ")
            text = " ".join(text.split())
            
            if current_start is None:
                current_start = seg.get("start", 0.0)
                
            current_chunk_text.append(text)
            current_len += len(text) + 1
            
            if current_len >= target_length:
                merged_chunks.append({
                    "text": " ".join(current_chunk_text),
                    "start": current_start
                })
                current_chunk_text = []
                current_len = 0
                current_start = None
                
        if current_chunk_text:
            merged_chunks.append({
                "text": " ".join(current_chunk_text),
                "start": current_start or 0.0
            })
            
        documents = []
        for chunk in merged_chunks:
            start_sec = int(chunk["start"])
            # Format source URL with timestamp query parameter
            source_url = f"https://www.youtube.com/watch?v={video_id}&t={start_sec}s"
            documents.append(
                Document(
                    page_content=chunk["text"],
                    metadata={
                        "source": source_url,
                        "start_time": start_sec,
                        "video_id": video_id
                    }
                )
            )
            
        return documents
