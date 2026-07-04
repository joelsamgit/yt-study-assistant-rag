# AI YouTube Learning Assistant

A production-ready Full Stack AI application that enables users to paste YouTube links, parse their transcripts, build local vector stores, and interact with the content through a ChatGPT-style Retrieval-Augmented Generation (RAG) chat interface. 

---

## Architecture Flow

The following diagram illustrates how video metadata, raw transcripts, sentence vector embeddings, and LLM text generation are piped together.

```mermaid
flowchart TD
    subgraph Frontend [React Frontend - Port 3000]
        A[Home Page] -->|Paste URL| B[Process Video]
        B -->|Fetch Info & Build DB| C[Workspace Page]
        C -->|Chat Q&A / Ask| D[Chat Interface]
        C -->|Action Tab| E[Summarize / Notes / Quiz]
    end

    subgraph Backend [FastAPI Backend - Port 8000]
        B1[POST /process-video] -->|Parse ID & Metadata| B2[oEmbed URL Fetch]
        B1 -->|Transcript fetch| B3[youtube-transcript-api]
        B3 -->|JSON Cache| B4[(Local Data Cache)]
        B3 -->|Recursive Splitting| B5[RecursiveCharacterTextSplitter]
        B5 -->|Embeddings| B6[sentence-transformers]
        B6 -->|Save Index| B7[(FAISS Vector DB)]

        D1[POST /chat] -->|Semantic Search| D2[FAISS Similarity Query]
        D2 -->|Retrieve Top Chunks| D3[Extract Chunks + Timestamps]
        D3 -->|Prompt Context| D4[QA Prompt Template]
        D4 -->|Inference| D5[google/flan-t5-base LLM]
        D5 -->|Answer + Sources| D6[Return Chat Response]

        E1[POST /summarize /notes /quiz] -->|Timeline Sampling| E2[Map-Reduce Chunk Summarization]
        E2 -->|LLM Pipeline| E3[Return Markdown Output]
    end

    B -->|API Request| B1
    D -->|API Request| D1
    E -->|API Request| E1
    D6 -->|Render Message| D
    E3 -->|Render Content| E
```

---

## Tech Stack

### Frontend Client
* **React.js & Vite** - Declarative UI and fast build toolchain.
* **Tailwind CSS** - Modern custom colors and glassmorphic designs.
* **React Router v6** - Dynamic client-side routing.
* **Axios** - HTTP client for backend queries.
* **React Markdown** - Formatted styling for code blocks, quotes, and lists.
* **Lucide React** - High-quality iconography.

### Backend Server
* **FastAPI & Uvicorn** - High-performance asynchronous Python API framework.
* **LangChain** - Orchestration framework for vector stores, splitters, and LLMs.
* **FAISS (CPU)** - High-efficiency local vector index.
* **Hugging Face Transformers** - Execution engine for embeddings and language generation.
* **youtube-transcript-api** - Programmatic captions collector.
* **Pydantic v2 & Settings** - Request validation and configuration schemas.

### AI Models
* **Embeddings:** `sentence-transformers/all-MiniLM-L6-v2` (Local execution)
* **LLM Options:**
  * **Groq API (Recommended):** `llama-3.3-70b-versatile` or `llama-3.1-8b-instant` (Blazing fast cloud inference)
  * **Hugging Face API:** Serverless Inference API endpoint
  * **Local CPU/GPU (Fallback):** `google/flan-t5-large` or `google/flan-t5-base` (Fully local execution via Transformers)

---

## Directory Structure

```
/
├── backend/
│   ├── app/
│   │   ├── config/          # Pydantic Settings
│   │   ├── utils/           # URL parsers & oEmbed fetch
│   │   ├── services/        # Transcripts fetching & caching
│   │   ├── embeddings/      # HuggingFaceEmbeddings setup
│   │   ├── vectorstore/     # FAISS Index managers
│   │   ├── models/          # Hugging Face LLM loaders
│   │   ├── prompts/         # QA, Summary, Notes prompts
│   │   ├── chains/          # RAG pipeline logic
│   │   ├── routers/         # REST endpoints
│   │   └── main.py          # FastAPI server entry point
│   ├── requirements.txt     # Python backend dependencies
│   └── .env.example         # Template for API keys
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Sidebar, ChatWindow, Skeletons
│   │   ├── context/         # AppContext global state
│   │   ├── services/        # Axios API configurations
│   │   ├── pages/           # Home, Chat, History, About screens
│   │   ├── styles/          # Tailwind custom layer styles
│   │   └── App.jsx          # Route manager
│   ├── package.json         # Frontend Node package file
│   ├── tailwind.config.js   # Custom dark theme options
│   └── index.html           # Main HTML document
```

---

## Getting Started

### Prerequisites
* **Python:** v3.10+ (Recommended: v3.12)
* **Node.js:** v18+ (Recommended: v20)
* **npm:** v9+

---

### 1. Setup & Run the Backend

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```

2. Create a virtual environment and activate it:
   * **Windows (PowerShell):**
     ```powershell
     python -m venv .venv
     .venv\Scripts\Activate.ps1
     ```
   * **macOS / Linux:**
     ```bash
     python3 -m venv .venv
     source .venv/bin/activate
     ```

3. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure the environment variables (Highly Recommended):
   Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
   Update the environment file with your API keys:
   * **Groq API (Recommended)**: Add your key and model to `.env` for ultra-fast, high-precision answers:
     ```env
     GROQ_API_KEY=gsk_your_key_here
     GROQ_MODEL_NAME=llama-3.3-70b-versatile
     ```
   * **Hugging Face API (Optional)**: If you want to use Hugging Face serverless instead, add:
     ```env
     HUGGINGFACEHUB_API_TOKEN=hf_your_token_here
     ```
   * **Local Fallback (Default)**: If no keys are provided (or if the APIs fail), the server will automatically download the model locally (defaults to `google/flan-t5-large` or `google/flan-t5-base`, ~3GB) and run fully locally on CPU/GPU.

5. Start the FastAPI development server:
   ```bash
   python app/main.py
   ```
   The backend will start at `http://localhost:8000`. You can visit `http://localhost:8000/docs` to view the interactive Swagger API documentation.

---

### 2. Setup & Run the Frontend

1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```

2. Install the node modules:
   ```bash
   npm install
   ```

3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
   The frontend application will start running at `http://localhost:3000`.

---

## API Documentation

### Video Processing
* **`POST /process-video`**
  * **Payload:** `{ "url": "https://www.youtube.com/..." }`
  * **Description:** Extracts transcript, fetches metadata, builds FAISS vectors. Caches all data locally.

### AI RAG Pipeline
* **`POST /chat`**
  * **Payload:** `{ "video_id": "12345678901", "question": "What is x?" }`
  * **Description:** Queries FAISS vector space, prompts Flan-T5, and returns answer + timestamps + confidence.

### Document Capability Generation
* **`POST /summarize`**
  * **Payload:** `{ "video_id": "12345678901" }`
  * **Description:** Map-Reduce summary points.
* **`POST /notes`**
  * **Payload:** `{ "video_id": "12345678901" }`
  * **Description:** Formatted Markdown learning study notes.
* **`POST /quiz`**
  * **Payload:** `{ "video_id": "12345678901" }`
  * **Description:** Generates MCQs and comprehension checks.

### History Storage
* **`GET /history`**
  * **Description:** Fetches all processed videos.
* **`DELETE /history`**
  * **Query Parameter:** `video_id` (Optional)
  * **Description:** Wipes the database and deletes local files. If `video_id` is supplied, deletes only that video's caches.

* **`GET /health`**
  * **Description:** Returns backend diagnostic health.
