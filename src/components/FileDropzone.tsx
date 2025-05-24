
import React, { useCallback, useState } from 'react';
import { FileAudio, Upload } from 'lucide-react';

interface FileDropzoneProps {
  onFilesSelected: (files: File[]) => void;
}

const FileDropzone: React.FC<FileDropzoneProps> = ({ onFilesSelected }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [isDragReject, setIsDragReject] = useState(false);

  const isAudioFile = (file: File) => {
    return file.type.startsWith('audio/') || 
           /\.(mp3|wav|ogg|m4a|aac|flac|wma)$/i.test(file.name);
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      const files = Array.from(e.dataTransfer.items)
        .filter(item => item.kind === 'file')
        .map(item => item.getAsFile())
        .filter(file => file !== null) as File[];
      
      const hasAudioFiles = files.some(isAudioFile);
      const hasNonAudioFiles = files.some(file => !isAudioFile(file));
      
      setIsDragActive(true);
      setIsDragReject(hasNonAudioFiles && !hasAudioFiles);
    }
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragActive(false);
      setIsDragReject(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragActive(false);
    setIsDragReject(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      const audioFiles = files.filter(isAudioFile);
      
      if (audioFiles.length > 0) {
        onFilesSelected(audioFiles);
      }
    }
  }, [onFilesSelected]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      const audioFiles = files.filter(isAudioFile);
      
      if (audioFiles.length > 0) {
        onFilesSelected(audioFiles);
      }
    }
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  }, [onFilesSelected]);

  const getDropzoneClasses = () => {
    let baseClasses = "w-80 h-80 bg-gray-100 border-2 border-dashed border-purple-500 rounded-[20px] flex flex-col items-center justify-center cursor-pointer transition-all duration-200 hover:bg-gray-50 hover:border-purple-600";
    
    if (isDragActive && !isDragReject) {
      baseClasses += " bg-purple-50 border-purple-600 border-solid";
    } else if (isDragReject) {
      baseClasses += " bg-red-50 border-red-500";
    }
    
    return baseClasses;
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <div
        className={getDropzoneClasses()}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => document.getElementById('fileInput')?.click()}
      >
        <input
          id="fileInput"
          type="file"
          multiple
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.wma"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <div className="text-center">
          {isDragActive ? (
            isDragReject ? (
              <>
                <Upload className="w-12 h-12 text-red-500 mb-4 mx-auto" />
                <p className="text-red-500 font-medium mb-2">Apenas arquivos de áudio são aceitos</p>
                <p className="text-gray-500 text-sm">Formatos suportados: MP3, WAV, OGG, M4A, AAC, FLAC, WMA</p>
              </>
            ) : (
              <>
                <FileAudio className="w-12 h-12 text-purple-600 mb-4 mx-auto" />
                <p className="text-purple-600 font-medium mb-2">Solte os arquivos aqui</p>
                <p className="text-gray-500 text-sm">Arquivos de áudio detectados</p>
              </>
            )
          ) : (
            <>
              <FileAudio className="w-12 h-12 text-gray-400 mb-4 mx-auto" />
              <p className="text-gray-700 font-medium mb-2">Arraste e solte arquivos de áudio</p>
              <p className="text-gray-500 text-sm mb-4">ou clique para selecionar</p>
              <p className="text-gray-400 text-xs">MP3, WAV, OGG, M4A, AAC, FLAC, WMA</p>
            </>
          )}
        </div>
      </div>
      
      {isDragReject && (
        <p className="text-red-500 text-sm text-center max-w-xs">
          Alguns arquivos não são suportados. Apenas arquivos de áudio serão processados.
        </p>
      )}
    </div>
  );
};

export default FileDropzone;
