import React, { useState, useEffect } from 'react';
import { Card, Pill, PriorityDot } from '../components/UI';
import { IconX } from '@tabler/icons-react';

export default function Tracking() {
  const [filter, setFilter] = useState('all');
  const [grievances, setGrievances] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:5000/api/grievances?filter=${filter}`)
      .then(res => res.json())
      .then(data => setGrievances(data));
  }, [filter]);

  const selectedGrievance = grievances.find(g => g.id === selectedId);

  return (
    <div className="flex flex-col gap-4 relative">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-border-tertiary mb-2">
        <Tab active={filter === 'all'} onClick={() => setFilter('all')} label="All (4,831)" />
        <Tab active={filter === 'high'} onClick={() => setFilter('high')} label="High Priority (891)" />
        <Tab active={filter === 'overdue'} onClick={() => setFilter('overdue')} label="Overdue (234)" />
        <Tab active={filter === 'resolved'} onClick={() => setFilter('resolved')} label="Resolved Today (223)" />
      </div>

      <Card 
        title="Grievance Tracker" 
      >
        <div className="absolute top-16 right-4 flex gap-2">
          <input type="text" placeholder="Search by ID or keyword..." className="form-input py-1.5 w-[200px]" />
          <select className="form-input py-1.5 w-auto">
            <option>All Depts</option><option>MCD</option><option>Jal Board</option><option>BSES</option><option>PWD</option>
          </select>
        </div>

        <div className="flex flex-col mt-4">
          {grievances.map(g => (
            <div key={g.id} className="grid grid-cols-[auto_1fr_auto_auto] gap-3 items-center py-2.5 border-b border-border-tertiary hover:bg-background-secondary hover:-mx-4 hover:px-4 rounded-md transition-all last:border-b-0">
              <PriorityDot priority={g.priority} />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-text-secondary w-[70px]">{g.id}</span>
                  <span className="text-[13px] font-medium text-text-primary">{g.title}</span>
                </div>
                <div className="text-[11px] text-text-secondary mt-0.5 ml-[78px]">
                  {g.dept} · {g.district} · Filed recently
                </div>
              </div>
              <Pill color={getStatusColor(g.status)}>{g.status}</Pill>
              <button className="btn-secondary py-1 px-2.5" onClick={() => setSelectedId(g.id)}>Details</button>
            </div>
          ))}
          {grievances.length === 0 && <div className="text-center py-6 text-text-secondary text-[13px]">No grievances found matching this filter.</div>}
        </div>
      </Card>

      {selectedGrievance && (
        <Card title={`${selectedGrievance.id} — Detail View`} className="border-2 border-border-info relative">
          <button className="absolute top-4 right-4 text-text-secondary hover:text-text-primary" onClick={() => setSelectedId(null)}>
            <IconX size={16} />
          </button>
          <div className="grid grid-cols-3 gap-3 mb-3">
            <DetailItem label="Department" value={selectedGrievance.dept} />
            <DetailItem label="District" value={selectedGrievance.district} />
            <DetailItem label="Status" value={selectedGrievance.status} />
            <DetailItem label="Priority" value={selectedGrievance.priority} />
            <DetailItem label="Category" value={selectedGrievance.category} />
            <DetailItem label="Citizen" value={selectedGrievance.citizen_name || 'N/A'} />
          </div>
          <div className="text-[12px] bg-background-secondary p-3 rounded-md">
            <div className="text-text-secondary mb-1">Description</div>
            <div className="text-text-primary leading-relaxed">{selectedGrievance.description || 'No description provided.'}</div>
          </div>
        </Card>
      )}
    </div>
  );
}

function Tab({ active, label, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`px-4 py-2 text-[13px] border-b-2 mb-[-1px] transition-colors ${
        active 
          ? 'text-text-info border-[#378ADD] font-medium' 
          : 'text-text-secondary border-transparent hover:text-text-primary'
      }`}
    >
      {label}
    </button>
  );
}

function getStatusColor(status) {
  switch(status) {
    case 'Assigned': return 'blue';
    case 'In Progress': return 'amber';
    case 'Overdue': return 'red';
    case 'Resolved': return 'green';
    default: return 'gray';
  }
}

function DetailItem({ label, value }) {
  return (
    <div className="text-[12px]">
      <div className="text-text-secondary mb-0.5">{label}</div>
      <div className="font-medium text-text-primary capitalize">{value}</div>
    </div>
  );
}
