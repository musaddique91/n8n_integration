import React, { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Search, GitBranch, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { ThemeProvider } from '@/components/n8n/ThemeContext';
import { AuthProvider, useAuth } from '@/components/n8n/AuthContext';
import DashboardLayout from '@/components/n8n/DashboardLayout';
import WorkflowTable from '@/components/n8n/WorkflowTable';
import RunWorkflowModal from '@/components/n8n/RunWorkflowModal';
import { WorkflowAPI, getStoredAuth } from '@/components/n8n/ApiService';
import { createPageUrl } from '@/utils';
import { useToast } from '@/components/ui/use-toast';
import { Toaster } from '@/components/ui/toaster';

const WorkflowsContent = () => {
  const [workflows, setWorkflows] = useState([]);
  const [filteredWorkflows, setFilteredWorkflows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [isRunModalOpen, setIsRunModalOpen] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const { toast } = useToast();

  const fetchWorkflows = useCallback(async () => {
    try {
      const response = await WorkflowAPI.list();
      const workflowList = response.data || response || [];
      setWorkflows(workflowList);
      setFilteredWorkflows(workflowList);
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    const auth = getStoredAuth() || JSON.parse(sessionStorage.getItem('n8n_auth') || 'null');
    if (!auth) {
      window.location.href = createPageUrl('N8nLogin');
      return;
    }
    fetchWorkflows();
  }, [fetchWorkflows]);

  useEffect(() => {
    const filtered = workflows.filter(w => 
      w.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredWorkflows(filtered);
    setCurrentPage(1);
  }, [searchQuery, workflows]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchWorkflows();
  };

  const handleRunWorkflow = (workflow) => {
    setSelectedWorkflow(workflow);
    setIsRunModalOpen(true);
  };

  const handleToggleActive = async (workflow) => {
    setTogglingId(workflow.id);
    try {
      if (workflow.active) {
        await WorkflowAPI.deactivate(workflow.id);
        toast({ title: 'Workflow Deactivated', description: `"${workflow.name}" has been deactivated.` });
      } else {
        await WorkflowAPI.activate(workflow.id);
        toast({ title: 'Workflow Activated', description: `"${workflow.name}" is now active.` });
      }
      await fetchWorkflows();
    } catch (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setTogglingId(null);
    }
  };

  const totalPages = Math.ceil(filteredWorkflows.length / itemsPerPage);
  const paginatedWorkflows = filteredWorkflows.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const activeCount = workflows.filter(w => w.active).length;
  const inactiveCount = workflows.length - activeCount;

  return (
    <DashboardLayout currentPage="Workflows" onRefresh={handleRefresh} isRefreshing={isRefreshing}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Workflows</h1>
            <p className="text-gray-500 dark:text-gray-400">Manage your n8n workflows</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-900 border-indigo-100 dark:border-indigo-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
                  <GitBranch className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{workflows.length}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Total Workflows</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-green-50 to-white dark:from-green-900/20 dark:to-gray-900 border-green-100 dark:border-green-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{activeCount}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Active</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-900 border-gray-100 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <XCircle className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{inactiveCount}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Inactive</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search workflows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <WorkflowTable
          workflows={paginatedWorkflows}
          isLoading={isLoading}
          onRun={handleRunWorkflow}
          onToggleActive={handleToggleActive}
          togglingId={togglingId}
        />

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredWorkflows.length)} of {filteredWorkflows.length} workflows
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next</Button>
            </div>
          </div>
        )}

        <RunWorkflowModal workflow={selectedWorkflow} isOpen={isRunModalOpen} onClose={() => { setIsRunModalOpen(false); setSelectedWorkflow(null); }} />
      </div>
      <Toaster />
    </DashboardLayout>
  );
};

export default function Workflows() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WorkflowsContent />
      </AuthProvider>
    </ThemeProvider>
  );
}