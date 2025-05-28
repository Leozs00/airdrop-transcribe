import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface TranscriptionViewerProps {
  botResponse?: string;
}

const TranscriptionViewer: React.FC<TranscriptionViewerProps> = ({ botResponse }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="mt-4">
      <button
        onClick={() => setIsVisible(!isVisible)}
        className="flex items-center space-x-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
      >
        {isVisible ? (
          <>
            <EyeOff className="w-4 h-4" />
            <span>Ocultar Análise</span>
          </>
        ) : (
          <>
            <Eye className="w-4 h-4" />
            <span>Ver Análise</span>
          </>
        )}
      </button>

      {isVisible && botResponse && (
        <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg shadow-sm">
          <div className="prose max-w-none">
            <p className="text-gray-800 whitespace-pre-wrap font-mono">{botResponse}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TranscriptionViewer; 