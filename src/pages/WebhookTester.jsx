import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Send, Loader2, Clock, CheckCircle2, XCircle, Trash2, History, Copy, Check } from 'lucide-react';
import { ThemeProvider } from '@/components/n8n/ThemeContext';
import { AuthProvider } from '@/components/n8n/AuthContext';
import DashboardLayout from '@/components/n8n/DashboardLayout';
import JsonViewer from '@/components/n8n/JsonViewer';
import { sendWebhook, getStoredAuth, getStoredSettings } from '@/components/n8n/ApiService';
import { createPageUrl } from '@/utils';
import { useToast } from '@/components/ui/use-toast';
import { Toaster } from '@/components/ui/toaster';
import moment from 'moment';

const WebhookTesterContent = () => {
  const [url, setUrl] = useState('');
  const [method, setMethod] = useState('POST');
  const [body, setBody] = useState('{\n  "key": "value"\n}');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [history, setHistory] = useState([]);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const settings = getStoredSettings();

  useEffect(() => {
    const auth = getStoredAuth() || JSON.parse(sessionStorage.getItem('n8n_auth') || 'null');
    if (!auth) { window.location.href = createPageUrl('N8nLogin'); return; }
    const savedHistory = localStorage.getItem('n8n_webhook_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (!url) setUrl(`${settings.baseUrl}/webhook/test`);
  }, []);

  const saveHistory = (entry) => {
    const newHistory = [entry, ...history].slice(0, 20);
    setHistory(newHistory);
    localStorage.setItem('n8n_webhook_history', JSON.stringify(newHistory));
  };

  const handleSend = async () => {
    if (!url) { toast({ title: 'Error', description: 'Please enter a webhook URL', variant: 'destructive' }); return; }
    setIsLoading(true);
    setResponse(null);
    try {
      let parsedBody = null;
      if (method !== 'GET' && body.trim()) parsedBody = JSON.parse(body);
      const result = await sendWebhook(url, method, parsedBody);
      setResponse(result);
      saveHistory({ id: Date.now(), url, method, body: parsedBody, response: result, timestamp: new Date().toISOString() });
    } catch (error) {
      if (error instanceof SyntaxError) toast({ title: 'Invalid JSON', description: 'Please check your request body format', variant: 'destructive' });
      else setResponse({ status: 0, statusText: 'Request Failed', body: { error: error.message }, duration: 0 });
    } finally {
      setIsLoading(false);
    }
  };

  const loadFromHistory = (entry) => { setUrl(entry.url); setMethod(entry.method); setBody(entry.body ? JSON.stringify(entry.body, null, 2) : ''); setResponse(entry.response); };
  const clearHistory = () => { setHistory([]); localStorage.removeItem('n8n_webhook_history'); };
  const copyUrl = () => { navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const getStatusColor = (status) => {
    if (status >= 200 && status < 300) return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    if (status >= 400 && status < 500) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    if (status >= 500) return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
  };

  return (
    <DashboardLayout currentPage="WebhookTester" onRefresh={() => {}} isRefreshing={false}>
      <div className="space-y-6">
        <div><h1 className="text-2xl font-bold text-gray-900 dark:text-white">Webhook Tester</h1><p className="text-gray-500 dark:text-gray-400">Test your n8n webhooks</p></div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-lg">Request</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Select value={method} onValueChange={setMethod}>
                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GET">GET</SelectItem>
                      <SelectItem value="POST">POST</SelectItem>
                      <SelectItem value="PUT">PUT</SelectItem>
                      <SelectItem value="DELETE">DELETE</SelectItem>
                      <SelectItem value="PATCH">PATCH</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="relative flex-1">
                    <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://your-n8n.com/webhook/..." className="pr-10" />
                    <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={copyUrl}>
                      {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                  <Button onClick={handleSend} disabled={isLoading} className="bg-indigo-600 hover:bg-indigo-700">
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4 mr-2" />Send</>}
                  </Button>
                </div>
                {method !== 'GET' && (
                  <div className="space-y-2">
                    <Label>Request Body (JSON)</Label>
                    <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder='{"key": "value"}' className="font-mono text-sm h-40" />
                  </div>
                )}
              </CardContent>
            </Card>

            {response && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Response</CardTitle>
                    <div className="flex items-center gap-3">
                      <Badge className={getStatusColor(response.status)}>{response.status} {response.statusText}</Badge>
                      <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400"><Clock className="w-4 h-4" />{response.duration}ms</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="body">
                    <TabsList><TabsTrigger value="body">Body</TabsTrigger><TabsTrigger value="headers">Headers</TabsTrigger></TabsList>
                    <TabsContent value="body" className="mt-4"><JsonViewer data={response.body} title="Response Body" defaultExpanded={true} /></TabsContent>
                    <TabsContent value="headers" className="mt-4"><JsonViewer data={response.headers} title="Response Headers" defaultExpanded={true} /></TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}
          </div>

          <div>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2"><History className="w-5 h-5" />History</CardTitle>
                  {history.length > 0 && <Button variant="ghost" size="sm" onClick={clearHistory}><Trash2 className="w-4 h-4" /></Button>}
                </div>
              </CardHeader>
              <CardContent>
                {history.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">No requests yet</div>
                ) : (
                  <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {history.map((entry) => (
                      <button key={entry.id} onClick={() => loadFromHistory(entry)} className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left">
                        <div className="flex items-center justify-between mb-1">
                          <Badge variant="outline" className="text-xs">{entry.method}</Badge>
                          <div className="flex items-center gap-1">
                            {entry.response?.status >= 200 && entry.response?.status < 300 ? <CheckCircle2 className="w-3 h-3 text-green-500" /> : <XCircle className="w-3 h-3 text-red-500" />}
                            <span className="text-xs text-gray-500">{entry.response?.status}</span>
                          </div>
                        </div>
                        <div className="text-sm font-mono text-gray-600 dark:text-gray-400 truncate">{entry.url}</div>
                        <div className="text-xs text-gray-400 mt-1">{moment(entry.timestamp).fromNow()}</div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <Toaster />
    </DashboardLayout>
  );
};

export default function WebhookTester() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WebhookTesterContent />
      </AuthProvider>
    </ThemeProvider>
  );
}