from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import os
import soundfile as sf
import numpy as np
from faster_whisper import WhisperModel
import tempfile
import shutil

app = FastAPI()

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080"],  # URL do seu frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configurar o modelo Whisper para usar CPU
model = WhisperModel("medium", device="cpu", compute_type="int8")

@app.post("/process-audio")
async def process_audio(file: UploadFile = File(...)):
    # Criar diretório temporário para os chunks
    temp_dir = tempfile.mkdtemp()
    
    try:
        # Salvar o arquivo original
        temp_file = os.path.join(temp_dir, "original.wav")
        with open(temp_file, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Carregar o áudio
        audio_data, sample_rate = sf.read(temp_file)
        
        # Calcular duração em segundos
        duration = len(audio_data) / sample_rate
        
        # Dividir em chunks de 10 minutos
        chunk_duration = 10 * 60  # 10 minutos em segundos
        chunk_samples = int(chunk_duration * sample_rate)
        chunks = []
        
        for i in range(0, len(audio_data), chunk_samples):
            chunk = audio_data[i:i + chunk_samples]
            chunk_path = os.path.join(temp_dir, f"chunk_{i//chunk_samples}.wav")
            sf.write(chunk_path, chunk, sample_rate)
            chunks.append(chunk_path)
        
        # Transcrever cada chunk
        transcriptions = []
        for chunk_path in chunks:
            segments, info = model.transcribe(chunk_path, beam_size=5)
            chunk_text = " ".join(segment.text for segment in segments)
            transcriptions.append({
                "text": chunk_text,
                "language": info.language
            })
        
        return {
            "success": True,
            "transcriptions": transcriptions
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }
    finally:
        # Limpar arquivos temporários
        shutil.rmtree(temp_dir)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 