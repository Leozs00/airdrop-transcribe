# AudioDrop Searcher

Um sistema avançado para processamento e análise de áudios longos, capaz de transcrever e gerar EPs (Elementos de Produção) detalhados usando IA.

## 🎯 Objetivo

O AudioDrop Searcher é uma ferramenta que automatiza o processo de análise de áudios longos, especialmente úteis para produção de conteúdo. O sistema:

1. Recebe arquivos de áudio de qualquer duração
2. Divide o áudio em chunks inteligentes para processamento eficiente
3. Transcreve o conteúdo usando Whisper (OpenAI)
4. Analisa a transcrição completa usando GPT-4.1 para gerar um EP detalhado
5. Apresenta os resultados de forma organizada e interativa

## 🏗️ Arquitetura

O projeto é construído com uma arquitetura moderna frontend/backend:

### Frontend (React + TypeScript)
- Interface moderna e responsiva
- Upload de múltiplos arquivos
- Visualização da transcrição
- Exibição do EP gerado
- Feedback visual do progresso

### Backend (Python + FastAPI)
- Processamento assíncrono de áudios
- Chunking inteligente com sobreposição
- Transcrição paralela de chunks
- Integração com OpenAI (Whisper + GPT-4.1)
- API RESTful

## 🚀 Estado Atual

O projeto está em desenvolvimento ativo. Funcionalidades implementadas:

- ✅ Upload e processamento de áudios
- ✅ Chunking inteligente (10min + 30s overlap)
- ✅ Transcrição paralela de chunks
- ✅ Análise completa via GPT-4.1
- ✅ Interface básica funcional
- ✅ Processamento de áudios longos (testado com 80MB/1h18min)

Próximos passos planejados:
- 🔄 Feedback incremental durante o processamento
- 🔄 Melhorias na interface do usuário
- 🔄 Sistema de filas para múltiplos uploads
- 🔄 Tratamento de erros robusto
- 🔄 Documentação completa

## 🛠️ Instalação

### Pré-requisitos
- Node.js 18+
- Python 3.9+
- OpenAI API Key
- Agno API Key

### Frontend
```bash
# Instalar dependências
npm install

# Iniciar em modo desenvolvimento
npm run dev
```

### Backend
```bash
# Criar e ativar ambiente virtual
python -m venv venv
source venv/bin/activate  # Linux/Mac
.\venv\Scripts\activate   # Windows

# Instalar dependências
pip install -r requirements.txt

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas chaves de API

# Iniciar servidor
uvicorn python.api.routes:app --reload
```

## 📦 Dependências Principais

### Frontend
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^5.0.0",
    "tailwindcss": "^3.3.0",
    "axios": "^1.6.0"
  }
}
```

### Backend
```
fastapi==0.104.0
uvicorn==0.24.0
python-dotenv==1.0.0
openai==1.3.0
agno==0.1.0
pydantic==2.4.2
```

## 🔧 Configuração

1. Clone o repositório
2. Configure as variáveis de ambiente:
   - `OPENAI_API_KEY`: Sua chave da OpenAI
   - `AGNO_API_KEY`: Sua chave do Agno
3. Instale as dependências do frontend e backend
4. Inicie os servidores de desenvolvimento

## 🎮 Uso

1. Acesse a interface web (http://localhost:3000)
2. Faça upload de um arquivo de áudio
3. Aguarde o processamento (o sistema mostrará o progresso)
4. Visualize a transcrição e o EP gerado

## 📝 Notas Técnicas

### Processamento de Áudio
- Chunks de 10 minutos com 30 segundos de sobreposição
- Processamento paralelo de chunks
- Transcrição via Whisper
- Análise via GPT-4.1 com prompt especializado

### Limitações Atuais
- Processamento síncrono de múltiplos arquivos
- Interface básica sem animações
- Feedback limitado durante o processamento

## 🤝 Contribuindo

O projeto está em desenvolvimento ativo. Contribuições são bem-vindas! Por favor, leia o guia de contribuição antes de submeter pull requests.

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.
