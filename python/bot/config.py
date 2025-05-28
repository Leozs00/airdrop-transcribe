import os

AGNO_CONFIG = {
    "api_key": os.getenv("AGNO_API_KEY"),
    "model": "gpt-4.1",
    "system_prompt": "Analise a transcrição do áudio fornecida e forneça insights relevantes."
} 