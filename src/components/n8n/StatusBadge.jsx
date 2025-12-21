import React from 'react';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Clock, AlertCircle, Loader2 } from 'lucide-react';

const StatusBadge = ({ status, type = 'execution' }) => {
  if (type === 'workflow') {
    const isActive = status === true || status === 'active';
    return (
      <Badge 
        variant="outline"
        className={`
          font-medium
          ${isActive 
            ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' 
            : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700'
          }
        `}
      >
        {isActive ? (
          <>
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Active
          </>
        ) : (
          <>
            <Clock className="w-3 h-3 mr-1" />
            Inactive
          </>
        )}
      </Badge>
    );
  }

  // Execution status
  const statusConfig = {
    success: {
      icon: CheckCircle2,
      label: 'Success',
      className: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'
    },
    error: {
      icon: XCircle,
      label: 'Error',
      className: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800'
    },
    waiting: {
      icon: Clock,
      label: 'Waiting',
      className: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800'
    },
    running: {
      icon: Loader2,
      label: 'Running',
      className: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
    },
    unknown: {
      icon: AlertCircle,
      label: 'Unknown',
      className: 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700'
    }
  };

  const config = statusConfig[status] || statusConfig.unknown;
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={`font-medium ${config.className}`}>
      <Icon className={`w-3 h-3 mr-1 ${status === 'running' ? 'animate-spin' : ''}`} />
      {config.label}
    </Badge>
  );
};

export default StatusBadge;