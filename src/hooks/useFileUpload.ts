import { useState, useCallback } from 'react';

export interface UploadedFile {
  file: File;
  id: string;
  name: string;
  size: number;
  type: string;
  transcription?: string;
  botResponse?: string;
  progress?: number; // Progress percentage (0-100)
}

export const useFileUpload = () => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const addFiles = useCallback((files: File[]) => {
    const newFiles: UploadedFile[] = files.map(file => ({
      file,
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      type: file.type,
      transcription: undefined,
      botResponse: undefined,
      progress: 0,
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);
  }, []);

  const updateTranscription = useCallback((fileId: string, transcription: string) => {
    setUploadedFiles(prev => 
      prev.map(file => 
        file.id === fileId 
          ? { ...file, transcription } 
          : file
      )
    );
  }, []);

  const updateBotResponse = useCallback((fileId: string, botResponse: string) => {
    setUploadedFiles(prev =>
      prev.map(file =>
        file.id === fileId
          ? { ...file, botResponse }
          : file
      )
    );
  }, []);

  const updateProgress = useCallback((fileId: string, progress: number) => {
    setUploadedFiles(prev =>
      prev.map(file =>
        file.id === fileId
          ? { ...file, progress }
          : file
      )
    );
  }, []);

  const removeFile = useCallback((id: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== id));
  }, []);

  const clearFiles = useCallback(() => {
    setUploadedFiles([]);
  }, []);

  const formatFileSize = useCallback((bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }, []);

  return {
    uploadedFiles,
    addFiles,
    removeFile,
    clearFiles,
    formatFileSize,
    updateTranscription,
    updateBotResponse,
    updateProgress,
  };
};
