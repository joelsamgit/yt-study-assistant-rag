import React from 'react';
import { Cpu, Database, Award, ArrowRight, Github, FileText } from 'lucide-react';

const About = () => {
  const techStack = [
    {
      category: 'Frontend Client',
      items: ['React.js (Vite)', 'Tailwind CSS', 'React Router v6', 'Axios API Client', 'React Markdown (Prose)']
    },
    {
      category: 'Backend Server',
      items: ['FastAPI (Python)', 'Uvicorn ASGI', 'Pydantic v2', 'youtube-transcript-api', 'HTTP / oEmbed Service']
    },
    {
      category: 'AI Pipeline & RAG',
      items: ['LangChain Framework', 'sentence-transformers (all-MiniLM-L6-v2)', 'FAISS (Vector Store Index)', 'google/flan-t5-base (Local & API)']
    }
  ];

  return (
    <div className="min-h-screen px-4 md:px-8 py-12 max-w-5xl mx-auto space-y-12">
      {/* Title */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">Project Architecture</h1>
        <p className="text-sm md:text-base text-slate-500 max-w-xl mx-auto leading-relaxed">
          Technical specifications, architecture pipelines, and software stack details for the AI YouTube Learning Assistant.
        </p>
      </div>

      {/* Tech Stack Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {techStack.map((stack, idx) => (
          <div key={idx} className="p-6 rounded-2xl bg-slate-900/35 border border-slate-850 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-400 border-b border-slate-800 pb-2">
              {stack.category}
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              {stack.items.map((item, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* RAG Pipeline Breakdown */}
      <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6">
        <h2 className="text-lg md:text-xl font-bold text-slate-100 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-brand-400" />
          RAG Pipeline Mechanics
        </h2>

        <div className="space-y-6 text-sm text-slate-400 leading-relaxed">
          <p>
            The assistant uses a standard **Retrieval-Augmented Generation (RAG)** pipeline to query video transcripts with absolute factual grounding, avoiding hallucinations:
          </p>

          <div className="relative border-l-2 border-slate-800/80 pl-6 ml-4 space-y-6">
            <div className="relative">
              <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-slate-950 border-2 border-brand-500"></span>
              <h4 className="font-semibold text-slate-200 text-sm">1. Extraction & Caching</h4>
              <p className="text-xs text-slate-450 mt-1">
                The video URL is validated, metadata is fetched via oEmbed, and captions are pulled via `youtube-transcript-api`. Raw transcript data is cached under `backend/data/transcripts/` in JSON format.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-slate-950 border-2 border-brand-500"></span>
              <h4 className="font-semibold text-slate-200 text-sm">2. Chunking & Overlapping</h4>
              <p className="text-xs text-slate-450 mt-1">
                Individual transcript segments are grouped into larger contiguous text blocks (target: ~400 characters) to preserve context. Each block is mapped to its start-time. We split blocks using a LangChain `RecursiveCharacterTextSplitter` with 500-char chunks and 50-char overlap, copying start-time metadata.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-slate-950 border-2 border-brand-500"></span>
              <h4 className="font-semibold text-slate-200 text-sm">3. Vector Database Embedding</h4>
              <p className="text-xs text-slate-450 mt-1">
                Text chunks are vectorized using Hugging Face sentence embeddings (`sentence-transformers/all-MiniLM-L6-v2`) on CPU or CUDA. Embeddings are indexed in a local **FAISS** vector store, cached to `backend/data/vectorstores/` for offline reuse.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-slate-950 border-2 border-brand-500"></span>
              <h4 className="font-semibold text-slate-200 text-sm">4. Semantic Search & Inference</h4>
              <p className="text-xs text-slate-450 mt-1">
                When a user asks a question, the vector store retrieves the top 4 chunks based on cosine distance. A prompt template binds the question and context together, directing the LLM (`google/flan-t5-base`) to answer using only the context, returning source timestamps.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* RAG pipeline schematic diagram */}
      <div className="p-6 rounded-2xl bg-slate-900/35 border border-slate-850 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
          <Database className="w-4 h-4 text-brand-accent" />
          Offline Cache Storage Architecture
        </h3>
        <p className="text-xs text-slate-450 leading-relaxed">
          Caching speeds up processing and eliminates API calls. For any previously loaded video:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-850 space-y-1.5">
            <span className="text-brand-400 font-semibold uppercase">Transcripts JSON Directory</span>
            <p className="text-slate-500 font-normal">backend/data/transcripts/{"{video_id}"}.json</p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-850 space-y-1.5">
            <span className="text-brand-accent font-semibold uppercase">FAISS Indexes Directory</span>
            <p className="text-slate-500 font-normal">backend/data/vectorstores/{"{video_id}"}/</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
export { About };
