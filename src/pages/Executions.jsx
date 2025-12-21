import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RefreshCw, CheckCircle2, XCircle, Activity, Filter } from 'lucide-react';
import { ThemeProvider } from '@/components/n8n/ThemeContext';
import { AuthProvider } from '@/components/n8n/AuthContext';
import DashboardLayout from '@/components/n8n/DashboardLayout';
import ExecutionTable from '@/components/n8n/ExecutionTable';
import { ExecutionAPI, WorkflowAPI, getStoredAuth } from '@/components/n8n/ApiService';
import { createPageUrl } from '@/utils';
import { useToast } from '@/components/ui/use-toast';
import { Toaster } from '@/components/ui/toaster';
import { Label } from '@/components/ui/label';

const ExecutionsContent = () => {
  const [executions, setExecutions] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [workflowFilter, setWorkflowFilter] = useState('all');
  const [hasMore, setHasMore] = useState(true);
  const [lastId, setLastId] = useState(null);
  const itemsPerPage = 20;
  
  const { toast } = useToast();
  const urlParams = new URLSearchParams(window.location.search);
  const urlWorkflowId = urlParams.get('workflowId');

  const fetchWorkflows = useCallback(async () => {
    try {
      const response = await WorkflowAPI.list();
      setWorkflows(response.data || response || []);
    } catch (error) {
      console.error('Failed to fetch workflows:', error);
    }
  }, []);

  const fetchExecutions = useCallback(async (reset = false) => {
    try {
      const params = { limit: itemsPerPage };
      if (workflowFilter !== 'all') params.workflowId = workflowFilter;
      else if (urlWorkflowId) params.workflowId = urlWorkflowId;
      if (statusFilter !== 'all') params.status = statusFilter;
      if (!reset && lastId) params.lastId = lastId;
      
      const response = await ExecutionAPI.list(params);
      const executionList = response.data || response || [];
      
      if (reset) setExecutions(executionList);
      else setExecutions(prev => [...prev, ...executionList]);
      
      setHasMore(executionList.length === itemsPerPage);
      if (executionList.length > 0) setLastId(executionList[executionList.length - 1].id);
    } catch (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [statusFilter, workflowFilter, urlWorkflowId, lastId, toast]);

  useEffect(() => {
    const auth = getStoredAuth() || JSON.parse(sessionStorage.getItem('n8n_auth') || 'null');
    if (!auth) {
      window.location.href = createPageUrl('N8nLogin');
      return;
    }
    fetchWorkflows();
  }, [fetchWorkflows]);

  useEffect(() => {
    if (urlWorkflowId) setWorkflowFilter(urlWorkflowId);
  }, [urlWorkflowId]);

  useEffect(() => {
    const auth = getStoredAuth() || JSON.parse(sessionStorage.getItem('n8n_auth') || 'null');
    if (auth) {
      setLastId(null);
      setExecutions([]);
      setIsLoading(true);
      fetchExecutions(true);
    }
  }, [statusFilter, workflowFilter]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setLastId(null);
    fetchExecutions(true);
  };

  const loadMore = () => {
    if (hasMore && !isLoading) fetchExecutions(false);
  };

  const successCount = executions.filter(e => e.finished && e.stoppedAt).length;
  const errorCount = executions.filter(e => e.finished && !e.stoppedAt).length;
  const runningCount = executions.filter(e => !e.finished).length;

  return (
    <DashboardLayout currentPage="Executions" onRefresh={handleRefresh} isRefreshing={isRefreshing}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Executions</h1>
          <p className="text-gray-500 dark:text-gray-400">Monitor workflow execution history</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-green-50 to-white dark:from-green-900/20 dark:to-gray-900 border-green-100 dark:border-green-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{successCount}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Successful</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-red-50 to-white dark:from-red-900/20 dark:to-gray-900 border-red-100 dark:border-red-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/50 flex items-center justify-center">
                  <XCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{errorCount}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Errors</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 border-blue-100 dark:border-blue-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{runningCount}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Running</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <Label className="text-sm text-gray-500 dark:text-gray-400">Filters:</Label>
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="waiting">Waiting</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={workflowFilter} onValueChange={setWorkflowFilter}>
            <SelectTrigger className="w-full sm:w-56"><SelectValue placeholder="Workflow" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Workflows</SelectItem>
              {workflows.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
            </SelectContent>
          </Select>
          
          <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing} className="ml-auto">
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <ExecutionTable executions={executions} isLoading={isLoading} />

        {hasMore && !isLoading && (
          <div className="flex justify-center">
            <Button variant="outline" onClick={loadMore}>Load More</Button>
          </div>
        )}
      </div>
      <Toaster />
    </DashboardLayout>
  );
};

export default function Executions() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ExecutionsContent />
      </AuthProvider>
    </ThemeProvider>
  );
}