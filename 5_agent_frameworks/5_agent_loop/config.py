"""Model defaults for the Google ADK orchestrator and five game workers."""

import os
from dotenv import load_dotenv
from google.adk.models.lite_llm import LiteLlm

load_dotenv()

NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1"

ORCHESTRATOR_MODEL = os.environ.get(
    "ORCHESTRATOR_MODEL",
    "nvidia/nemotron-3.5-super-vl-120b-a12b",
).strip()

WORKER_MODEL = os.environ.get(
    "WORKER_MODEL",
    "nvidia/nemotron-3.5-super-vl-120b-a12b",
).strip()


def get_nvidia_api_key() -> str:
    """Return the NVIDIA API key or raise clearly if missing."""
    key = (os.environ.get("NVIDIA_API_KEY") or "").strip()
    if not key:
        raise RuntimeError("Missing NVIDIA_API_KEY in environment or .env")
    return key


def make_nvidia_adk_model(slug: str) -> LiteLlm:
    """Wrap an NVIDIA catalog slug for Google ADK via OpenAI-compatible LiteLLM."""
    clean_slug = slug.removeprefix("nvidia_nim/").removeprefix("openai/").strip()
    api_key = get_nvidia_api_key()
    return LiteLlm(
        model=f"openai/{clean_slug}",
        api_base=NVIDIA_BASE_URL,
        api_key=api_key,
    )