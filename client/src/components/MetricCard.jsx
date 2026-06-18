import React from 'react';

export default function MetricCard({ icon, label, value, deltaStr, deltaType }) {
  const deltaColorClass = 
    deltaType === 'up' ? 'text-[#E24B4A]' : 
    deltaType === 'down' ? 'text-[#1D9E75]' : 
    'text-text-secondary';

  return (
    <div className="bg-background-primary border border-border-tertiary rounded-lg px-4 py-3.5 flex flex-col">
      <div className="text-[11px] text-text-secondary mb-1.5 flex items-center gap-1.5 font-medium">
        {icon}
        {label}
      </div>
      <div className="text-[26px] font-medium text-text-primary leading-none mb-1">
        {value}
      </div>
      <div className={`text-[11px] mt-1 ${deltaColorClass}`}>
        {deltaStr}
      </div>
    </div>
  );
}
