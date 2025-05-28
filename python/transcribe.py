import logging
from faster_whisper import WhisperModel

# Configuração do logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler("transcribe.log"),
        logging.StreamHandler()
    ]
)

# Escolha o modelo: tiny, base, small, medium, large
model_size = "medium"

# Se tiver GPU: device="cuda", se não: device="cpu"
model = WhisperModel(model_size, device="cuda", compute_type="float16")

# Caminho do arquivo de áudio
audio_path = "saida.wav"

logging.info("Iniciando transcrição do arquivo: %s", audio_path)
segments, info = model.transcribe(audio_path, beam_size=5)
logging.info("Idioma detectado: %s", info.language)

# Mostra o texto segmentado com timestamps
for segment in segments:
    logging.info("[%.2fs -> %.2fs] %s", segment.start, segment.end, segment.text)

logging.info("Transcrição finalizada.")
