import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface DebugModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
  title?: string;
}

export const DebugModal: React.FC<DebugModalProps> = ({ 
  isOpen, 
  onClose, 
  data, 
  title = "Debug Data" 
}) => {
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      toast.success('Data copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy data');
    }
  };

  const formatData = (data: any) => {
    if (!data) return 'No data available';
    
    try {
      return JSON.stringify(data, null, 2);
    } catch (error) {
      return String(data);
    }
  };

  const getDataInfo = (data: any) => {
    if (!data) return { type: 'null', length: 0, hasItinerary: false };
    
    const type = Array.isArray(data) ? 'array' : typeof data;
    const length = Array.isArray(data) ? data.length : Object.keys(data).length;
    const hasItinerary = data.itinerary !== undefined;
    
    return { type, length, hasItinerary };
  };

  const dataInfo = getDataInfo(data);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-lg shadow-xl max-w-6xl w-full mx-4 max-h-[95vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <AlertCircle className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={copyToClipboard}
                  className="flex items-center space-x-2 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  {copied ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Data Info */}
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-600">Data Type:</span>
                  <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                    {dataInfo.type}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Length/Keys:</span>
                  <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                    {dataInfo.length}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Has Itinerary:</span>
                  <span className={`ml-2 px-2 py-1 rounded text-xs ${
                    dataInfo.hasItinerary 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {dataInfo.hasItinerary ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                <div className="p-6">
                  <div className="mb-4 text-xs text-gray-500 bg-gray-50 p-2 rounded">
                    💡 Tip: Use Ctrl+F (Cmd+F on Mac) to search within the data
                  </div>
                  <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono leading-relaxed">
                    {formatData(data)}
                  </pre>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Use this data to debug the parsing and rendering issues
                </div>
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
