import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import StatusBadge from './StatusBadge';
import { Eye, Clock } from 'lucide-react';
import moment from 'moment';

const ExecutionTable = ({ executions, isLoading }) => {
  const formatDuration = (startTime, endTime) => {
    if (!startTime || !endTime) return '-';
    const duration = moment(endTime).diff(moment(startTime));
    if (duration < 1000) return `${duration}ms`;
    if (duration < 60000) return `${(duration / 1000).toFixed(2)}s`;
    return `${Math.floor(duration / 60000)}m ${Math.floor((duration % 60000) / 1000)}s`;
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50 dark:bg-gray-900">
              <TableHead>Execution ID</TableHead>
              <TableHead>Workflow</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Mode</TableHead>
              <TableHead>Started</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                <TableCell><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (!executions || executions.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-12 text-center">
        <div className="text-gray-500 dark:text-gray-400">
          No executions found
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50 dark:bg-gray-800/50">
              <TableHead className="font-semibold">Execution ID</TableHead>
              <TableHead className="font-semibold">Workflow</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Mode</TableHead>
              <TableHead className="font-semibold">Started</TableHead>
              <TableHead className="font-semibold">Duration</TableHead>
              <TableHead className="text-right font-semibold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {executions.map((execution) => (
              <TableRow 
                key={execution.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <TableCell className="font-mono text-sm text-gray-500">
                  {execution.id}
                </TableCell>
                <TableCell className="font-medium">
                  {execution.workflowData?.name || execution.workflowId || '-'}
                </TableCell>
                <TableCell>
                  <StatusBadge status={execution.finished ? (execution.stoppedAt ? 'success' : 'error') : 'running'} />
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                    {execution.mode || '-'}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-gray-500 dark:text-gray-400">
                  {execution.startedAt ? moment(execution.startedAt).format('MMM D, HH:mm:ss') : '-'}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                    <Clock className="w-3 h-3" />
                    {formatDuration(execution.startedAt, execution.stoppedAt)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end">
                    <Link to={createPageUrl('ExecutionDetails') + `?id=${execution.id}`}>
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default ExecutionTable;