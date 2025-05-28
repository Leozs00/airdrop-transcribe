from pydub import AudioSegment

audio = AudioSegment.from_wav("saida.wav")
chunk_length_ms = 10 * 60 * 1000  # 10 minutos
overlap_ms = 30 * 1000  # 30 segundos

chunks = []
start = 0
while start < len(audio):
    end = min(start + chunk_length_ms, len(audio))
    chunk = audio[start:end]
    chunks.append(chunk)
    start += chunk_length_ms - overlap_ms  # avança 10min - 30s

for i, chunk in enumerate(chunks):
    chunk.export(f"chunk_{i}.wav", format="wav")