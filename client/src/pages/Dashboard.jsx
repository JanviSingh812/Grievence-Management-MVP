import React, { useEffect, useState, useCallback } from 'react';
import { IconFileText, IconClock, IconCheck, IconHourglass, IconAlertTriangle, IconArrowRight } from '@tabler/icons-react';
import MetricCard from '../components/MetricCard';
import { Card, Pill, PriorityDot, Skeleton } from '../components/UI';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend } from 'chart.js';
import api from '../utils/api';
import useAutoRefresh from '../hooks/useAutoRefresh';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend);

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [trends, setTrends] = useState([]);
  const [liveFeed, setLiveFeed] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [analyticsData, trendsData, feedData] = await Promise.all([
        api.getAnalytics(),
        api.getTrends(7),
        api.getGrievances({ limit: 6, page: 1 }),
      ]);
      setAnalytics(analyticsData);
      setTrends(trendsData);
      setLiveFeed(feedData.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  useAutoRefresh(fetchData, 30000);

  const chartData = {
    labels: trends.map(t => t.label),
    datasets: [
      {
        fill: true,
        label: 'Intake',
        data: trends.map(t => t.intake),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.08)',
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#ef4444',
      },
      {
        fill: true,
        label: 'Resolved',
        data: trends.map(t => t.resolved),
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.08)',
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#22c55e',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { boxWidth: 8, font: { size: 11, family: 'Inter' }, usePointStyle: true, pointStyle: 'circle' } },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleFont: { size: 11, family: 'Inter' },
        bodyFont: { size: 11, family: 'Inter' },
        cornerRadius: 8,
        padding: 10,
      },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(148, 163, 184, 0.1)' }, ticks: { font: { size: 10, family: 'Inter' } } },
      x: { grid: { display: false }, ticks: { font: { size: 10, family: 'Inter' } } },
    },
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="animate-slide-up stagger-1">
          <MetricCard
            icon={<IconFileText size={14} />} label="Total Grievances"
            value={analytics?.total ?? '-'} deltaStr="Lifetime" deltaType="stable"
          />
        </div>
        <div className="animate-slide-up stagger-2">
          <MetricCard
            icon={<IconClock size={14} />} label="Pending Resolution"
            value={analytics?.pending ?? '-'} deltaStr="Needs action" deltaType="up"
          />
        </div>
        <div className="animate-slide-up stagger-3">
          <MetricCard
            icon={<IconCheck size={14} />} label="Resolved Today"
            value={analytics?.resolvedToday ?? '-'} deltaStr="Closed in last 24h" deltaType="down"
          />
        </div>
        <div className="animate-slide-up stagger-4">
          <MetricCard
            icon={<IconHourglass size={14} />} label="Avg. Resolution Time"
            value={`${analytics?.avgResolutionDays ?? '-'}d`} deltaStr="Current SLA avg" deltaType="down"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Live Feed */}
        <div className="lg:col-span-2 animate-fade-in">
          <Card title={<span className="live-indicator">Live Grievance Feed</span>} subtitle="Auto-updates every 30s" className="h-full">
            {loading ? <Skeleton lines={5} /> : (
              <div className="flex flex-col">
                {liveFeed.map((g, i) => (
                  <FeedItem key={g.id} id={g.id} title={g.title} meta={`${g.dept} · ${g.district}`} priority={g.priority} prioLabel={g.priority === 'high' ? 'High' : g.priority === 'med' ? 'Medium' : 'Low'} prioColor={g.priority === 'high' ? 'red' : g.priority === 'med' ? 'amber' : 'green'} district={g.district} status={g.status} />
                ))}
              </div>
            )}
            <div className="mt-3 text-center">
              <button
                onClick={() => window.location.href = '/tracking'}
                className="w-full py-2 flex items-center justify-center gap-1.5 text-[12px] font-medium rounded-lg border border-border-secondary hover:bg-background-secondary hover:border-border-primary transition-all"
              >
                View all grievances <IconArrowRight size={14} />
              </button>
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          {/* Department Load */}
          <div className="animate-fade-in">
            <Card title="Department Load">
              {loading ? <Skeleton lines={5} /> : (
                analytics?.departments?.map(d => (
                  <DeptRow key={d.name} name={d.name} rate={d.rate} count={d.count} />
                ))
              )}
            </Card>
          </div>

          {/* District Hotspots */}
          <div className="animate-fade-in">
            <Card title="District Hotspots" subtitle="Complaint density">
              {loading ? <Skeleton lines={3} /> : (
                <div className="grid grid-cols-3 gap-2">
                  {analytics?.hotspots?.slice(0, 6).map(h => (
                    <HotspotItem key={h.name} name={h.name.replace(' Delhi', '')} count={h.count} delta={h.delta} />
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Trend Chart */}
      <div className="animate-fade-in">
        <Card title="7-Day Resolution Trend" subtitle="Intake vs resolved per day">
          <div className="h-[220px] w-full">
            {trends.length > 0 ? (
              <Line data={chartData} options={chartOptions} />
            ) : (
              <div className="flex items-center justify-center h-full text-text-tertiary text-[13px]">Loading chart data...</div>
            )}
          </div>
        </Card>
      </div>

      {/* Overdue Alert Banner */}
      {analytics?.overdueCount > 0 && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-3 animate-slide-up">
          <IconAlertTriangle className="text-red-500 shrink-0" size={20} />
          <div className="flex-1">
            <div className="text-[13px] font-semibold text-red-500">{analytics.overdueCount} grievances have exceeded SLA</div>
            <div className="text-[11px] text-red-400 opacity-80">These require immediate escalation and intervention.</div>
          </div>
          <button onClick={() => window.location.href = '/tracking'} className="btn-secondary text-red-500 border-red-500/30 hover:bg-red-500/10">
            View Overdue
          </button>
        </div>
      )}
    </div>
  );
}

function FeedItem({ id, title, meta, priority, prioLabel, prioColor, district, status }) {
  return (
    <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-3 items-center py-2.5 border-b border-border-tertiary hover:bg-background-secondary hover:-mx-4 hover:px-4 rounded-lg cursor-pointer transition-all last:border-b-0 group">
      <PriorityDot priority={priority} />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-text-tertiary w-[72px] shrink-0">{id}</span>
          <span className="text-[12px] font-medium text-text-primary leading-tight truncate">{title}</span>
        </div>
        <div className="text-[10px] text-text-tertiary mt-0.5 ml-[80px]">{meta}</div>
      </div>
      <Pill color={prioColor}>{prioLabel}</Pill>
      <Pill color={status === 'Resolved' ? 'green' : status === 'Overdue' ? 'red' : status === 'In Progress' ? 'amber' : 'blue'}>{status}</Pill>
      <div className="text-[10px] text-text-tertiary text-right whitespace-nowrap group-hover:text-text-secondary">{district?.replace(' Delhi', '')}</div>
    </div>
  );
}

function DeptRow({ name, rate, count }) {
  const barColor = rate > 70 ? 'bg-emerald-500' : rate > 40 ? 'bg-amber-500' : 'bg-red-500';
  const pillColor = rate > 70 ? 'green' : rate > 40 ? 'amber' : 'red';

  return (
    <div className="flex items-center gap-2.5 py-2 border-b border-border-tertiary last:border-b-0 group hover:bg-background-secondary hover:-mx-2 hover:px-2 rounded-md transition-all">
      <span className="text-[12px] font-medium text-text-primary flex-1 truncate">{name}</span>
      <div className="flex-[2] bg-background-secondary rounded-full h-1.5 overflow-hidden">
        <div className={`h-1.5 rounded-full ${barColor} transition-all duration-700`} style={{ width: `${rate}%` }} />
      </div>
      <span className="text-[11px] text-text-tertiary min-w-[30px] text-right">{count?.toLocaleString('en-IN')}</span>
      <Pill color={pillColor} className="min-w-[38px] justify-center">{rate}%</Pill>
    </div>
  );
}

function HotspotItem({ name, count, delta }) {
  const color = delta === 'up' ? 'text-red-500' : delta === 'down' ? 'text-emerald-500' : 'text-blue-500';
  return (
    <div className="bg-background-secondary rounded-lg p-2.5 cursor-pointer hover:bg-background-primary hover:shadow-md hover:-translate-y-0.5 transition-all border border-transparent hover:border-border-secondary">
      <div className="text-[11px] font-medium text-text-secondary truncate">{name}</div>
      <div className={`text-[20px] font-bold my-0.5 ${color}`}>{count}</div>
      <div className={`text-[9px] font-semibold ${delta === 'up' ? 'text-red-400' : delta === 'down' ? 'text-emerald-400' : 'text-text-tertiary'}`}>
        {delta === 'up' ? '↑ Rising' : delta === 'down' ? '↓ Declining' : '= Stable'}
      </div>
    </div>
  );
}
