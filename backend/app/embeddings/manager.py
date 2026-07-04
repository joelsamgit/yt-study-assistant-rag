import torch
from langchain_huggingface import HuggingFaceEmbeddings
from app.config.settings import settings

class EmbeddingsManager:
    _instance = None

    @classmethod
    def get_embeddings(cls) -> HuggingFaceEmbeddings:
        """
        Singleton retrieval of HuggingFaceEmbeddings.
        Automatically runs on CUDA GPU if available.
        """
        if cls._instance is None:
            device = "cuda" if torch.cuda.is_available() else "cpu"
            cls._instance = HuggingFaceEmbeddings(
                model_name=settings.EMBEDDING_MODEL_NAME,
                model_kwargs={"device": device},
                encode_kwargs={"normalize_embeddings": True}
            )
        return cls._instance
