import React from 'react';
import { Card, Pill } from '../components/UI';
import MetricCard from '../components/MetricCard';
import { Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Filler, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Filler, Legend);

export default function Analytics() {
  const catData = {
    labels: ['MCD', 'Jal Board', 'BSES', 'PWD', 'Revenue'],
    datasets: [{
      label: 'Complaints',
      data: [1847, 1203, 891, 672, 218],
      backgroundColor: ['#E24B4A', '#EF9F27', '#1D9E75', '#EF9F27', '#1D9E75'],
      borderRadius: 4
    }]
  };

  const monthData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Resolution Rate (%)',
      data: [62, 65, 68, 67, 69, 73],
      borderColor: '#378ADD',
      backgroundColor: 'rgba(55, 138, 221, 0.1)',
      fill: true,
      tension: 0.3
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 } } },
      x: { grid: { display: false }, ticks: { font: { size: 10 } } }
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <MetricCard label="Resolution Rate" value="73%" deltaStr="↑ 4pp this month" deltaType="down" />
        <MetricCard label="Repeat Complaints" value="12%" deltaStr="↑ 2pp — needs attention" deltaType="up" />
        <MetricCard label="Citizen Satisfaction" value="3.8/5" deltaStr="↑ from 3.4" deltaType="down" />
        <MetricCard label="Escalations" value="234" deltaStr="↑ 31 this week" deltaType="up" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Complaints by Category">
          <div className="h-[240px] w-full mt-2">
            <Bar data={catData} options={chartOptions} />
          </div>
        </Card>
        <Card title="Monthly Resolution Trend">
          <div className="h-[240px] w-full mt-2">
            <Line data={monthData} options={chartOptions} />
          </div>
        </Card>
      </div>

      <Card 
        title="Systemic Issues — Pattern Analysis" 
        subtitle={<span className="text-[#E24B4A]">AI-identified recurring problems</span>}
      >
        <div className="flex flex-col gap-2 mt-2">
          <FlagItem 
            title="Water supply disruption — Rohini Sector 7–14" 
            desc="387 complaints in 30 days · Same area · Infrastructure issue likely" 
            severity="Critical" 
            color="red" 
          />
          <FlagItem 
            title="Garbage pickup failure — Shahdara Zone 3" 
            desc="214 complaints in 15 days · Contractor non-compliance suspected" 
            severity="High" 
            color="amber" 
          />
          <FlagItem 
            title="Power outages — Dwarka Sub-City" 
            desc="178 complaints · Peak load hours 6–9pm pattern" 
            severity="High" 
            color="amber" 
          />
        </div>
      </Card>
    </div>
  );
}

function FlagItem({ title, desc, severity, color }) {
  const borderClass = color === 'red' ? 'border-l-[#E24B4A]' : 'border-l-[#EF9F27]';
  return (
    <div className={`flex items-center gap-3 p-2.5 bg-background-secondary rounded-md border-l-[3px] ${borderClass}`}>
      <div className="flex-1">
        <div className="text-[13px] font-medium text-text-primary leading-snug">{title}</div>
        <div className="text-[11px] text-text-secondary mt-0.5">{desc}</div>
      </div>
      <Pill color={color}>{severity}</Pill>
    </div>
  );
}
