import React from 'react';
import { Card } from '../components/UI';

export default function Notifications() {
  return (
    <div className="max-w-4xl mx-auto w-full">
      <Card title="System Alerts & Notifications" subtitle={
        <button className="text-[11px] text-text-info hover:underline">Mark all read</button>
      }>
        <div className="flex flex-col mt-2">
          <NotifItem 
            dot="red" 
            title={<><strong>Critical:</strong> 387 water supply complaints flagged in Rohini — systemic issue detected by pattern engine</>} 
            time="2 minutes ago · Pattern Analysis" 
          />
          <NotifItem 
            dot="red" 
            title={<><strong>SLA Breach:</strong> GR-24882 (Sewage overflow near school, Mustafabad) exceeded 48-hour resolution window</>} 
            time="18 minutes ago · SLA Monitor" 
          />
          <NotifItem 
            dot="blue" 
            title="MCD department load at 82% — consider redistributing or escalating to additional contractors" 
            time="1 hour ago · Capacity Monitor" 
          />
          <NotifItem 
            dot="blue" 
            title="Weekly report ready: June 11–17, 2026 — 1,831 grievances filed, 1,340 resolved (73.2%)" 
            time="3 hours ago · Report Engine" 
          />
          <NotifItem 
            dot="gray" 
            title={<span className="text-text-secondary">SMS notifications sent to 223 citizens on grievance resolution</span>} 
            time="6 hours ago · Citizen Comms" 
          />
        </div>
      </Card>
    </div>
  );
}

function NotifItem({ dot, title, time }) {
  const dotColor = dot === 'red' ? 'bg-[#E24B4A]' : dot === 'blue' ? 'bg-[#378ADD]' : 'bg-border-tertiary';
  return (
    <div className="flex items-start gap-2.5 py-3 border-b border-border-tertiary last:border-0">
      <div className={`w-2 h-2 rounded-full shrink-0 mt-[5px] ${dotColor}`} />
      <div>
        <div className="text-[13px] text-text-primary leading-snug">{title}</div>
        <div className="text-[11px] text-text-secondary mt-1">{time}</div>
      </div>
    </div>
  );
}
