import React from 'react';
import AnimatedCounter from './AnimatedCounter';

export default function MetricCard({ icon, label, value, deltaStr, deltaType, className = '' }) {
  const deltaColorClass =
    deltaType === 'up' ? 'text-red-500' :
    deltaType === 'down' ? 'text-emerald-500' :
    'text-text-secondary';

  const accentBorder =
    deltaType === 'up' ? 'border-l-red-500' :
    deltaType === 'down' ? 'border-l-emerald-500' :
    'border-l-blue-500';

  // Parse numeric value for animation
  const numericStr = String(value).replace(/[^0-9.]/g, '');
  const numericValue = parseFloat(numericStr);
  const isNumeric = !isNaN(numericValue) && numericStr.length > 0;
  const prefix = String(value).match(/^[^0-9]*/)?.[0] || '';
  const suffix = String(value).match(/[^0-9.]*$/)?.[0] || '';

  return (
    <div className={`bg-background-primary border border-border-tertiary border-l-[3px] ${accentBorder} rounded-xl px-4 py-3.5 flex flex-col transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${className}`}>
      <div className="text-[11px] text-text-secondary mb-1.5 flex items-center gap-1.5 font-medium">
        {icon && <span className="opacity-60">{icon}</span>}
        {label}
      </div>
      <div className="text-[28px] font-bold text-text-primary leading-none mb-1 tracking-tight">
        {isNumeric ? (
          <AnimatedCounter value={numericValue} prefix={prefix} suffix={suffix} />
        ) : (
          <span className="animate-fade-in">{value}</span>
        )}
      </div>
      <div className={`text-[11px] mt-1 font-medium ${deltaColorClass}`}>
        {deltaStr}
      </div>
    </div>
  );
}
