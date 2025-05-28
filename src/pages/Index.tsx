import React, { useState } from 'react';
import FileDropzone from '@/components/FileDropzone';
import FileList from '@/components/FileList';
import { useFileUpload } from '@/hooks/useFileUpload';
import { toast } from '@/hooks/use-toast';

const Index = () => {
  const { 
    uploadedFiles, 
    addFiles, 
    removeFile, 
    clearFiles, 
    formatFileSize,
    updateTranscription,
    updateBotResponse
  } = useFileUpload();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFilesSelected = (files: File[]) => {
    addFiles(files);
    toast({
      title: "Arquivos adicionados",
      description: `${files.length} arquivo(s) de áudio selecionado(s) com sucesso.`,
    });
  };

  const analyzeTranscription = async (fileId: string, transcription: string) => {
    try {
      const response = await fetch('http://localhost:8000/analyze-transcription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcription }),
      });
      const data = await response.json();
      if (data.result) {
        updateBotResponse(fileId, data.result);
      }
    } catch (error) {
      updateBotResponse(fileId, 'Erro ao analisar transcrição.');
    }
  };

  const processFiles = async () => {
    if (uploadedFiles.length === 0) {
      toast({
        title: "Nenhum arquivo selecionado",
        description: "Por favor, selecione pelo menos um arquivo de áudio.",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    try {
      await Promise.all(
        uploadedFiles.map(async (uploadedFile) => {
          const formData = new FormData();
          formData.append('file', uploadedFile.file);

          const response = await fetch('http://localhost:8000/process-audio', {
            method: 'POST',
            body: formData,
          });

          const data = await response.json();

          if (data.success) {
            updateTranscription(uploadedFile.id, data.full_transcription);
            updateBotResponse(uploadedFile.id, data.ep_global);
            toast({
              title: "Processamento concluído",
              description: `Arquivo ${uploadedFile.name} processado com sucesso.`,
            });
          } else {
            throw new Error(data.error || 'Erro ao processar arquivo');
          }
        })
      );
    } catch (error) {
      console.error('Erro ao processar arquivos:', error);
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao processar os arquivos.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Upload de Arquivos de Áudio
            </h1>
            <p className="text-gray-600">
              Faça upload dos seus arquivos de áudio de forma simples e rápida
            </p>
          </div>

          <FileDropzone onFilesSelected={handleFilesSelected} />

          <FileList 
            files={uploadedFiles}
            onRemoveFile={removeFile}
            formatFileSize={formatFileSize}
          />

          {uploadedFiles.length > 0 && (
            <div className="mt-6 space-x-4">
              <button
                onClick={clearFiles}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                disabled={isProcessing}
              >
                Limpar todos
              </button>
              <button
                onClick={processFiles}
                disabled={isProcessing}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Processando...' : 'Processar Arquivos'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;
