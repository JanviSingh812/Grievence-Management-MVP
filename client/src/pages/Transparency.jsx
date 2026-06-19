import React, { useState, useEffect } from 'react';
import { Card, Pill, PriorityDot, Skeleton } from '../components/UI';
import { IconSearch, IconCheck, IconClock, IconArrowRight, IconExternalLink } from '@tabler/icons-react';
import api from '../utils/api';

export default function Transparency() {
  const [searchId, setSearchId] = useState('');
  const [result, setResult] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resolvedFeed, setResolvedFeed] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    api.getResolvedFeed().then(setResolvedFeed).catch(() => {});
    api.getAnalytics().then(setAnalytics).catch(() => {});
  }, []);

  const lookupGrievance = async () => {
    if (!searchId.trim()) return;
    setLoading(true);
    setSearchError('');
    setResult(null);
    try {
      const data = await api.lookupGrievance(searchId.trim().toUpperCase());
      setResult(data);
    } catch (err) {
      setSearchError(err.message || 'Grievance not found. Please check the ID and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') lookupGrievance();
  };

  const getStepStatus = (status, stepName) => {
    const order = ['New', 'Assigned', 'In Progress', 'Resolved'];
    const statusIndex = order.indexOf(status === 'Overdue' ? 'In Progress' : status);
    const stepIndex = order.indexOf(stepName);
    if (stepIndex < statusIndex) return 'done';
    if (stepIndex === statusIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Citizen Lookup */}
        <Card title="Citizen Lookup — Track Your Complaint" className="animate-slide-up">
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter Grievance ID (e.g. GR-25001)"
              className="form-input flex-1"
            />
            <button onClick={lookupGrievance} className="btn-primary" disabled={loading}>
              {loading ? (
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <IconSearch size={14} />
              )}
              Track
            </button>
          </div>

          {searchError && (
            <div className="text-[12px] text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-3 animate-fade-in">
              {searchError}
            </div>
          )}

          {result && (
            <div className="animate-slide-up">
              <div className="p-3.5 bg-background-secondary rounded-lg mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[13px] font-semibold text-text-primary leading-snug">{result.description}</div>
                    <div className="text-[11px] text-text-tertiary mt-1">{result.id} · {result.assigned_department} · {result.district}</div>
                  </div>
                  <Pill color={result.status === 'Resolved' ? 'green' : result.status === 'Overdue' ? 'red' : result.status === 'In Progress' ? 'amber' : 'blue'}>
                    {result.status}
                  </Pill>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="flex items-start my-5 mx-4">
                {['New', 'Assigned', 'In Progress', 'Resolved'].map((step, i) => {
                  const stepStatus = getStepStatus(result.status, step);
                  return (
                    <TrackStep
                      key={step}
                      label={step === 'In Progress' ? 'In Progress' : step}
                      done={stepStatus === 'done'}
                      active={stepStatus === 'active'}
                      pending={stepStatus === 'pending'}
                      number={String(i + 1)}
                      isLast={i === 3}
                    />
                  );
                })}
              </div>

              {/* Estimated Time */}
              {result.estimatedDays && result.status !== 'Resolved' && (
                <div className="text-[12px] text-accent bg-accent/5 border border-accent/10 rounded-lg p-3 mb-3 flex items-center gap-2">
                  <IconClock size={14} />
                  Estimated completion: ~{result.estimatedDays} day{result.estimatedDays !== 1 ? 's' : ''} (based on department average)
                </div>
              )}

              {result.status === 'Resolved' && (
                <div className="text-[12px] text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 mb-3 flex items-center gap-2">
                  <IconCheck size={14} />
                  Resolved on {new Date(result.resolved_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              )}

              {/* Timeline from activity log */}
              {result.timeline?.length > 0 && (
                <div className="mt-4">
                  <div className="text-[12px] font-semibold text-text-secondary mb-2">Status History</div>
                  <div className="flex flex-col gap-0 ml-2">
                    {result.timeline.map((t, i) => (
                      <div key={i} className="flex gap-3 relative">
                        <div className="flex flex-col items-center">
                          <div className={`w-2 h-2 rounded-full shrink-0 z-10 ${i === result.timeline.length - 1 ? 'bg-accent' : 'bg-border-primary'}`} />
                          {i < result.timeline.length - 1 && <div className="w-[1px] flex-1 bg-border-secondary" />}
                        </div>
                        <div className="pb-3">
                          <div className="text-[11px] font-medium text-text-primary">{t.action}</div>
                          <div className="text-[10px] text-text-tertiary mt-0.5">
                            {new Date(t.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Public Stats */}
        <Card title="Public Resolution Stats" subtitle="Updated in real-time" className="animate-slide-up stagger-1">
          <div className="grid grid-cols-2 gap-2.5">
            <StatBox value={`${analytics?.resolutionRate ?? 0}%`} label="Resolution rate" color="text-emerald-500" />
            <StatBox value={`${analytics?.avgResolutionDays ?? 0}d`} label="Avg. resolution time" color="text-blue-500" />
            <StatBox value={analytics?.escalatedCount ?? 0} label="Escalated this week" color="text-red-500" />
            <StatBox value={analytics?.total ?? 0} label="Total grievances" color="text-amber-500" />
          </div>
        </Card>
      </div>

      {/* Recent Resolutions Feed */}
      <Card title="Recent Resolutions — Public Feed" subtitle="Latest resolved complaints" className="animate-fade-in">
        {resolvedFeed.length > 0 ? (
          <div className="flex flex-col">
            {resolvedFeed.map(g => (
              <div key={g.id} className="grid grid-cols-[auto_1fr_auto_auto] gap-3 items-center py-2.5 border-b border-border-tertiary last:border-0 hover:bg-background-secondary hover:-mx-4 hover:px-4 rounded-lg transition-all">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[12px] font-medium text-text-primary leading-snug truncate">
                    {g.description?.length > 70 ? g.description.substring(0, 70) + '...' : g.description}
                  </div>
                  <div className="text-[10px] text-text-tertiary mt-0.5">
                    {g.assigned_department} · {g.district} · Resolved in {g.resolutionDays}d
                  </div>
                </div>
                <Pill color="green">Resolved</Pill>
                <span className="text-[10px] text-text-tertiary">{g.id}</span>
              </div>
            ))}
          </div>
        ) : (
          <Skeleton lines={4} />
        )}
      </Card>
    </div>
  );
}

function StatBox({ value, label, color }) {
  return (
    <div className="text-center p-4 bg-background-secondary rounded-lg hover:bg-background-primary hover:shadow-sm transition-all border border-transparent hover:border-border-secondary">
      <div className={`text-[24px] font-bold leading-tight ${color}`}>{value}</div>
      <div className="text-[11px] text-text-tertiary mt-1 font-medium">{label}</div>
    </div>
  );
}

function TrackStep({ label, done, active, pending, number, isLast }) {
  let dotClass = '';
  if (done) dotClass = 'bg-emerald-500 text-white';
  else if (active) dotClass = 'bg-accent text-white ring-4 ring-accent/20';
  else if (pending) dotClass = 'bg-background-secondary text-text-tertiary border border-border-secondary';

  return (
    <div className="flex flex-col items-center flex-1 relative">
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold z-10 relative ${dotClass}`}>
        {done ? <IconCheck size={13} stroke={3} /> : active ? <IconClock size={13} /> : number}
      </div>
      <div className="text-[10px] text-text-secondary mt-1.5 text-center font-medium w-[65px] leading-tight">{label}</div>
      {!isLast && (
        <div className={`absolute top-3.5 left-[50%] w-full h-[2px] ${done ? 'bg-emerald-500' : 'bg-border-secondary'}`} />
      )}
    </div>
  );
}
