import Layout from "./Layout.jsx";

import N8nLogin from "./N8nLogin";

import Home from "./Home";

import Workflows from "./Workflows";

import Executions from "./Executions";

import ExecutionDetails from "./ExecutionDetails";

import WebhookTester from "./WebhookTester";

import N8nSettings from "./N8nSettings";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    N8nLogin: N8nLogin,
    
    Home: Home,
    
    Workflows: Workflows,
    
    Executions: Executions,
    
    ExecutionDetails: ExecutionDetails,
    
    WebhookTester: WebhookTester,
    
    N8nSettings: N8nSettings,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<N8nLogin />} />
                
                
                <Route path="/N8nLogin" element={<N8nLogin />} />
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/Workflows" element={<Workflows />} />
                
                <Route path="/Executions" element={<Executions />} />
                
                <Route path="/ExecutionDetails" element={<ExecutionDetails />} />
                
                <Route path="/WebhookTester" element={<WebhookTester />} />
                
                <Route path="/N8nSettings" element={<N8nSettings />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}