from langchain_core.prompts import PromptTemplate

# Prompt for general RAG Q&A
QA_TEMPLATE = """You are a helpful AI assistant. Answer the user's question using ONLY the provided YouTube transcript context. 
If the information is not present in the context, answer EXACTLY with: "I couldn't find this information in the uploaded video's transcript."
Do not make up facts, URLs, or external information. Keep your answers clear, concise, and structured.

Context:
{context}

Question: {question}

Answer:"""

QA_PROMPT = PromptTemplate(
    template=QA_TEMPLATE,
    input_variables=["context", "question"]
)

# Prompt for Summarization
SUMMARY_TEMPLATE = """You are an expert summarizer. Summarize the provided YouTube transcript context. 
Provide a clear, high-level summary of what the video is about, followed by a bulleted list of the main topics and key takeaways.

Transcript Context:
{context}

Summary:"""

SUMMARY_PROMPT = PromptTemplate(
    template=SUMMARY_TEMPLATE,
    input_variables=["context"]
)

# Prompt for Study Notes
NOTES_TEMPLATE = """You are a professional educator. Based on the provided YouTube transcript context, generate structured study notes.
Include:
1. Core Concepts Explained: Detail the main technical topics or theories discussed.
2. Important Points & Details: Key facts, statistics, or explanations mentioned.
3. List of Tools and Technologies: Mention any software, libraries, frameworks, or tools referenced in the text.

Transcript Context:
{context}

Study Notes:"""

NOTES_PROMPT = PromptTemplate(
    template=NOTES_TEMPLATE,
    input_variables=["context"]
)

# Prompt for Quiz generation
QUIZ_TEMPLATE = """You are an academic instructor. Based on the provided YouTube transcript context, generate a short assessment quiz.
The quiz must contain:
1. Three (3) Multiple-Choice Questions (MCQs) with options A, B, C, D and the correct answer indicated.
2. Two (2) Short-Answer Questions to test deeper comprehension.

Ensure all questions are directly answered by the transcript context. Do not ask external knowledge questions.

Transcript Context:
{context}

Quiz Questions:"""

QUIZ_PROMPT = PromptTemplate(
    template=QUIZ_TEMPLATE,
    input_variables=["context"]
)
