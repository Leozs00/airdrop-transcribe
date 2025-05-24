
import React from 'react';
import FileDropzone from '@/components/FileDropzone';
import FileList from '@/components/FileList';
import { useFileUpload } from '@/hooks/useFileUpload';
import { toast } from '@/hooks/use-toast';

const Index = () => {
  const { uploadedFiles, addFiles, removeFile, clearFiles, formatFileSize } = useFileUpload();

  const handleFilesSelected = (files: File[]) => {
    addFiles(files);
    toast({
      title: "Arquivos adicionados",
      description: `${files.length} arquivo(s) de áudio selecionado(s) com sucesso.`,
    });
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
              >
                Limpar todos
              </button>
              <button
                onClick={() => {
                  // Aqui você pode adicionar a lógica para enviar os arquivos para o backend
                  toast({
                    title: "Pronto para envio",
                    description: `${uploadedFiles.length} arquivo(s) pronto(s) para serem enviados ao backend.`,
                  });
                }}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Processar Arquivos
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;
