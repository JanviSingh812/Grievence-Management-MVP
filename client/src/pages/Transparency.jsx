import React, { useState } from 'react';
import { Card, Pill, PriorityDot } from '../components/UI';
import { IconSearch, IconCheck, IconClock } from '@tabler/icons-react';

export default function Transparency() {
  const [searchId, setSearchId] = useState('');
  const [result, setResult] = useState(null);

  const lookupGrievance = () => {
    // Mock lookup
    if (searchId) {
      setResult({
        id: searchId,
        title: 'Water leakage near metro station',
        dept: 'Jal Board',
        status: 'In Progress',
        est: 'Estimated completion: 2 days'
      });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Citizen Lookup — Track Your Complaint">
          <div className="flex gap-2 mb-4">
            <input 
              type="text" 
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Grievance ID (e.g. GR-24888)" 
              className="form-input flex-1" 
            />
            <button onClick={lookupGrievance} className="btn-primary"><IconSearch size={14} /> Track</button>
          </div>
          
          {result && (
            <div className="animate-fade-in">
              <div className="p-3 bg-background-secondary rounded-md mb-3">
                <div className="text-[13px] font-medium text-text-primary">{result.title}</div>
                <div className="text-[11px] text-text-secondary mt-0.5">{result.id} · {result.dept}</div>
              </div>
              
              <div className="flex items-center my-4 mx-2">
                <TrackStep label="Received" done={true} />
                <TrackStep label="Assigned" done={true} />
                <TrackStep label="In Progress" active={true} icon={<IconClock size={12} />} />
                <TrackStep label="Resolved" pending={true} number="4" />
                <TrackStep label="Closed" pending={true} number="5" isLast={true} />
              </div>
              
              <div className="text-[12px] text-text-secondary">{result.est}</div>
            </div>
          )}
        </Card>

        <Card title="Public Resolution Stats" subtitle="Updated daily">
          <div className="grid grid-cols-2 gap-2.5">
            <StatBox value="73%" label="Resolution rate (30d)" color="text-[#1D9E75]" />
            <StatBox value="6.4d" label="Avg. resolution time" color="text-[#378ADD]" />
            <StatBox value="234" label="Escalated this week" color="text-[#E24B4A]" />
            <StatBox value="3.8★" label="Citizen satisfaction" color="text-[#EF9F27]" />
          </div>
        </Card>
      </div>

      <Card title="Recent Resolutions — Public Feed">
        <div className="flex flex-col">
          <CitizenItem title="Pothole on main arterial road — Lajpat Nagar" meta="PWD · Resolved in 4.2 days" priority="low" />
          <CitizenItem title="Street light replacement — Dwarka Sec 12" meta="BSES · Resolved in 5.1 days" priority="med" />
          <CitizenItem title="Water leakage near metro station — Karol Bagh" meta="Jal Board · Resolved in 1.8 days" priority="high" />
        </div>
      </Card>
    </div>
  );
}

function StatBox({ value, label, color }) {
  return (
    <div className="text-center p-3.5 bg-background-secondary rounded-md">
      <div className={`text-[22px] font-medium leading-tight ${color}`}>{value}</div>
      <div className="text-[11px] text-text-secondary mt-1">{label}</div>
    </div>
  );
}

function CitizenItem({ title, meta, priority }) {
  return (
    <div className="grid grid-cols-[auto_1fr_auto] gap-3 items-center py-2.5 border-b border-border-tertiary last:border-0">
      <PriorityDot priority={priority} />
      <div>
        <div className="text-[13px] font-medium text-text-primary leading-snug">{title}</div>
        <div className="text-[11px] text-text-secondary mt-0.5">{meta}</div>
      </div>
      <Pill color="green">Resolved</Pill>
    </div>
  );
}

function TrackStep({ label, done, active, pending, number, icon, isLast }) {
  let dotClass = '';
  if (done) dotClass = 'bg-[#EAF3DE] text-[#3B6D11]';
  else if (active) dotClass = 'bg-[#E6F1FB] text-[#185FA5] ring-2 ring-[#E6F1FB] ring-offset-1';
  else if (pending) dotClass = 'bg-[#F1EFE8] text-text-tertiary';

  return (
    <div className="flex flex-col items-center flex-1 relative">
      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium z-10 relative ${dotClass}`}>
        {done ? <IconCheck size={12} stroke={3} /> : icon ? icon : number}
      </div>
      <div className="text-[10px] text-text-secondary mt-1.5 text-center font-medium w-[60px]">{label}</div>
      {!isLast && (
        <div className="absolute top-3 left-[50%] w-full h-[2px] bg-border-secondary" />
      )}
    </div>
  );
}
