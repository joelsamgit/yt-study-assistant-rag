import os
import torch
import requests
from typing import Any, List, Optional
from langchain_core.callbacks.manager import CallbackManagerForLLMRun
from langchain_core.language_models.llms import LLM
from langchain_huggingface import HuggingFacePipeline
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer, pipeline
from app.config.settings import settings

class CustomHuggingFaceHubLLM(LLM):
    """
    Custom LangChain LLM class that calls the Hugging Face Serverless Inference API directly.
    Works independently of huggingface-hub client version deprecations.
    """
    repo_id: str
    api_token: str
    temperature: float = 0.1
    max_new_tokens: int = 512

    @property
    def _llm_type(self) -> str:
        return "custom_huggingface_hub"

    def _call(
        self,
        prompt: str,
        stop: Optional[List[str]] = None,
        run_manager: Optional[CallbackManagerForLLMRun] = None,
        **kwargs: Any,
    ) -> str:
        url = f"https://api-inference.huggingface.co/models/{self.repo_id}"
        headers = {"Authorization": f"Bearer {self.api_token}"}
        payload = {
            "inputs": prompt,
            "parameters": {
                "temperature": self.temperature,
                "max_new_tokens": self.max_new_tokens,
                "do_sample": self.temperature > 0
            }
        }
        
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=30)
            response.raise_for_status()
            res_json = response.json()
            
            # API returns a list containing dicts like: [{"generated_text": "..."}]
            if isinstance(res_json, list) and len(res_json) > 0:
                result = res_json[0].get("generated_text", "")
            elif isinstance(res_json, dict):
                result = res_json.get("generated_text", "")
            else:
                result = str(res_json)
                
            return result
        except Exception as e:
            raise RuntimeError(f"Hugging Face API inference failed: {str(e)}")

class CustomGroqLLM(LLM):
    """
    Custom LangChain LLM class that calls the Groq Inference API directly.
    """
    model_name: str
    api_key: str
    temperature: float = 0.1
    max_tokens: int = 1024

    @property
    def _llm_type(self) -> str:
        return "custom_groq"

    def _call(
        self,
        prompt: str,
        stop: Optional[List[str]] = None,
        run_manager: Optional[CallbackManagerForLLMRun] = None,
        **kwargs: Any,
    ) -> str:
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": self.model_name,
            "messages": [
                {"role": "user", "content": prompt}
            ],
            "temperature": self.temperature,
            "max_tokens": self.max_tokens
        }
        
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=30)
            response.raise_for_status()
            res_json = response.json()
            return res_json["choices"][0]["message"]["content"]
        except Exception as e:
            raise RuntimeError(f"Groq API inference failed: {str(e)}")

class FallbackLLM(LLM):
    remote_llm: LLM
    local_llm: Optional[Any] = None

    @property
    def _llm_type(self) -> str:
        return "fallback_llm"

    def _call(
        self,
        prompt: str,
        stop: Optional[List[str]] = None,
        run_manager: Optional[CallbackManagerForLLMRun] = None,
        **kwargs: Any,
    ) -> str:
        if self.local_llm is not None:
            return self.local_llm.invoke(prompt)

        try:
            return self.remote_llm.invoke(prompt)
        except Exception as e:
            print(f"Remote LLM API call failed: {e}. Falling back to local model...")
            if self.local_llm is None:
                device = 0 if torch.cuda.is_available() else -1
                tokenizer = AutoTokenizer.from_pretrained(settings.LLM_MODEL_NAME)
                model = AutoModelForSeq2SeqLM.from_pretrained(
                    settings.LLM_MODEL_NAME,
                    torch_dtype=torch.float32
                )
                pipe = pipeline(
                    "text2text-generation",
                    model=model,
                    tokenizer=tokenizer,
                    max_new_tokens=512,
                    temperature=0.3,
                    do_sample=True,
                    repetition_penalty=1.2,
                    no_repeat_ngram_size=3,
                    device=device
                )
                self.local_llm = HuggingFacePipeline(pipeline=pipe)
            return self.local_llm.invoke(prompt)

class LLMManager:
    _instance = None

    @classmethod
    def get_llm(cls):
        """
        Singleton retrieval of the configured LLM.
        Checks settings for GROQ_API_KEY first, then HUGGINGFACEHUB_API_TOKEN,
        and falls back to local CPU/GPU Transformers Mode.
        """
        if cls._instance is not None:
            return cls._instance

        groq_api_key = settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY")
        hf_api_token = settings.HUGGINGFACEHUB_API_TOKEN or os.getenv("HUGGINGFACEHUB_API_TOKEN")

        if groq_api_key:
            print(f"Initializing Groq API Endpoint ({settings.GROQ_MODEL_NAME}) with Local Fallback...")
            remote = CustomGroqLLM(
                model_name=settings.GROQ_MODEL_NAME,
                api_key=groq_api_key,
                temperature=0.1,
                max_tokens=1024
            )
            cls._instance = FallbackLLM(remote_llm=remote)
        elif hf_api_token:
            print("Initializing Custom Hugging Face API Endpoint (Serverless inference) with Local Fallback...")
            remote = CustomHuggingFaceHubLLM(
                repo_id=settings.LLM_MODEL_NAME,
                api_token=hf_api_token,
                temperature=0.1,
                max_new_tokens=512
            )
            cls._instance = FallbackLLM(remote_llm=remote)
        else:
            print("Initializing Hugging Face Pipeline (Local CPU/GPU Transformers Mode)...")
            device = 0 if torch.cuda.is_available() else -1
            
            tokenizer = AutoTokenizer.from_pretrained(settings.LLM_MODEL_NAME)
            model = AutoModelForSeq2SeqLM.from_pretrained(
                settings.LLM_MODEL_NAME,
                torch_dtype=torch.float32
            )
            
            pipe = pipeline(
                "text2text-generation",
                model=model,
                tokenizer=tokenizer,
                max_new_tokens=512,
                temperature=0.3,
                do_sample=True,
                repetition_penalty=1.2,
                no_repeat_ngram_size=3,
                device=device
            )
            
            cls._instance = HuggingFacePipeline(pipeline=pipe)
            
        return cls._instance

