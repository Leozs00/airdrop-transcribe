
import React from 'react';
import { X, FileAudio } from 'lucide-react';
import { UploadedFile } from '@/hooks/useFileUpload';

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
      <div className="space-y-2">
        {files.map((file) => (
          <div
            key={file.id}
            className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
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
            <button
              onClick={() => onRemoveFile(file.id)}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
              title="Remover arquivo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FileList;
