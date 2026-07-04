from typing import Dict, Any, List
from app.config.settings import settings
from app.models.llm_manager import LLMManager
from app.vectorstore.manager import VectorStoreManager
from app.services.transcript_service import TranscriptService
from app.prompts.templates import QA_PROMPT, SUMMARY_PROMPT, NOTES_PROMPT, QUIZ_PROMPT

class RAGChainService:
    @classmethod
    def answer_question(cls, video_id: str, question: str) -> Dict[str, Any]:
        """
        Executes a RAG query:
        1. Retrieves the most relevant chunks from FAISS vector store.
        2. Formulates the QA prompt.
        3. Invokes the LLM to get the final response.
        4. Calculates confidence score and returns sources.
        """
        db = VectorStoreManager.get_vectorstore(video_id)
        llm = LLMManager.get_llm()

        # Retrieve the 4 most relevant chunks
        docs_with_scores = db.similarity_search_with_score(question, k=4)
        
        if not docs_with_scores:
            return {
                "answer": "I couldn't find this information in the uploaded video's transcript.",
                "sources": [],
                "confidence": 0.0
            }

        # Build context string
        context_blocks = []
        sources = []
        similarities = []

        for doc, score in docs_with_scores:
            context_blocks.append(doc.page_content)
            
            # FAISS returns L2 distance. Cosine similarity = 1 - (distance / 2)
            similarity = 1.0 - (float(score) / 2.0)
            similarity = max(0.0, min(1.0, similarity))
            similarities.append(similarity)
            
            sources.append({
                "text": doc.page_content,
                "timestamp": doc.metadata.get("start_time", 0),
                "url": doc.metadata.get("source", ""),
                "score": round(similarity, 3)
            })

        context_str = "\n\n".join(context_blocks)
        
        # Format the QA Prompt
        prompt = QA_PROMPT.format(context=context_str, question=question)
        
        # Invoke LLM
        raw_answer = llm.invoke(prompt)
        
        # Clean answer string
        answer = raw_answer.strip()
        
        # Overall confidence score (average of retrieved chunk similarities)
        avg_confidence = sum(similarities) / len(similarities) if similarities else 0.0

        return {
            "answer": answer,
            "sources": sources,
            "confidence": round(avg_confidence, 3)
        }

    @classmethod
    def generate_summary(cls, video_id: str) -> str:
        """
        Generates a summary of the video transcript using a map-reduce style approach
        to respect the model's token limits.
        """
        documents = TranscriptService.get_transcript_documents(video_id)
        llm = LLMManager.get_llm()

        # If transcript is very short, run summary in one step
        full_text = " ".join([d.page_content for d in documents])
        if len(full_text) < 1200:
            prompt = SUMMARY_PROMPT.format(context=full_text)
            return llm.invoke(prompt).strip()

        # Otherwise, take a representative set of chunks across the video timeline
        # (up to 5 chunks to keep processing speed fast)
        step = max(1, len(documents) // 5)
        selected_docs = documents[::step][:5]
        
        chunk_summaries = []
        for doc in selected_docs:
            prompt = SUMMARY_PROMPT.format(context=doc.page_content)
            chunk_summary = llm.invoke(prompt).strip()
            if chunk_summary:
                chunk_summaries.append(chunk_summary)

        if not chunk_summaries:
            return "Unable to generate summary."

        # Reduce phase: Combine the chunk summaries
        combined_points = "\n- ".join(chunk_summaries)
        reduce_prompt = (
            f"Combine the following key points from a video transcript into a single structured summary "
            f"with a clear introduction and bullet points:\n\n- {combined_points}\n\nStructured Summary:"
        )
        return llm.invoke(reduce_prompt).strip()

    @classmethod
    def generate_notes(cls, video_id: str) -> str:
        """
        Generates study notes of the video transcript using a timeline-sampling approach.
        """
        documents = TranscriptService.get_transcript_documents(video_id)
        llm = LLMManager.get_llm()

        # Select 4 representative segments from the video
        step = max(1, len(documents) // 4)
        selected_docs = documents[::step][:4]

        chunk_notes = []
        for i, doc in enumerate(selected_docs):
            prompt = NOTES_PROMPT.format(context=doc.page_content)
            notes = llm.invoke(prompt).strip()
            if notes:
                chunk_notes.append(f"### Section {i+1}\n{notes}")

        if not chunk_notes:
            return "Unable to generate study notes."

        return "\n\n---\n\n".join(chunk_notes)

    @classmethod
    def generate_quiz(cls, video_id: str) -> str:
        """
        Generates a quiz to test comprehension of the video.
        """
        documents = TranscriptService.get_transcript_documents(video_id)
        llm = LLMManager.get_llm()

        # Pick 2 key segments to generate questions from
        step = max(1, len(documents) // 2)
        selected_docs = documents[::step][:2]

        quiz_parts = []
        for i, doc in enumerate(selected_docs):
            prompt = QUIZ_PROMPT.format(context=doc.page_content)
            part = llm.invoke(prompt).strip()
            if part:
                quiz_parts.append(f"### Quiz Part {i+1}\n{part}")

        if not quiz_parts:
            return "Unable to generate quiz."

        return "\n\n---\n\n".join(quiz_parts)
