import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IconPlus, IconDownload, IconSun, IconMoon, IconBell } from '@tabler/icons-react';
import { useTheme } from './ThemeContext';
import { Badge } from './UI';
import api from '../utils/api';

const pageTitles = {
  '/dashboard': 'Dashboard Overview',
  '/intake': 'Intake & Routing',
  '/tracking': 'Grievance Tracker',
  '/analytics': 'Analytics & Patterns',
  '/transparency': 'Citizen Transparency Portal',
  '/reports': 'Reports & Accountability',
  '/notifications': 'Alerts & Notifications',
};

const pageBreadcrumbs = {
  '/dashboard': ['Overview', 'Dashboard'],
  '/intake': ['Overview', 'Intake & Routing'],
  '/tracking': ['Management', 'Tracking'],
  '/analytics': ['Management', 'Analytics'],
  '/transparency': ['Output', 'Citizen Portal'],
  '/reports': ['Output', 'Reports'],
  '/notifications': ['System', 'Alerts'],
};

export default function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [stats, setStats] = useState({ unreadNotifs: 0 });
  const [clock, setClock] = useState('');

  const title = pageTitles[location.pathname] || 'Dashboard Overview';
  const breadcrumb = pageBreadcrumbs[location.pathname] || ['Dashboard'];

  useEffect(() => {
    api.getOverviewStats().then(setStats).catch(() => {});
  }, [location]);

  useEffect(() => {
    const updateClock = () => {
      setClock(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }));
    };
    updateClock();
    const interval = setInterval(updateClock, 60000);
    return () => clearInterval(interval);
  }, []);

  const dateStr = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="bg-background-primary border-b border-border-tertiary px-6 h-[56px] flex items-center gap-3 shrink-0">
      {/* Breadcrumb + Title */}
      <div className="flex-1">
        <div className="flex items-center gap-1.5 text-[10px] text-text-tertiary mb-0.5">
          {breadcrumb.map((item, i) => (
            <span key={i}>
              {i > 0 && <span className="mx-1 opacity-50">/</span>}
              <span className={i === breadcrumb.length - 1 ? 'text-text-secondary font-medium' : ''}>{item}</span>
            </span>
          ))}
        </div>
        <h1 className="text-[15px] font-bold text-text-primary tracking-tight leading-tight">{title}</h1>
      </div>

      {/* Date & Clock */}
      <div className="text-right mr-2 hidden sm:block">
        <div className="text-[11px] text-text-secondary font-medium">{dateStr}</div>
        <div className="text-[10px] text-text-tertiary">{clock}</div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 items-center">
        <button
          onClick={toggleTheme}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-background-secondary transition-all"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {theme === 'light' ? <IconMoon size={16} /> : <IconSun size={16} />}
        </button>

        <button
          onClick={() => navigate('/notifications')}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-background-secondary transition-all relative"
          title="Notifications"
        >
          <IconBell size={16} />
          {stats.unreadNotifs > 0 && (
            <Badge count={stats.unreadNotifs} className="absolute -top-1 -right-1 scale-90" />
          )}
        </button>

        <button
          onClick={() => navigate('/intake')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-secondary bg-transparent text-[12px] text-text-primary hover:bg-background-secondary transition-all font-medium"
        >
          <IconPlus size={14} /> New Grievance
        </button>
        <button
          onClick={() => navigate('/reports')}
          className="btn-primary py-1.5"
        >
          <IconDownload size={14} /> Export Report
        </button>
      </div>
    </div>
  );
}
