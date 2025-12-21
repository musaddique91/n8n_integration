// N8N API Service Layer
// Handles all API calls with authentication, retries, and error handling

// Environment configuration
export const N8N_CONFIG = {
  host: 'localhost',
  port: 5678,
  apiPrefix: 'api',
  version: 'v1',
  apiKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJiNDM2ZDVkZS1hOGFiLTQ3NzAtYjkzZC05YzA5OTZlMWM0YjYiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwiaWF0IjoxNzY0MjMwNzM3fQ.IovdQhP1E0bbZzwruh__ZUsw4UQraTpPyJXL42k3MqI',
};

// API endpoints
export const API_ENDPOINTS = {
  workflows: '/workflows',
  projects: '/projects',
  users: '/users',
  variables: '/variables',
  tags: '/tags',
  executions: '/executions',
};

// Build base URL from config
export const buildBaseUrl = (config = N8N_CONFIG) => {
  return `http://${config.host}:${config.port}`;
};

// Build API URL from config
export const buildApiUrl = (config = N8N_CONFIG) => {
  return `http://${config.host}:${config.port}/${config.apiPrefix}/${config.version}`;
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getStoredAuth = () => {
  const auth = localStorage.getItem('n8n_auth');
  return auth ? JSON.parse(auth) : null;
};

export const getStoredConfig = () => {
  const config = localStorage.getItem('n8n_config');
  return config ? JSON.parse(config) : N8N_CONFIG;
};

export const saveConfig = (config) => {
  localStorage.setItem('n8n_config', JSON.stringify(config));
};

export const getStoredSettings = () => {
  const settings = localStorage.getItem('n8n_settings');
  const config = getStoredConfig();
  return settings ? JSON.parse(settings) : {
    baseUrl: buildBaseUrl(config),
    pollingInterval: 5000
  };
};

export const saveSettings = (settings) => {
  localStorage.setItem('n8n_settings', JSON.stringify(settings));
};

export const saveAuth = (auth, remember = false) => {
  if (remember) {
    localStorage.setItem('n8n_auth', JSON.stringify(auth));
  } else {
    sessionStorage.setItem('n8n_auth', JSON.stringify(auth));
  }
};

export const clearAuth = () => {
  localStorage.removeItem('n8n_auth');
  sessionStorage.removeItem('n8n_auth');
};

export const getAuthHeader = () => {
  const auth = getStoredAuth() || JSON.parse(sessionStorage.getItem('n8n_auth') || 'null');
  if (!auth) return null;
  
  const credentials = btoa(`${auth.username}:${auth.password}`);
  return `Basic ${credentials}`;
};

// Main API request function with retry logic
export const apiRequest = async (endpoint, options = {}, retries = 3) => {
  const storedConfig = getStoredConfig();
  const apiUrl = buildApiUrl(storedConfig);
  const url = `${apiUrl}${endpoint}`;
  
  const authHeader = getAuthHeader();
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...(storedConfig.apiKey && { 'X-N8N-API-KEY': storedConfig.apiKey }),
    },
  };
  
  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };
  
  let lastError;
  
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(url, mergedOptions);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      // Handle empty responses
      const text = await response.text();
      return text ? JSON.parse(text) : {};
    } catch (error) {
      lastError = error;
      
      // Don't retry on auth errors
      if (error.message.includes('401') || error.message.includes('403')) {
        throw error;
      }
      
      // Exponential backoff
      if (attempt < retries - 1) {
        await delay(Math.pow(2, attempt) * 1000);
      }
    }
  }
  
  throw lastError;
};

// Workflow API calls
export const WorkflowAPI = {
  list: () => apiRequest(API_ENDPOINTS.workflows),
  
  get: (id) => apiRequest(`${API_ENDPOINTS.workflows}/${id}`),
  
  activate: (id) => apiRequest(`${API_ENDPOINTS.workflows}/${id}/activate`, { method: 'POST' }),
  
  deactivate: (id) => apiRequest(`${API_ENDPOINTS.workflows}/${id}/deactivate`, { method: 'POST' }),
  
  run: (id, payload = {}) => apiRequest(`${API_ENDPOINTS.workflows}/${id}/run`, {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
};

// Execution API calls
export const ExecutionAPI = {
  list: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.workflowId) searchParams.set('workflowId', params.workflowId);
    if (params.status) searchParams.set('status', params.status);
    if (params.limit) searchParams.set('limit', params.limit);
    if (params.lastId) searchParams.set('lastId', params.lastId);
    
    const query = searchParams.toString();
    return apiRequest(`${API_ENDPOINTS.executions}${query ? `?${query}` : ''}`);
  },
  
  get: (id) => apiRequest(`${API_ENDPOINTS.executions}/${id}`),
  
  delete: (id) => apiRequest(`${API_ENDPOINTS.executions}/${id}`, { method: 'DELETE' }),
};

// Project API calls
export const ProjectAPI = {
  list: () => apiRequest(API_ENDPOINTS.projects),
  get: (id) => apiRequest(`${API_ENDPOINTS.projects}/${id}`),
};

// User API calls
export const UserAPI = {
  list: () => apiRequest(API_ENDPOINTS.users),
  get: (id) => apiRequest(`${API_ENDPOINTS.users}/${id}`),
};

// Variable API calls
export const VariableAPI = {
  list: () => apiRequest(API_ENDPOINTS.variables),
  get: (id) => apiRequest(`${API_ENDPOINTS.variables}/${id}`),
  create: (data) => apiRequest(API_ENDPOINTS.variables, { method: 'POST', body: JSON.stringify(data) }),
  delete: (id) => apiRequest(`${API_ENDPOINTS.variables}/${id}`, { method: 'DELETE' }),
};

// Tag API calls
export const TagAPI = {
  list: () => apiRequest(API_ENDPOINTS.tags),
  get: (id) => apiRequest(`${API_ENDPOINTS.tags}/${id}`),
  create: (data) => apiRequest(API_ENDPOINTS.tags, { method: 'POST', body: JSON.stringify(data) }),
  delete: (id) => apiRequest(`${API_ENDPOINTS.tags}/${id}`, { method: 'DELETE' }),
};

// Test authentication
export const testAuth = async (baseUrl, username, password) => {
  const credentials = btoa(`${username}:${password}`);
  const url = `${baseUrl.replace(/\/$/, '')}/api/v1/workflows`;
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error('Authentication failed');
  }
  
  return true;
};

// Webhook tester
export const sendWebhook = async (url, method, body, headers = {}) => {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };
  
  if (method !== 'GET' && body) {
    options.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  
  const startTime = Date.now();
  const response = await fetch(url, options);
  const duration = Date.now() - startTime;
  
  const responseHeaders = {};
  response.headers.forEach((value, key) => {
    responseHeaders[key] = value;
  });
  
  let responseBody;
  try {
    responseBody = await response.json();
  } catch {
    responseBody = await response.text();
  }
  
  return {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
    body: responseBody,
    duration,
  };
};