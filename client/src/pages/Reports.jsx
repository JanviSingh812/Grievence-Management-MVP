import React, { useState } from 'react';
import { Card } from '../components/UI';
import MetricCard from '../components/MetricCard';
import { IconFileAnalytics } from '@tabler/icons-react';

export default function Reports() {
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/reports/generate', {
        method: 'POST',
      });
      
      if (!response.ok) throw new Error('Network response was not ok');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'department_report.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <MetricCard label="Total Filed (June)" value="9,312" deltaStr="↑ 8% vs May" deltaType="up" />
        <MetricCard label="Total Resolved" value="6,801" deltaStr="73% resolution rate" deltaType="down" />
        <MetricCard label="Pending SLA Breach" value="234" deltaStr="Needs action" deltaType="up" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Accountability — Dept. Performance">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 pb-1.5 text-[11px] text-text-secondary border-b border-border-tertiary">
              <span className="flex-1">Department</span>
              <span className="min-w-[60px] text-right">Assigned</span>
              <span className="min-w-[60px] text-right">Resolved</span>
              <span className="min-w-[60px] text-right">Avg. Days</span>
            </div>
            <DeptRow name="Revenue" assigned="218" resolved="204 (94%)" avg="3.1" color="green" />
            <DeptRow name="Jal Board" assigned="1,203" resolved="978 (81%)" avg="5.4" color="green" />
            <DeptRow name="BSES" assigned="891" resolved="671 (75%)" avg="6.8" color="amber" />
            <DeptRow name="PWD" assigned="672" resolved="476 (71%)" avg="8.2" color="amber" />
            <DeptRow name="MCD" assigned="1,847" resolved="1,108 (60%)" avg="11.3" color="red" />
          </div>
        </Card>

        <Card title="Generate Report">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-text-secondary font-medium">Report Type</label>
              <select className="form-input">
                <option>Monthly Summary</option>
                <option>Department Performance</option>
                <option>District Hotspot Analysis</option>
                <option>SLA Compliance</option>
                <option>CM Briefing Note</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-text-secondary font-medium">Period</label>
              <select className="form-input">
                <option>June 2026</option>
                <option>May 2026</option>
                <option>Q1 2026</option>
                <option>Q2 2026</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-text-secondary font-medium">Format</label>
              <select className="form-input">
                <option>PDF Report</option>
                <option>Excel Data</option>
                <option>Dashboard Export</option>
              </select>
            </div>
            
            <button 
              onClick={handleGenerate} 
              disabled={loading}
              className={`mt-2 py-2 flex items-center justify-center gap-2 rounded-md text-[13px] font-medium transition-colors ${loading ? 'bg-background-secondary text-text-secondary cursor-not-allowed' : 'bg-background-info text-text-info hover:opacity-90'}`}
            >
              <IconFileAnalytics size={16} /> 
              {loading ? 'Generating...' : 'Generate & Download'}
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function DeptRow({ name, assigned, resolved, avg, color }) {
  const colorMap = {
    green: 'text-[#1D9E75]',
    amber: 'text-[#EF9F27]',
    red: 'text-[#E24B4A]'
  };
  return (
    <div className="flex items-center gap-2 py-2 border-b border-border-tertiary last:border-0">
      <span className="flex-1 text-[12px] font-medium text-text-primary">{name}</span>
      <span className="min-w-[60px] text-right text-[12px] text-text-secondary">{assigned}</span>
      <span className={`min-w-[60px] text-right text-[12px] font-medium ${colorMap[color]}`}>{resolved}</span>
      <span className="min-w-[60px] text-right text-[12px] text-text-secondary">{avg}</span>
    </div>
  );
}
