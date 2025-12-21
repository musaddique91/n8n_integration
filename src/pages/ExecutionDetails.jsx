import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Clock, CheckCircle2, XCircle, AlertTriangle, ChevronDown, ChevronRight, Loader2 } from 'lucide-react';
import moment from 'moment';
import { ThemeProvider } from '@/components/n8n/ThemeContext';
import { AuthProvider } from '@/components/n8n/AuthContext';
import DashboardLayout from '@/components/n8n/DashboardLayout';
import StatusBadge from '@/components/n8n/StatusBadge';
import JsonViewer from '@/components/n8n/JsonViewer';
import { ExecutionAPI, getStoredAuth, getStoredSettings } from '@/components/n8n/ApiService';
import { useToast } from '@/components/ui/use-toast';
import { Toaster } from '@/components/ui/toaster';

const NodeStep = ({ node, data }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const executionData = data?.executionData?.resultData?.runData?.[node.name];
  const nodeRun = executionData?.[0];
  const executionTime = nodeRun?.executionTime;
  const hasError = nodeRun?.error;
  const inputData = nodeRun?.inputData;
  const outputData = nodeRun?.outputData;

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
      <button onClick={() => setIsExpanded(!isExpanded)} className={`w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${hasError ? 'bg-red-50 dark:bg-red-900/10' : 'bg-white dark:bg-gray-900'}`}>
        <div className="flex items-center gap-3">
          {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-500" /> : <ChevronRight className="w-4 h-4 text-gray-500" />}
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${hasError ? 'bg-red-100 dark:bg-red-900/30' : 'bg-indigo-100 dark:bg-indigo-900/30'}`}>
            {hasError ? <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" /> : <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">{node.name}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{node.type}</div>
          </div>
        </div>
        {executionTime && <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400"><Clock className="w-3 h-3" />{executionTime}ms</div>}
      </button>
      {isExpanded && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-4 bg-gray-50 dark:bg-gray-800/50">
          {hasError && <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>Error</AlertTitle><AlertDescription className="font-mono text-sm">{nodeRun.error.message || JSON.stringify(nodeRun.error)}</AlertDescription></Alert>}
          {inputData && <JsonViewer data={inputData} title="Input Data" defaultExpanded={false} />}
          {outputData && <JsonViewer data={outputData} title="Output Data" defaultExpanded={false} />}
        </div>
      )}
    </div>
  );
};

const ExecutionDetailsContent = () => {
  const [execution, setExecution] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const { toast } = useToast();
  const urlParams = new URLSearchParams(window.location.search);
  const executionId = urlParams.get('id');
  const settings = getStoredSettings();

  const fetchExecution = useCallback(async () => {
    if (!executionId) return;
    try {
      const data = await ExecutionAPI.get(executionId);
      setExecution(data);
      setIsPolling(!data.finished);
    } catch (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [executionId, toast]);

  useEffect(() => {
    const auth = getStoredAuth() || JSON.parse(sessionStorage.getItem('n8n_auth') || 'null');
    if (!auth) { window.location.href = createPageUrl('N8nLogin'); return; }
    fetchExecution();
  }, [fetchExecution]);

  useEffect(() => {
    if (!isPolling) return;
    const interval = setInterval(() => fetchExecution(), settings.pollingInterval || 5000);
    return () => clearInterval(interval);
  }, [isPolling, fetchExecution, settings.pollingInterval]);

  const handleRefresh = () => { setIsRefreshing(true); fetchExecution(); };

  const formatDuration = (startTime, endTime) => {
    if (!startTime || !endTime) return '-';
    const duration = moment(endTime).diff(moment(startTime));
    if (duration < 1000) return `${duration}ms`;
    if (duration < 60000) return `${(duration / 1000).toFixed(2)}s`;
    return `${Math.floor(duration / 60000)}m ${Math.floor((duration % 60000) / 1000)}s`;
  };

  if (isLoading) {
    return (
      <DashboardLayout currentPage="Executions" onRefresh={handleRefresh} isRefreshing={isRefreshing}>
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
          <div className="space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!execution) {
    return (
      <DashboardLayout currentPage="Executions" onRefresh={handleRefresh} isRefreshing={isRefreshing}>
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">Execution not found</p>
          <Link to={createPageUrl('Executions')}><Button className="mt-4">Back to Executions</Button></Link>
        </div>
      </DashboardLayout>
    );
  }

  const nodes = execution?.workflowData?.nodes || [];
  const isFinished = execution?.finished;
  const hasError = isFinished && !execution?.stoppedAt;

  return (
    <DashboardLayout currentPage="Executions" onRefresh={handleRefresh} isRefreshing={isRefreshing}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('Executions')}><Button variant="ghost" size="icon"><ArrowLeft className="w-5 h-5" /></Button></Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Execution #{execution.id}</h1>
              <p className="text-gray-500 dark:text-gray-400">{execution.workflowData?.name || 'Unknown Workflow'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isPolling && <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-sm"><Loader2 className="w-4 h-4 animate-spin" />Auto-refreshing</div>}
            <StatusBadge status={isFinished ? (hasError ? 'error' : 'success') : 'running'} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card><CardContent className="p-4"><div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Status</div><StatusBadge status={isFinished ? (hasError ? 'error' : 'success') : 'running'} /></CardContent></Card>
          <Card><CardContent className="p-4"><div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Mode</div><div className="font-medium capitalize">{execution.mode || '-'}</div></CardContent></Card>
          <Card><CardContent className="p-4"><div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Started</div><div className="font-medium">{execution.startedAt ? moment(execution.startedAt).format('MMM D, HH:mm:ss') : '-'}</div></CardContent></Card>
          <Card><CardContent className="p-4"><div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Duration</div><div className="flex items-center gap-1 font-medium"><Clock className="w-4 h-4 text-gray-400" />{formatDuration(execution.startedAt, execution.stoppedAt)}</div></CardContent></Card>
        </div>

        {hasError && execution.data?.resultData?.error && (
          <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>Execution Error</AlertTitle><AlertDescription className="font-mono text-sm">{execution.data.resultData.error.message || JSON.stringify(execution.data.resultData.error)}</AlertDescription></Alert>
        )}

        <Card>
          <CardHeader><CardTitle className="text-lg">Execution Steps</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {nodes.length > 0 ? nodes.map((node, index) => <NodeStep key={index} node={node} data={execution.data || execution} />) : <div className="text-center py-8 text-gray-500 dark:text-gray-400">No node execution data available</div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Raw Execution Data</CardTitle></CardHeader>
          <CardContent><JsonViewer data={execution} title="Full Execution Object" defaultExpanded={false} maxHeight={500} /></CardContent>
        </Card>
      </div>
      <Toaster />
    </DashboardLayout>
  );
};

export default function ExecutionDetails() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ExecutionDetailsContent />
      </AuthProvider>
    </ThemeProvider>
  );
}