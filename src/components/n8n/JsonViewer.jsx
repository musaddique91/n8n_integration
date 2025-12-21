import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

const JsonViewer = ({ data, title, defaultExpanded = false, maxHeight = 400 }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatJson = (obj, indent = 0) => {
    if (obj === null) return <span className="text-orange-500 dark:text-orange-400">null</span>;
    if (obj === undefined) return <span className="text-gray-400">undefined</span>;
    
    const type = typeof obj;
    
    if (type === 'boolean') {
      return <span className="text-purple-600 dark:text-purple-400">{obj.toString()}</span>;
    }
    
    if (type === 'number') {
      return <span className="text-blue-600 dark:text-blue-400">{obj}</span>;
    }
    
    if (type === 'string') {
      return <span className="text-green-600 dark:text-green-400">"{obj}"</span>;
    }
    
    if (Array.isArray(obj)) {
      if (obj.length === 0) return <span className="text-gray-500">[]</span>;
      return (
        <span>
          <span className="text-gray-500">[</span>
          <div className="ml-4">
            {obj.map((item, i) => (
              <div key={i}>
                {formatJson(item, indent + 1)}
                {i < obj.length - 1 && <span className="text-gray-500">,</span>}
              </div>
            ))}
          </div>
          <span className="text-gray-500">]</span>
        </span>
      );
    }
    
    if (type === 'object') {
      const keys = Object.keys(obj);
      if (keys.length === 0) return <span className="text-gray-500">{'{}'}</span>;
      return (
        <span>
          <span className="text-gray-500">{'{'}</span>
          <div className="ml-4">
            {keys.map((key, i) => (
              <div key={key}>
                <span className="text-rose-600 dark:text-rose-400">"{key}"</span>
                <span className="text-gray-500">: </span>
                {formatJson(obj[key], indent + 1)}
                {i < keys.length - 1 && <span className="text-gray-500">,</span>}
              </div>
            ))}
          </div>
          <span className="text-gray-500">{'}'}</span>
        </span>
      );
    }
    
    return <span>{String(obj)}</span>;
  };

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 overflow-hidden">
      <div 
        className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-800 cursor-pointer hover:bg-gray-150 dark:hover:bg-gray-750 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-500" />
          )}
          <span className="font-medium text-sm text-gray-700 dark:text-gray-300">{title}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            handleCopy();
          }}
          className="h-7 px-2"
        >
          {copied ? (
            <Check className="w-4 h-4 text-green-500" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </Button>
      </div>
      
      {isExpanded && (
        <div 
          className="p-4 overflow-auto font-mono text-sm"
          style={{ maxHeight }}
        >
          {formatJson(data)}
        </div>
      )}
    </div>
  );
};

export default JsonViewer;