import React from 'react';
import { NavLink } from 'react-router-dom';
import { IconLayoutDashboard, IconCirclePlus, IconListCheck, IconChartBar, IconSpeakerphone, IconFileAnalytics, IconBell, IconBuildingCommunity } from '@tabler/icons-react';

export default function Sidebar() {
  return (
    <div className="w-[220px] min-w-[220px] bg-background-primary border-r border-border-tertiary flex flex-col p-0">
      <div className="px-4 pt-[18px] pb-3 border-b border-border-tertiary">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-7 h-7 bg-background-info rounded-md flex items-center justify-center">
            <IconBuildingCommunity size={16} className="text-text-info" />
          </div>
          <div>
            <div className="text-[14px] font-medium text-text-primary leading-tight">Delhi CM Office</div>
            <div className="text-[11px] text-text-secondary mt-0.5">Grievance Dashboard</div>
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto pb-3">
        <div className="px-2 pt-3 pb-1 text-[10px] text-text-tertiary tracking-[.06em] uppercase font-medium">Overview</div>
        <NavItem to="/dashboard" icon={<IconLayoutDashboard size={16} />} label="Dashboard" />
        <NavItem to="/intake" icon={<IconCirclePlus size={16} />} label="Intake & Routing" badge="3" />
        
        <div className="px-2 pt-3 pb-1 text-[10px] text-text-tertiary tracking-[.06em] uppercase font-medium">Management</div>
        <NavItem to="/tracking" icon={<IconListCheck size={16} />} label="Tracking" />
        <NavItem to="/analytics" icon={<IconChartBar size={16} />} label="Analytics" />
        
        <div className="px-2 pt-3 pb-1 text-[10px] text-text-tertiary tracking-[.06em] uppercase font-medium">Output</div>
        <NavItem to="/transparency" icon={<IconSpeakerphone size={16} />} label="Citizen Portal" />
        <NavItem to="/reports" icon={<IconFileAnalytics size={16} />} label="Reports" />
        
        <div className="px-2 pt-3 pb-1 text-[10px] text-text-tertiary tracking-[.06em] uppercase font-medium">System</div>
        <NavItem to="/notifications" icon={<IconBell size={16} />} label="Alerts" badge="5" />
      </div>
      
      <div className="px-4 py-3 border-t border-border-tertiary">
        <div className="flex items-center gap-2">
          <div className="w-[30px] h-[30px] rounded-full bg-background-info flex items-center justify-center text-[11px] font-medium text-text-info">AK</div>
          <div>
            <div className="text-[12px] font-medium text-text-primary">Arvind Kumar</div>
            <div className="text-[10px] text-text-secondary">Chief Secretary</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NavItem({ to, icon, label, badge }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-2.5 px-3 py-2 mx-2 my-[1px] rounded-md cursor-pointer text-[13px] transition-colors ${
          isActive 
            ? 'bg-background-info text-text-info font-medium' 
            : 'text-text-secondary hover:bg-background-secondary'
        }`
      }
    >
      <div className="w-[18px] flex items-center justify-center">{icon}</div>
      <span>{label}</span>
      {badge && (
        <span className="ml-auto bg-background-danger text-text-danger text-[10px] px-1.5 py-0.5 rounded-[10px] font-medium">
          {badge}
        </span>
      )}
    </NavLink>
  );
}
