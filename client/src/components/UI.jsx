import React from 'react';

export function Card({ title, subtitle, children, className = '' }) {
  return (
    <div className={`bg-background-primary border border-border-tertiary rounded-lg p-4 ${className}`}>
      {(title || subtitle) && (
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-[13px] font-medium text-text-primary">{title}</span>
          {subtitle && <span className="text-[11px] text-text-secondary">{subtitle}</span>}
        </div>
      )}
      {children}
    </div>
  );
}

export function Pill({ color, children, className = '' }) {
  const colorMap = {
    red: 'bg-[#FCEBEB] text-[#A32D2D]',
    amber: 'bg-[#FAEEDA] text-[#854F0B]',
    green: 'bg-[#EAF3DE] text-[#3B6D11]',
    blue: 'bg-[#E6F1FB] text-[#185FA5]',
    gray: 'bg-[#F1EFE8] text-[#5F5E5A]'
  };
  const colorClass = colorMap[color] || colorMap.gray;
  
  return (
    <span className={`inline-flex items-center px-2 py-[3px] rounded-full text-[11px] font-medium ${colorClass} ${className}`}>
      {children}
    </span>
  );
}

export function PriorityDot({ priority, className = '' }) {
  const colorMap = {
    high: 'bg-[#E24B4A]',
    med: 'bg-[#EF9F27]',
    low: 'bg-[#1D9E75]'
  };
  
  return (
    <div className={`w-2 h-2 rounded-full shrink-0 ${colorMap[priority] || colorMap.low} ${className}`} />
  );
}
