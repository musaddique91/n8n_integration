import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Save, Server, Clock, CheckCircle2, RefreshCw, Loader2, Trash2 } from 'lucide-react';
import { ThemeProvider } from '@/components/n8n/ThemeContext';
import { AuthProvider, useAuth } from '@/components/n8n/AuthContext';
import DashboardLayout from '@/components/n8n/DashboardLayout';
import { getStoredSettings, saveSettings, getStoredAuth, clearAuth, getStoredConfig, saveConfig, N8N_CONFIG } from '@/components/n8n/ApiService';
import { createPageUrl } from '@/utils';
import { useToast } from '@/components/ui/use-toast';
import { Toaster } from '@/components/ui/toaster';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const SettingsContent = () => {
  const [host, setHost] = useState('localhost');
  const [port, setPort] = useState('5678');
  const [apiPrefix, setApiPrefix] = useState('api');
  const [version, setVersion] = useState('v1');
  const [apiKey, setApiKey] = useState('');
  const [pollingInterval, setPollingInterval] = useState(5000);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const auth = getStoredAuth() || JSON.parse(sessionStorage.getItem('n8n_auth') || 'null');
    if (!auth) { window.location.href = createPageUrl('N8nLogin'); return; }
    const config = getStoredConfig();
    const settings = getStoredSettings();
    setHost(config.host || 'localhost');
    setPort(config.port?.toString() || '5678');
    setApiPrefix(config.apiPrefix || 'api');
    setVersion(config.version || 'v1');
    setApiKey(config.apiKey || '');
    setPollingInterval(settings.pollingInterval || 5000);
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    const config = { host, port: parseInt(port, 10), apiPrefix, version, apiKey };
    saveConfig(config);
    saveSettings({ baseUrl: `http://${host}:${port}`, pollingInterval: parseInt(pollingInterval, 10) });
    setTimeout(() => {
      setIsSaving(false);
      setSaved(true);
      toast({ title: 'Settings Saved', description: 'Your settings have been updated.' });
      setTimeout(() => setSaved(false), 3000);
    }, 500);
  };

  const handleClearData = () => {
    localStorage.removeItem('n8n_webhook_history');
    localStorage.removeItem('n8n_settings');
    clearAuth();
    setShowClearDialog(false);
    toast({ title: 'Data Cleared', description: 'All local data has been cleared.' });
    setTimeout(() => { window.location.href = createPageUrl('N8nLogin'); }, 1000);
  };

  return (
    <DashboardLayout currentPage="N8nSettings" onRefresh={() => {}} isRefreshing={false}>
      <div className="max-w-2xl space-y-6">
        <div><h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1><p className="text-gray-500 dark:text-gray-400">Configure your n8n connection</p></div>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Server className="w-5 h-5" />Connection Settings</CardTitle><CardDescription>Configure how the dashboard connects to your n8n instance</CardDescription></CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="host">Host</Label>
                <Input id="host" value={host} onChange={(e) => setHost(e.target.value)} placeholder="localhost" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="port">Port</Label>
                <Input id="port" type="number" value={port} onChange={(e) => setPort(e.target.value)} placeholder="5678" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="apiPrefix">API Prefix</Label>
                <Input id="apiPrefix" value={apiPrefix} onChange={(e) => setApiPrefix(e.target.value)} placeholder="api" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="version">API Version</Label>
                <Input id="version" value={version} onChange={(e) => setVersion(e.target.value)} placeholder="v1" />
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">API URL: http://{host}:{port}/{apiPrefix}/{version}</p>
            <div className="space-y-2">
              <Label htmlFor="apiKey">N8N API Key</Label>
              <Input id="apiKey" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Enter your n8n API key" />
              <p className="text-sm text-gray-500 dark:text-gray-400">API key for authentication (sent as X-N8N-API-KEY header)</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pollingInterval" className="flex items-center gap-2"><Clock className="w-4 h-4" />Polling Interval (ms)</Label>
              <Input id="pollingInterval" type="number" min="1000" max="60000" step="1000" value={pollingInterval} onChange={(e) => setPollingInterval(e.target.value)} />
              <p className="text-sm text-gray-500 dark:text-gray-400">How often to check for execution updates (1000-60000ms)</p>
            </div>
            <Button onClick={handleSave} disabled={isSaving} className="bg-indigo-600 hover:bg-indigo-700">
              {isSaving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</> : saved ? <><CheckCircle2 className="w-4 h-4 mr-2" />Saved!</> : <><Save className="w-4 h-4 mr-2" />Save Settings</>}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-red-200 dark:border-red-900">
          <CardHeader><CardTitle className="text-red-600 dark:text-red-400">Danger Zone</CardTitle><CardDescription>Irreversible actions</CardDescription></CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <div>
                <div className="font-medium text-red-700 dark:text-red-400">Clear All Local Data</div>
                <div className="text-sm text-red-600 dark:text-red-500">This will clear all stored credentials, settings, and history</div>
              </div>
              <Button variant="destructive" onClick={() => setShowClearDialog(true)}><Trash2 className="w-4 h-4 mr-2" />Clear Data</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>About</CardTitle></CardHeader>
          <CardContent className="text-sm text-gray-500 dark:text-gray-400 space-y-2">
            <p><strong>n8n Monitor Dashboard</strong> v1.0.0</p>
            <p>A web-based control panel for monitoring and managing n8n workflow automation instances.</p>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Clear All Local Data?</DialogTitle><DialogDescription>This will permanently delete all stored credentials, settings, and webhook history. You will be logged out.</DialogDescription></DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowClearDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleClearData}>Yes, Clear Everything</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Toaster />
    </DashboardLayout>
  );
};

export default function N8nSettings() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SettingsContent />
      </AuthProvider>
    </ThemeProvider>
  );
}