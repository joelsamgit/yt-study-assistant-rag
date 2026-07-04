import shutil
from pathlib import Path
from langchain_community.vectorstores import FAISS
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.config.settings import settings
from app.embeddings.manager import EmbeddingsManager
from app.services.transcript_service import TranscriptService

class VectorStoreManager:
    @staticmethod
    def get_vectorstore_path(video_id: str) -> Path:
        return settings.VECTORSTORE_CACHE_DIR / video_id

    @classmethod
    def get_vectorstore(cls, video_id: str) -> FAISS:
        """
        Retrieves the FAISS vector store for a video.
        If it exists in the cache, it is loaded from disk.
        Otherwise, a new vector store is built, cached, and returned.
        """
        db_path = cls.get_vectorstore_path(video_id)
        embeddings = EmbeddingsManager.get_embeddings()

        # Check if FAISS index files exist in directory
        if db_path.exists() and (db_path / "index.faiss").exists():
            return FAISS.load_local(
                folder_path=str(db_path),
                embeddings=embeddings,
                allow_dangerous_deserialization=True
            )

        # Build new vector store
        documents = TranscriptService.get_transcript_documents(video_id)
        if not documents:
            raise ValueError(f"No documents were extracted from transcript for video {video_id}.")

        # Split documents using RecursiveCharacterTextSplitter
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=50,
            separators=["\n\n", "\n", " ", ""]
        )
        split_docs = splitter.split_documents(documents)

        # Create FAISS DB
        db = FAISS.from_documents(split_docs, embeddings)
        
        # Save to local cache
        db.save_local(folder_path=str(db_path))
        
        return db

    @classmethod
    def delete_vectorstore(cls, video_id: str) -> bool:
        """
        Deletes the cached vector store and transcript files for a specific video ID.
        """
        db_path = cls.get_vectorstore_path(video_id)
        transcript_path = TranscriptService.get_transcript_cache_path(video_id)
        
        deleted = False
        if db_path.exists():
            shutil.rmtree(db_path)
            deleted = True
        if transcript_path.exists():
            transcript_path.unlink()
            deleted = True
            
        return deleted
