import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const DashboardLayout = ({ children, currentPage, onRefresh, isRefreshing }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <div className="flex">
        <Sidebar 
          currentPage={currentPage}
          isMobileOpen={isMobileMenuOpen}
          onMobileClose={() => setIsMobileMenuOpen(false)}
        />
        
        <div className="flex-1 min-w-0">
          <Navbar 
            onMenuClick={() => setIsMobileMenuOpen(true)}
            onRefresh={onRefresh}
            isRefreshing={isRefreshing}
          />
          
          <main className="p-4 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;