import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
  LayoutDashboard, 
  GitBranch, 
  PlayCircle, 
  Webhook, 
  Settings,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const Sidebar = ({ currentPage, isMobileOpen, onMobileClose }) => {
  const navItems = [
    { name: 'Workflows', icon: GitBranch, page: 'Workflows' },
    { name: 'Executions', icon: PlayCircle, page: 'Executions' },
    { name: 'Webhook Tester', icon: Webhook, page: 'WebhookTester' },
    { name: 'Settings', icon: Settings, page: 'N8nSettings' },
  ];

  const NavLink = ({ item }) => {
    const isActive = currentPage === item.page;
    const Icon = item.icon;
    
    return (
      <Link
        to={createPageUrl(item.page)}
        onClick={onMobileClose}
        className={`
          flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
          ${isActive 
            ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-medium shadow-sm' 
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
          }
        `}
      >
        <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
        <span>{item.name}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onMobileClose}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-50 h-full w-72 
        bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800
        transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:z-0
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                <GitBranch className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-gray-900 dark:text-white">n8n Monitor</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Control Panel</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={onMobileClose}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink key={item.page} item={item} />
            ))}
          </nav>
          
          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800">
            <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
              n8n Dashboard v1.0
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;