import React, { useEffect, useState } from 'react';
import { IconFileText, IconClock, IconCheck, IconHourglass } from '@tabler/icons-react';
import MetricCard from '../components/MetricCard';
import { Card, Pill, PriorityDot } from '../components/UI';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend);

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    // Fetch from backend
    fetch('http://localhost:5000/api/analytics')
      .then(res => res.json())
      .then(data => setAnalytics(data))
      .catch(err => console.error(err));
  }, []);

  const chartData = {
    labels: ['12 Jun', '13 Jun', '14 Jun', '15 Jun', '16 Jun', '17 Jun', '18 Jun'],
    datasets: [
      {
        fill: true,
        label: 'Intake',
        data: [210, 245, 305, 280, 220, 195, 312],
        borderColor: '#E24B4A',
        backgroundColor: 'rgba(226, 75, 74, 0.1)',
        tension: 0.4
      },
      {
        fill: true,
        label: 'Resolved',
        data: [150, 180, 220, 290, 260, 245, 223],
        borderColor: '#1D9E75',
        backgroundColor: 'rgba(29, 158, 117, 0.1)',
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11 } } }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 } } },
      x: { grid: { display: false }, ticks: { font: { size: 10 } } }
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <MetricCard 
          icon={<IconFileText size={14} />} label="Total Grievances" 
          value={analytics?.total?.toLocaleString() ?? "-"} deltaStr="Lifetime" deltaType="stable" 
        />
        <MetricCard 
          icon={<IconClock size={14} />} label="Pending Resolution" 
          value={analytics?.pending?.toLocaleString() ?? "-"} deltaStr="Needs action" deltaType="up" 
        />
        <MetricCard 
          icon={<IconCheck size={14} />} label="Resolved Today" 
          value={analytics?.resolvedToday?.toLocaleString() ?? "-"} deltaStr="Closed in last 24h" deltaType="down" 
        />
        <MetricCard 
          icon={<IconHourglass size={14} />} label="Avg. Resolution Time" 
          value={(analytics?.avgResolutionDays ?? "-") + "d"} deltaStr="Current SLA Avg" deltaType="down" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Live Feed */}
        <div className="lg:col-span-2">
          <Card title="Live Grievance Feed" subtitle="Auto-updates every 30s" className="h-full">
            <div className="flex flex-col">
              <FeedItem id="GR-24891" title="Broken water pipeline flooding road" meta="Jal Board · 2 min ago" priority="high" prioLabel="High" prioColor="red" district="Rohini" />
              <FeedItem id="GR-24890" title="Street light out for 3 weeks" meta="BSES · 8 min ago" priority="med" prioLabel="Medium" prioColor="amber" district="Dwarka" />
              <FeedItem id="GR-24889" title="Garbage not collected for 5 days" meta="MCD · 15 min ago" priority="high" prioLabel="High" prioColor="red" district="Shahdara" />
              <FeedItem id="GR-24888" title="Pothole on main arterial road" meta="PWD · 22 min ago" priority="low" prioLabel="Low" prioColor="green" district="Lajpat Nagar" />
              <FeedItem id="GR-24887" title="Encroachment on public footpath" meta="Revenue · 31 min ago" priority="med" prioLabel="Medium" prioColor="amber" district="Karol Bagh" />
            </div>
            <div className="mt-3 text-center">
              <button 
                onClick={() => window.location.href = '/tracking'}
                className="w-full py-1.5 flex items-center justify-center gap-1 text-[12px] rounded-md border border-border-secondary hover:bg-background-secondary transition-colors"
              >
                View all grievances &rarr;
              </button>
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card title="Department Load">
            {analytics?.departments ? analytics.departments.map(d => (
              <DeptRow key={d.name} name={d.name} rate={d.rate} count={d.count} />
            )) : (
              <>
                <DeptRow name="MCD" rate={82} count={1847} />
                <DeptRow name="Jal Board" rate={67} count={1203} />
                <DeptRow name="BSES" rate={54} count={891} />
                <DeptRow name="PWD" rate={71} count={672} />
                <DeptRow name="Revenue" rate={38} count={218} />
              </>
            )}
          </Card>

          <Card title="District Hotspots" subtitle="Complaints this week">
            <div className="grid grid-cols-3 gap-2">
              {analytics?.hotspots ? analytics.hotspots.map(h => (
                <HotspotItem key={h.name} name={h.name} count={h.count} delta={h.delta} />
              )) : (
                <>
                  <HotspotItem name="Rohini" count={892} delta="up" />
                  <HotspotItem name="Shahdara" count={734} delta="up" />
                  <HotspotItem name="Dwarka" count={612} delta="up" />
                  <HotspotItem name="Karol Bagh" count={487} delta="down" />
                  <HotspotItem name="Lajpat Nagar" count={391} delta="down" />
                  <HotspotItem name="Okhla" count={289} delta="stable" />
                </>
              )}
            </div>
          </Card>
        </div>
      </div>

      <Card title="7-Day Resolution Trend" subtitle="Intake vs resolved per day">
        <div className="h-[200px] w-full">
          <Line data={chartData} options={chartOptions} />
        </div>
      </Card>
    </div>
  );
}

function FeedItem({ id, title, meta, priority, prioLabel, prioColor, district }) {
  return (
    <div className="grid grid-cols-[auto_1fr_auto_auto] gap-3 items-center py-2.5 border-b border-border-tertiary hover:bg-background-secondary hover:-mx-4 hover:px-4 rounded-md cursor-pointer transition-all last:border-b-0">
      <PriorityDot priority={priority} />
      <div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-text-secondary w-[70px]">{id}</span>
          <span className="text-[13px] font-medium text-text-primary leading-tight">{title}</span>
        </div>
        <div className="text-[11px] text-text-secondary mt-0.5 ml-[78px]">{meta}</div>
      </div>
      <Pill color={prioColor}>{prioLabel}</Pill>
      <div className="text-[11px] text-text-secondary text-right whitespace-nowrap">{district}</div>
    </div>
  );
}

function DeptRow({ name, rate, count }) {
  const isRed = rate > 80;
  const isAmber = rate > 60 && rate <= 80;
  const barColor = isRed ? 'bg-[#378ADD]' /* The original HTML used blue for red pill weirdly, let's use the colors logically */ : isAmber ? 'bg-[#EF9F27]' : 'bg-[#1D9E75]';
  const pillColor = isRed ? 'red' : isAmber ? 'amber' : 'green';
  
  return (
    <div className="flex items-center gap-2.5 py-2 border-b border-border-tertiary last:border-b-0">
      <span className="text-[12px] font-medium text-text-primary flex-1">{name}</span>
      <div className="flex-[2] bg-background-secondary rounded-sm h-1.5 overflow-hidden">
        <div className={`h-1.5 rounded-sm ${barColor}`} style={{ width: `${rate}%` }} />
      </div>
      <span className="text-[11px] text-text-secondary min-w-[30px] text-right">{count.toLocaleString()}</span>
      <Pill color={pillColor} className="min-w-[36px] justify-center">{rate}%</Pill>
    </div>
  );
}

function HotspotItem({ name, count, delta }) {
  const color = count > 700 ? 'text-[#E24B4A]' : count > 500 ? 'text-[#EF9F27]' : 'text-[#1D9E75]';
  return (
    <div className="bg-background-secondary rounded-md p-2.5 cursor-pointer hover:bg-background-tertiary transition-colors">
      <div className="text-[12px] font-medium text-text-primary">{name}</div>
      <div className={`text-[20px] font-medium my-1 ${color}`}>{count}</div>
      <div className={`text-[10px] ${delta === 'up' ? 'text-[#E24B4A]' : delta === 'down' ? 'text-[#1D9E75]' : 'text-text-secondary'}`}>
        {delta === 'up' ? '↑' : delta === 'down' ? '↓' : '='} {delta !== 'stable' && 'change'}
      </div>
    </div>
  );
}
