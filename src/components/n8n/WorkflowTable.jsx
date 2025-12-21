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
import { Play, Power, PowerOff, History, Loader2 } from 'lucide-react';
import moment from 'moment';

const WorkflowTable = ({ 
  workflows, 
  isLoading, 
  onRun, 
  onToggleActive,
  togglingId
}) => {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50 dark:bg-gray-900">
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell><Skeleton className="h-8 w-32 ml-auto" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (!workflows || workflows.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-12 text-center">
        <div className="text-gray-500 dark:text-gray-400">
          No workflows found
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
              <TableHead className="font-semibold">ID</TableHead>
              <TableHead className="font-semibold">Name</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Created</TableHead>
              <TableHead className="font-semibold">Updated</TableHead>
              <TableHead className="text-right font-semibold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {workflows.map((workflow) => (
              <TableRow 
                key={workflow.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <TableCell className="font-mono text-sm text-gray-500">
                  {workflow.id}
                </TableCell>
                <TableCell className="font-medium">
                  {workflow.name}
                </TableCell>
                <TableCell>
                  <StatusBadge status={workflow.active} type="workflow" />
                </TableCell>
                <TableCell className="text-sm text-gray-500 dark:text-gray-400">
                  {workflow.createdAt ? moment(workflow.createdAt).format('MMM D, YYYY') : '-'}
                </TableCell>
                <TableCell className="text-sm text-gray-500 dark:text-gray-400">
                  {workflow.updatedAt ? moment(workflow.updatedAt).fromNow() : '-'}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    <Link to={createPageUrl('Executions') + `?workflowId=${workflow.id}`}>
                      <Button variant="ghost" size="sm" className="text-gray-600 dark:text-gray-400">
                        <History className="w-4 h-4 mr-1" />
                        History
                      </Button>
                    </Link>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onToggleActive(workflow)}
                      disabled={togglingId === workflow.id}
                      className={workflow.active ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'}
                    >
                      {togglingId === workflow.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : workflow.active ? (
                        <>
                          <PowerOff className="w-4 h-4 mr-1" />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <Power className="w-4 h-4 mr-1" />
                          Activate
                        </>
                      )}
                    </Button>
                    
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => onRun(workflow)}
                      className="bg-indigo-600 hover:bg-indigo-700"
                    >
                      <Play className="w-4 h-4 mr-1" />
                      Run
                    </Button>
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

export default WorkflowTable;