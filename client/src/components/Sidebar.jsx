import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { IconLayoutDashboard, IconCirclePlus, IconListCheck, IconChartBar, IconSpeakerphone, IconFileAnalytics, IconBell, IconBuildingCommunity, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { Badge } from './UI';
import api from '../utils/api';

export default function Sidebar({ collapsed, onToggle }) {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    api.getOverviewStats()
      .then(data => setUnreadCount(data.unreadNotifs || 0))
      .catch(() => {});
  }, []);

  return (
    <div className={`${collapsed ? 'w-[60px]' : 'w-[230px]'} min-h-screen bg-background-primary border-r border-border-tertiary flex flex-col transition-all duration-300 relative`}>
      {/* Logo / Brand */}
      <div className={`px-3 pt-[18px] pb-3 border-b border-border-tertiary ${collapsed ? 'flex justify-center' : ''}`}>
        <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
            <IconBuildingCommunity size={17} className="text-white" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <div className="text-[13px] font-bold text-text-primary leading-tight tracking-tight">Delhi CM Office</div>
              <div className="text-[10px] text-text-tertiary mt-0.5 font-medium">Grievance Dashboard</div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto pb-3">
        {!collapsed && <div className="px-3 pt-4 pb-1 text-[9px] text-text-tertiary tracking-[.08em] uppercase font-semibold">Overview</div>}
        <NavItem to="/dashboard" icon={<IconLayoutDashboard size={17} />} label="Dashboard" collapsed={collapsed} />
        <NavItem to="/intake" icon={<IconCirclePlus size={17} />} label="Intake & Routing" collapsed={collapsed} />

        {!collapsed && <div className="px-3 pt-4 pb-1 text-[9px] text-text-tertiary tracking-[.08em] uppercase font-semibold">Management</div>}
        <NavItem to="/tracking" icon={<IconListCheck size={17} />} label="Tracking" collapsed={collapsed} />
        <NavItem to="/analytics" icon={<IconChartBar size={17} />} label="Analytics" collapsed={collapsed} />

        {!collapsed && <div className="px-3 pt-4 pb-1 text-[9px] text-text-tertiary tracking-[.08em] uppercase font-semibold">Output</div>}
        <NavItem to="/transparency" icon={<IconSpeakerphone size={17} />} label="Citizen Portal" collapsed={collapsed} />
        <NavItem to="/reports" icon={<IconFileAnalytics size={17} />} label="Reports" collapsed={collapsed} />

        {!collapsed && <div className="px-3 pt-4 pb-1 text-[9px] text-text-tertiary tracking-[.08em] uppercase font-semibold">System</div>}
        <NavItem to="/notifications" icon={<IconBell size={17} />} label="Alerts" badge={unreadCount} collapsed={collapsed} />
      </div>

      {/* User profile */}
      <div className={`px-3 py-3 border-t border-border-tertiary ${collapsed ? 'flex justify-center' : ''}`}>
        <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
            style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
            AK
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <div className="text-[12px] font-semibold text-text-primary">Arvind Kumar</div>
              <div className="text-[10px] text-text-tertiary font-medium">Chief Secretary</div>
            </div>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-[72px] w-6 h-6 rounded-full bg-background-primary border border-border-secondary flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-background-secondary transition-all shadow-sm z-10"
      >
        {collapsed ? <IconChevronRight size={12} /> : <IconChevronLeft size={12} />}
      </button>
    </div>
  );
}

function NavItem({ to, icon, label, badge, collapsed }) {
  return (
    <NavLink
      to={to}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        `flex items-center gap-2.5 ${collapsed ? 'px-0 justify-center' : 'px-3'} py-2 mx-2 my-[1px] rounded-lg cursor-pointer text-[13px] transition-all duration-200 relative group ${
          isActive
            ? 'bg-accent/10 text-accent font-semibold'
            : 'text-text-secondary hover:bg-background-secondary hover:text-text-primary'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-accent" />}
          <div className={`${collapsed ? '' : 'w-[18px]'} flex items-center justify-center shrink-0`}>{icon}</div>
          {!collapsed && <span className="truncate">{label}</span>}
          {!collapsed && badge > 0 && (
            <Badge count={badge} className="ml-auto" />
          )}
          {collapsed && badge > 0 && (
            <div className="absolute -top-0.5 -right-0.5">
              <Badge count={badge} />
            </div>
          )}
        </>
      )}
    </NavLink>
  );
}
