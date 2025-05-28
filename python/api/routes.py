from fastapi import FastAPI, Request, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from python.bot.config import AGNO_CONFIG
from python.bot.processor import analyze_transcription
import openai
import os
import tempfile
from dotenv import load_dotenv
from agno.agent import Agent
from agno.models.openai import OpenAIChat
import time
import asyncio
from typing import List
import ffmpeg
import subprocess

# Carrega variáveis do .env
load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TranscriptionRequest(BaseModel):
    transcription: str

async def run_with_timeout(coro, timeout, error_msg):
    try:
        return await asyncio.wait_for(coro, timeout=timeout)
    except asyncio.TimeoutError:
        raise HTTPException(status_code=504, detail=error_msg)

# Função auxiliar para chunking usando ffmpeg
async def split_audio(audio_file_path: str, chunk_length_ms=10*60*1000, overlap_ms=30*1000):
    try:
        # Obter duração do áudio usando ffprobe
        probe = ffmpeg.probe(audio_file_path)
        duration = float(probe['format']['duration']) * 1000  # Converter para milissegundos
        
        chunks = []
        start = 0
        while start < duration:
            end = min(start + chunk_length_ms, duration)
            output_path = tempfile.NamedTemporaryFile(delete=False, suffix=".wav").name
            
            # Usar ffmpeg para cortar o áudio
            stream = ffmpeg.input(audio_file_path, ss=start/1000, t=(end-start)/1000)
            stream = ffmpeg.output(stream, output_path, acodec='pcm_s16le', ac=1, ar='16k')
            ffmpeg.run(stream, capture_stdout=True, capture_stderr=True, overwrite_output=True)
            
            chunks.append(output_path)
            start += chunk_length_ms - overlap_ms
            
        return chunks
    except ffmpeg.Error as e:
        print(f"Erro no ffmpeg: {e.stderr.decode()}")
        raise HTTPException(status_code=500, detail="Erro ao processar áudio")

# Função para ler o prompt detalhado
def load_detailed_prompt():
    try:
        with open("python/bot/prompt.py", "r", encoding="utf-8") as f:
            # Ler o conteúdo do prompt, ignorando linhas de comentário inicial se houver
            content = f.read()
            # Procurar pela string inicial do prompt real (após as aspas triplas iniciais)
            start_marker = """\n"""
            start_index = content.find(start_marker)
            if start_index != -1:
                return content[start_index + len(start_marker):]
            return content.strip() # Retorna todo o conteúdo se não encontrar o marcador
    except FileNotFoundError:
        raise HTTPException(status_code=500, detail="Arquivo de prompt não encontrado.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao carregar prompt: {e}")

DETAILED_EP_PROMPT = load_detailed_prompt()

# Removendo endpoint /analyze-transcription se não for mais usado isoladamente
# @app.post("/analyze-transcription")
# async def analyze_transcription_route(req: TranscriptionRequest):
#     start = time.time()
#     result = await run_with_timeout(
#         asyncio.to_thread(analyze_transcription, req.transcription, AGNO_CONFIG),
#         timeout=60,
#         error_msg="Timeout na análise do bot."
#     )
#     duration = time.time() - start
#     print(f"[LOG] Tempo de análise do bot: {duration:.2f}s")
#     return {"result": result, "duration": duration}

@app.post("/process-audio") # Mantendo este, pode ser para arquivos curtos ou para receber o arquivo grande inicial
async def process_audio(file: UploadFile = File(...)):
    # Este endpoint pode ser adaptado para: 
    # 1. Receber arquivo grande -> chunk -> processar chunks -> concatenar transcrições -> ANALISAR EP
    # 2. Receber chunks já processados do frontend (se o chunking for no frontend)
    # Por enquanto, adaptado para receber um único arquivo (chunk) e retornar EP global
    
    start_total = time.time()

    # Salva o arquivo temporariamente para processamento
    with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[-1]) as tmp:
        tmp.write(await file.read())
        temp_audio_path = tmp.name

    # Para simplificar este endpoint no momento, vamos supor que ele recebe o ARQUIVO GRANDE
    # e faz o chunking interno antes de processar.
    # FUTURAMENTE: Podemos otimizar para receber chunks diretamente do frontend.

    chunk_file_paths = []
    try:
        # Realiza chunking no backend
        chunk_file_paths = await split_audio(temp_audio_path)

        # Processa cada chunk (transcrição) em paralelo
        async def transcribe_chunk_file(chunk_path: str):
             # Usa OpenAI Whisper para transcrever (com timeout)
            async def transcribe():
                client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
                with open(chunk_path, "rb") as audio_file:
                    transcript = client.audio.transcriptions.create(
                        model="whisper-1",
                        file=audio_file
                    )
                return transcript.text
            text = await run_with_timeout(transcribe(), timeout=120, error_msg=f"Timeout na transcrição do chunk {os.path.basename(chunk_path)}.")
            os.remove(chunk_path) # Remove chunk temp após transcrição
            return text
            
        transcriptions = await asyncio.gather(*[transcribe_chunk_file(p) for p in chunk_file_paths])

        # Concatena todas as transcrições
        full_transcription = " ".join(transcriptions)
        print(f"[LOG] Transcrição completa gerada ({len(transcriptions)} chunks).")

        # Análise do bot para o EP global (usando prompt detalhado)
        start_bot = time.time()
        ep_agent = Agent(
            model=OpenAIChat(id=AGNO_CONFIG["model"]),
            instructions=[DETAILED_EP_PROMPT],
            markdown=True
        )
        ep_response = await run_with_timeout(
             asyncio.to_thread(ep_agent.run, full_transcription),
             timeout=300, # Aumentar timeout para análise do EP completo
             error_msg="Timeout na análise final do EP."
        )
        print(f"[LOG] Tempo de análise do EP: {time.time() - start_bot:.2f}s")

        return {
            "success": True,
            "full_transcription": full_transcription,
            "ep_global": ep_response.content,
            "duration": time.time() - start_total
        }

    finally:
        # Remover o arquivo grande temporário
        if os.path.exists(temp_audio_path):
            os.remove(temp_audio_path)
        # Garantir que chunks temporários restantes sejam removidos em caso de erro
        for p in chunk_file_paths:
            if os.path.exists(p):
                os.remove(p)

# Removendo endpoint /process-audio-chunks e /analyze-transcription
# e consolidando a lógica no /process-audio para simplificar o fluxo inicial.
# O frontend agora enviará o arquivo grande para /process-audio. 