import React, { useState, useEffect } from 'react';
import { Card, Pill, Skeleton } from '../components/UI';
import MetricCard from '../components/MetricCard';
import { IconFileAnalytics, IconDownload, IconFileSpreadsheet, IconPrinter } from '@tabler/icons-react';
import api from '../utils/api';

export default function Reports() {
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState('Monthly Summary');
  const [period, setPeriod] = useState('June 2026');
  const [format, setFormat] = useState('pdf');
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    api.getAnalytics().then(setAnalytics).catch(() => {});
  }, []);

  const handleGenerate = async () => {
    if (format === 'csv') {
      window.open(api.downloadCSV(), '_blank');
      return;
    }

    setLoading(true);
    try {
      const blob = await api.generatePDF({ reportType, period });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `cm_grievance_report_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report. Please ensure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const resolutionRate = analytics ? Math.round(((analytics.total - analytics.pending) / analytics.total) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="animate-slide-up stagger-1">
          <MetricCard label="Total Filed" value={analytics?.total ?? '-'} deltaStr="All time" deltaType="stable" />
        </div>
        <div className="animate-slide-up stagger-2">
          <MetricCard label="Total Resolved" value={analytics ? (analytics.total - analytics.pending) : '-'} deltaStr={`${resolutionRate}% resolution rate`} deltaType="down" />
        </div>
        <div className="animate-slide-up stagger-3">
          <MetricCard label="Pending SLA Breach" value={analytics?.overdueCount ?? '-'} deltaStr="Needs immediate action" deltaType="up" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Department Performance Table */}
        <Card title="Accountability — Department Performance" className="animate-fade-in">
          {analytics?.departments ? (
            <div className="flex flex-col">
              <div className="flex items-center gap-2 pb-2 text-[10px] text-text-tertiary border-b border-border-tertiary uppercase tracking-wide font-semibold">
                <span className="flex-1">Department</span>
                <span className="min-w-[55px] text-right">Assigned</span>
                <span className="min-w-[80px] text-right">Resolved</span>
                <span className="min-w-[50px] text-right">Rate</span>
              </div>
              {analytics.departments.map(d => (
                <DeptRow key={d.name} name={d.name} assigned={d.count} resolved={d.resolved} rate={d.rate} />
              ))}
            </div>
          ) : (
            <Skeleton lines={6} />
          )}
        </Card>

        {/* Generate Report */}
        <Card title="Generate Report" className="animate-fade-in">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-text-secondary font-medium">Report Type</label>
              <select value={reportType} onChange={e => setReportType(e.target.value)} className="form-input">
                <option>Monthly Summary</option>
                <option>Department Performance</option>
                <option>District Hotspot Analysis</option>
                <option>SLA Compliance</option>
                <option>CM Briefing Note</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-text-secondary font-medium">Period</label>
              <select value={period} onChange={e => setPeriod(e.target.value)} className="form-input">
                <option>June 2026</option>
                <option>May 2026</option>
                <option>Q1 2026</option>
                <option>Q2 2026</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-text-secondary font-medium">Format</label>
              <select value={format} onChange={e => setFormat(e.target.value)} className="form-input">
                <option value="pdf">PDF Report</option>
                <option value="csv">CSV Data Export</option>
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className={`mt-2 py-2.5 flex items-center justify-center gap-2 rounded-lg text-[13px] font-semibold transition-all ${
                loading
                  ? 'bg-background-secondary text-text-tertiary cursor-not-allowed'
                  : 'btn-primary w-full justify-center'
              }`}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  {format === 'csv' ? <IconFileSpreadsheet size={16} /> : <IconFileAnalytics size={16} />}
                  Generate & Download
                </>
              )}
            </button>

            <div className="text-[10px] text-text-tertiary mt-1 text-center">
              Reports include real-time data from the grievance database
            </div>
          </div>
        </Card>
      </div>

      {/* SLA Compliance Overview */}
      <Card title="SLA Compliance Overview" className="animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SLABox label="Within SLA (≤7 days)" percentage={analytics ? Math.max(0, 100 - Math.round((analytics.overdueCount / analytics.total) * 100)) : 0} color="emerald" />
          <SLABox label="At Risk (5-7 days)" percentage={12} color="amber" />
          <SLABox label="Breached (>7 days)" percentage={analytics ? Math.round((analytics.overdueCount / Math.max(analytics.total, 1)) * 100) : 0} color="red" />
        </div>
      </Card>
    </div>
  );
}

function DeptRow({ name, assigned, resolved, rate }) {
  const pillColor = rate > 70 ? 'green' : rate > 40 ? 'amber' : 'red';
  const barColor = rate > 70 ? 'bg-emerald-500' : rate > 40 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="flex items-center gap-2 py-2.5 border-b border-border-tertiary last:border-0 hover:bg-background-secondary hover:-mx-2 hover:px-2 rounded-md transition-all">
      <span className="flex-1 text-[12px] font-medium text-text-primary truncate">{name}</span>
      <span className="min-w-[55px] text-right text-[12px] text-text-secondary">{assigned}</span>
      <span className="min-w-[80px] text-right text-[12px] font-semibold text-text-primary">{resolved} <span className="text-text-tertiary font-normal">({rate}%)</span></span>
      <div className="min-w-[50px] flex justify-end">
        <Pill color={pillColor}>{rate}%</Pill>
      </div>
    </div>
  );
}

function SLABox({ label, percentage, color }) {
  const colorMap = {
    emerald: { bar: 'bg-emerald-500', text: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    amber: { bar: 'bg-amber-500', text: 'text-amber-500', bg: 'bg-amber-500/10' },
    red: { bar: 'bg-red-500', text: 'text-red-500', bg: 'bg-red-500/10' },
  };
  const c = colorMap[color];

  return (
    <div className={`p-4 rounded-lg ${c.bg} border border-transparent`}>
      <div className="text-[12px] text-text-secondary font-medium mb-2">{label}</div>
      <div className={`text-[28px] font-bold ${c.text} leading-none`}>{percentage}%</div>
      <div className="w-full bg-background-secondary rounded-full h-1.5 mt-3 overflow-hidden">
        <div className={`h-1.5 rounded-full ${c.bar} transition-all duration-700`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
