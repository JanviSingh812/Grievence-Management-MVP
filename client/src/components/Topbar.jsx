import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IconPlus, IconDownload } from '@tabler/icons-react';

const pageTitles = {
  '/dashboard': 'Dashboard Overview',
  '/intake': 'Intake & Routing',
  '/tracking': 'Grievance Tracker',
  '/analytics': 'Analytics & Patterns',
  '/transparency': 'Citizen Transparency Portal',
  '/reports': 'Reports & Accountability',
  '/notifications': 'Alerts & Notifications'
};

export default function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const title = pageTitles[location.pathname] || 'Dashboard Overview';
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="bg-background-primary border-b border-border-tertiary px-6 h-[52px] flex items-center gap-3 shrink-0">
      <span className="text-[15px] font-medium text-text-primary flex-1">{title}</span>
      <span className="text-[12px] text-text-secondary">{dateStr}</span>
      <div className="flex gap-2 items-center ml-2">
        <button 
          onClick={() => navigate('/intake')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border-secondary bg-transparent text-[12px] text-text-primary hover:bg-background-secondary transition-colors"
        >
          <IconPlus size={14} /> New Grievance
        </button>
        <button 
          onClick={() => navigate('/reports')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-transparent bg-background-info text-text-info text-[12px] hover:opacity-90 transition-opacity font-medium"
        >
          <IconDownload size={14} /> Export Report
        </button>
      </div>
    </div>
  );
}
