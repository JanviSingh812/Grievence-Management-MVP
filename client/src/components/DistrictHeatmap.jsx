import React from 'react';

const districtPositions = [
  { name: 'North West Delhi', col: 0, row: 0 },
  { name: 'North Delhi', col: 1, row: 0 },
  { name: 'North East Delhi', col: 2, row: 0 },
  { name: 'West Delhi', col: 0, row: 1 },
  { name: 'Central Delhi', col: 1, row: 1 },
  { name: 'East Delhi', col: 2, row: 1 },
  { name: 'Shahdara', col: 3, row: 1 },
  { name: 'South West Delhi', col: 0, row: 2 },
  { name: 'New Delhi', col: 1, row: 2 },
  { name: 'South East Delhi', col: 2, row: 2 },
  { name: 'South Delhi', col: 1, row: 3 },
];

function getHeatColor(count, maxCount) {
  const ratio = maxCount > 0 ? count / maxCount : 0;
  if (ratio > 0.7) return { bg: 'bg-red-500/20', border: 'border-red-400/40', text: 'text-red-400', dot: 'bg-red-500' };
  if (ratio > 0.4) return { bg: 'bg-amber-500/15', border: 'border-amber-400/40', text: 'text-amber-400', dot: 'bg-amber-500' };
  return { bg: 'bg-emerald-500/15', border: 'border-emerald-400/40', text: 'text-emerald-400', dot: 'bg-emerald-500' };
}

export default function DistrictHeatmap({ data = [] }) {
  const maxCount = Math.max(...data.map(d => d.count), 1);

  return (
    <div className="grid grid-cols-4 gap-2">
      {districtPositions.map((pos) => {
        const districtData = data.find(d => d.name === pos.name) || { count: 0, resolved: 0, delta: 'stable' };
        const colors = getHeatColor(districtData.count, maxCount);
        const shortName = pos.name.replace(' Delhi', '').replace(' ', '\n');

        return (
          <div
            key={pos.name}
            className={`relative p-2.5 rounded-lg border ${colors.bg} ${colors.border} cursor-pointer transition-all duration-200 hover:scale-[1.03] hover:shadow-md group`}
            title={`${pos.name}: ${districtData.count} complaints`}
          >
            <div className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${colors.dot} ${districtData.count > maxCount * 0.6 ? 'animate-pulse-dot' : ''}`} />
            <div className="text-[10px] font-medium text-text-secondary leading-tight truncate">{shortName}</div>
            <div className={`text-[18px] font-semibold mt-0.5 leading-none ${colors.text}`}>
              {districtData.count}
            </div>
            <div className="text-[9px] text-text-tertiary mt-1">
              {districtData.resolved || 0} resolved
            </div>

            {/* Hover tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-background-primary border border-border-secondary rounded-md px-2.5 py-1.5 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 whitespace-nowrap">
              <div className="text-[11px] font-medium text-text-primary">{pos.name}</div>
              <div className="text-[10px] text-text-secondary">{districtData.count} total · {districtData.resolved || 0} resolved</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
