import React from 'react';

export function Card({ title, subtitle, children, className = '', glass = false }) {
  return (
    <div className={`${glass ? 'glass' : 'bg-background-primary'} border border-border-tertiary rounded-xl p-4 transition-all duration-200 ${className}`}>
      {(title || subtitle) && (
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-[13px] font-semibold text-text-primary">{title}</span>
          {subtitle && <span className="text-[11px] text-text-secondary">{subtitle}</span>}
        </div>
      )}
      {children}
    </div>
  );
}

export function Pill({ color, children, className = '' }) {
  const colorMap = {
    red: 'bg-red-500/10 text-red-500 ring-1 ring-red-500/20',
    amber: 'bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20',
    green: 'bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20',
    blue: 'bg-blue-500/10 text-blue-500 ring-1 ring-blue-500/20',
    purple: 'bg-purple-500/10 text-purple-500 ring-1 ring-purple-500/20',
    gray: 'bg-gray-500/10 text-gray-500 ring-1 ring-gray-500/20',
  };
  const colorClass = colorMap[color] || colorMap.gray;

  return (
    <span className={`inline-flex items-center px-2 py-[3px] rounded-full text-[10px] font-semibold tracking-wide uppercase ${colorClass} ${className}`}>
      {children}
    </span>
  );
}

export function PriorityDot({ priority, className = '' }) {
  const colorMap = {
    high: 'bg-red-500 shadow-red-500/40',
    med: 'bg-amber-500 shadow-amber-500/40',
    low: 'bg-emerald-500 shadow-emerald-500/40',
  };

  return (
    <div className={`w-2 h-2 rounded-full shrink-0 shadow-sm ${colorMap[priority] || colorMap.low} ${className}`} />
  );
}

export function Skeleton({ className = '', lines = 1 }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`skeleton h-3 rounded ${i === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full'} ${className}`}
        />
      ))}
    </div>
  );
}

export function Badge({ count, className = '' }) {
  if (!count || count <= 0) return null;
  return (
    <span className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold ${className}`}>
      {count > 99 ? '99+' : count}
    </span>
  );
}

export function EmptyState({ icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {icon && <div className="text-text-tertiary mb-3">{icon}</div>}
      <div className="text-[14px] font-medium text-text-secondary">{title}</div>
      {description && <div className="text-[12px] text-text-tertiary mt-1 max-w-[300px]">{description}</div>}
    </div>
  );
}
