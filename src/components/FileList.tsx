import React from 'react';
import { X, FileAudio, Loader2 } from 'lucide-react';
import { UploadedFile } from '@/hooks/useFileUpload';
import TranscriptionViewer from './TranscriptionViewer';

interface FileListProps {
  files: UploadedFile[];
  onRemoveFile: (id: string) => void;
  formatFileSize: (bytes: number) => string;
}

const FileList: React.FC<FileListProps> = ({ files, onRemoveFile, formatFileSize }) => {
  if (files.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mt-8">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Arquivos Selecionados ({files.length})
      </h3>
      <div className="space-y-4">
        {files.map((file) => {
          const isProcessing = file.progress !== undefined && file.progress < 100;
          return (
            <div
              key={file.id}
              className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between p-3 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <FileAudio className="w-5 h-5 text-purple-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {isProcessing && (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-purple-500 font-medium">
                        {file.progress || 0}%
                      </span>
                      <Loader2 className="animate-spin w-5 h-5 text-purple-500" />
                    </div>
                  )}
                  <button
                    onClick={() => onRemoveFile(file.id)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    title="Remover arquivo"
                    disabled={isProcessing}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {file.botResponse && (
                <div className="p-3">
                  <TranscriptionViewer botResponse={file.botResponse} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FileList;
