import React, { useEffect, useState } from 'react';
import { Card, Pill, Skeleton } from '../components/UI';
import MetricCard from '../components/MetricCard';
import DistrictHeatmap from '../components/DistrictHeatmap';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Filler, Legend } from 'chart.js';
import api from '../utils/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Filler, Legend);

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAnalytics(), api.getTrends(14)])
      .then(([analyticsData, trendsData]) => {
        setAnalytics(analyticsData);
        setTrends(trendsData);
        setLoading(false);
      })
      .catch(err => { console.error(err); setLoading(false); });
  }, []);

  const catColors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

  const catData = {
    labels: analytics?.categories?.map(c => c.name.split('/')[0].trim()) || [],
    datasets: [{
      label: 'Complaints',
      data: analytics?.categories?.map(c => c.count) || [],
      backgroundColor: catColors.slice(0, analytics?.categories?.length || 0),
      borderRadius: 6,
      borderSkipped: false,
    }],
  };

  const doughnutData = {
    labels: analytics?.categories?.map(c => c.name.split('/')[0].trim()) || [],
    datasets: [{
      data: analytics?.categories?.map(c => c.count) || [],
      backgroundColor: catColors,
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  const trendData = {
    labels: trends.map(t => t.label),
    datasets: [{
      label: 'Resolution Rate (%)',
      data: trends.map(t => {
        const total = t.intake + t.resolved;
        return total > 0 ? Math.round((t.resolved / Math.max(t.intake, 1)) * 100) : 0;
      }),
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.08)',
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      pointBackgroundColor: '#3b82f6',
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        cornerRadius: 8,
        padding: 10,
        titleFont: { size: 11, family: 'Inter' },
        bodyFont: { size: 11, family: 'Inter' },
      },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(148, 163, 184, 0.1)' }, ticks: { font: { size: 10, family: 'Inter' } } },
      x: { grid: { display: false }, ticks: { font: { size: 9, family: 'Inter' }, maxRotation: 45 } },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'right',
        labels: { boxWidth: 8, font: { size: 10, family: 'Inter' }, usePointStyle: true, pointStyle: 'circle', padding: 12 },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        cornerRadius: 8,
        padding: 10,
      },
    },
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-4 gap-3">
          {[1,2,3,4].map(i => <div key={i} className="bg-background-primary border border-border-tertiary rounded-xl p-4"><Skeleton lines={3} /></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="animate-slide-up stagger-1">
          <MetricCard label="Resolution Rate" value={`${analytics?.resolutionRate ?? 0}%`} deltaStr="Overall performance" deltaType="down" />
        </div>
        <div className="animate-slide-up stagger-2">
          <MetricCard label="Avg. Resolution Time" value={`${analytics?.avgResolutionDays ?? 0}d`} deltaStr="Across all departments" deltaType="down" />
        </div>
        <div className="animate-slide-up stagger-3">
          <MetricCard label="Escalated" value={analytics?.escalatedCount ?? 0} deltaStr="Active escalations" deltaType="up" />
        </div>
        <div className="animate-slide-up stagger-4">
          <MetricCard label="Overdue" value={analytics?.overdueCount ?? 0} deltaStr="SLA breached" deltaType="up" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Bar chart */}
        <Card title="Complaints by Category" className="animate-fade-in">
          <div className="h-[260px] w-full mt-2">
            <Bar data={catData} options={chartOptions} />
          </div>
        </Card>

        {/* Doughnut chart */}
        <Card title="Category Distribution" className="animate-fade-in">
          <div className="h-[260px] w-full mt-2 flex items-center justify-center">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Trend */}
        <Card title="14-Day Resolution Trend" className="animate-fade-in">
          <div className="h-[260px] w-full mt-2">
            <Line data={trendData} options={chartOptions} />
          </div>
        </Card>

        {/* District Heatmap */}
        <Card title="District Complaint Heatmap" subtitle="Intensity by area" className="animate-fade-in">
          <DistrictHeatmap data={analytics?.hotspots || []} />
        </Card>
      </div>

      {/* Systemic Issues */}
      <Card
        title="Systemic Issues — Pattern Analysis"
        subtitle={<span className="text-red-500 font-medium">AI-identified recurring problems</span>}
        className="animate-fade-in"
      >
        <div className="flex flex-col gap-2 mt-2">
          {analytics?.systemicFlags?.length > 0 ? (
            analytics.systemicFlags.map((flag, i) => (
              <FlagItem
                key={i}
                title={flag.issue_pattern}
                desc={`${flag.density_threshold} complaints detected · ${flag.district}`}
                severity={flag.severity}
                color={flag.severity === 'Critical' ? 'red' : flag.severity === 'High' ? 'amber' : 'blue'}
              />
            ))
          ) : (
            <div className="text-center py-6 text-text-tertiary text-[13px]">No systemic issues detected.</div>
          )}
        </div>
      </Card>
    </div>
  );
}

function FlagItem({ title, desc, severity, color }) {
  const borderClass = color === 'red' ? 'border-l-red-500' : color === 'amber' ? 'border-l-amber-500' : 'border-l-blue-500';
  return (
    <div className={`flex items-center gap-3 p-3 bg-background-secondary rounded-lg border-l-[3px] ${borderClass} hover:bg-background-primary transition-all cursor-pointer`}>
      <div className="flex-1">
        <div className="text-[13px] font-semibold text-text-primary leading-snug">{title}</div>
        <div className="text-[11px] text-text-tertiary mt-0.5">{desc}</div>
      </div>
      <Pill color={color}>{severity}</Pill>
    </div>
  );
}
