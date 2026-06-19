import React, { useState, useEffect, useCallback } from 'react';
import { Card, Pill, PriorityDot, Skeleton, EmptyState } from '../components/UI';
import StatusUpdateModal from '../components/StatusUpdateModal';
import { IconX, IconSearch, IconFilter, IconChevronLeft, IconChevronRight, IconEdit, IconFileSpreadsheet } from '@tabler/icons-react';
import api from '../utils/api';

export default function Tracking() {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('all');
  const [grievances, setGrievances] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusModal, setStatusModal] = useState(null);

  const fetchGrievances = useCallback(async () => {
    setLoading(true);
    try {
      const params = { filter, search, department, page, limit: 15 };
      const data = await api.getGrievances(params);
      setGrievances(data.data || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filter, search, department, page]);

  useEffect(() => { fetchGrievances(); }, [fetchGrievances]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => { setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadDetail = async (id) => {
    setSelectedId(id);
    try {
      const data = await api.getGrievance(id);
      setSelectedDetail(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusUpdate = async (id, updateData) => {
    await api.updateStatus(id, updateData);
    fetchGrievances();
    if (selectedId === id) loadDetail(id);
  };

  return (
    <div className="flex flex-col gap-4 relative">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-border-tertiary">
        <Tab active={filter === 'all'} onClick={() => { setFilter('all'); setPage(1); }} label="All" />
        <Tab active={filter === 'new'} onClick={() => { setFilter('new'); setPage(1); }} label="New" />
        <Tab active={filter === 'assigned'} onClick={() => { setFilter('assigned'); setPage(1); }} label="Assigned" />
        <Tab active={filter === 'in-progress'} onClick={() => { setFilter('in-progress'); setPage(1); }} label="In Progress" />
        <Tab active={filter === 'high'} onClick={() => { setFilter('high'); setPage(1); }} label="High Priority" />
        <Tab active={filter === 'overdue'} onClick={() => { setFilter('overdue'); setPage(1); }} label="Overdue" />
        <Tab active={filter === 'resolved'} onClick={() => { setFilter('resolved'); setPage(1); }} label="Resolved" />
      </div>

      {/* Filters Row */}
      <div className="flex gap-2 items-center flex-wrap">
        <div className="relative flex-1 max-w-[280px]">
          <IconSearch size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text" placeholder="Search by ID, name, or keyword..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="form-input pl-8 py-1.5"
          />
        </div>
        <select value={department} onChange={e => { setDepartment(e.target.value); setPage(1); }} className="form-input py-1.5 w-auto">
          <option value="all">All Departments</option>
          <option value="MCD">MCD</option>
          <option value="Jal Board">Jal Board</option>
          <option value="BSES / TPDDL">BSES / TPDDL</option>
          <option value="PWD">PWD</option>
          <option value="Revenue Dept.">Revenue Dept.</option>
          <option value="Delhi Police">Delhi Police</option>
        </select>
        <div className="ml-auto text-[11px] text-text-tertiary font-medium">
          {total} grievance{total !== 1 ? 's' : ''} found
        </div>
        <a href={api.downloadCSV()} className="btn-secondary py-1.5 text-[11px]" download>
          <IconFileSpreadsheet size={13} /> CSV
        </a>
      </div>

      <Card>
        {loading ? <Skeleton lines={8} /> : (
          <div className="flex flex-col">
            {grievances.map(g => (
              <div key={g.id} className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-3 items-center py-2.5 border-b border-border-tertiary hover:bg-background-secondary hover:-mx-4 hover:px-4 rounded-lg transition-all last:border-b-0 group">
                <PriorityDot priority={g.priority} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-text-tertiary w-[72px] shrink-0">{g.id}</span>
                    <span className="text-[12px] font-medium text-text-primary truncate">{g.title}</span>
                  </div>
                  <div className="text-[10px] text-text-tertiary mt-0.5 ml-[80px]">
                    {g.dept} · {g.district} · {g.citizen_name}
                  </div>
                </div>
                <Pill color={getStatusColor(g.status)}>{g.status}</Pill>
                <button className="btn-secondary py-1 px-2 text-[11px] opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setStatusModal(g)}>
                  <IconEdit size={12} /> Update
                </button>
                <button className="btn-secondary py-1 px-2.5 text-[11px]" onClick={() => loadDetail(g.id)}>Details</button>
              </div>
            ))}
            {grievances.length === 0 && (
              <EmptyState title="No grievances found" description="Try adjusting your filters or search query." />
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-border-tertiary">
            <div className="text-[11px] text-text-tertiary">
              Page {page} of {totalPages}
            </div>
            <div className="flex gap-1">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                className="btn-secondary py-1 px-2 disabled:opacity-30">
                <IconChevronLeft size={14} /> Prev
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = page <= 3 ? i + 1 : page + i - 2;
                if (p < 1 || p > totalPages) return null;
                return (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-7 h-7 rounded-md text-[11px] font-medium transition-all ${p === page ? 'bg-accent text-white' : 'text-text-secondary hover:bg-background-secondary'}`}>
                    {p}
                  </button>
                );
              })}
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
                className="btn-secondary py-1 px-2 disabled:opacity-30">
                Next <IconChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Detail Panel */}
      {selectedDetail && (
        <Card title={`${selectedDetail.id} — Detail View`} className="border-2 border-accent/30 relative animate-slide-up">
          <button className="absolute top-4 right-4 text-text-tertiary hover:text-text-primary p-1 rounded-md hover:bg-background-secondary transition-all" onClick={() => { setSelectedId(null); setSelectedDetail(null); }}>
            <IconX size={16} />
          </button>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            <DetailItem label="Department" value={selectedDetail.assigned_department} />
            <DetailItem label="District" value={selectedDetail.district} />
            <DetailItem label="Ward" value={selectedDetail.ward || 'N/A'} />
            <DetailItem label="Status" value={selectedDetail.status} />
            <DetailItem label="Priority" value={selectedDetail.priority} />
            <DetailItem label="Citizen" value={selectedDetail.citizen_name || 'N/A'} />
            <DetailItem label="Mobile" value={selectedDetail.mobile || 'N/A'} />
            <DetailItem label="Filed" value={new Date(selectedDetail.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} />
            {selectedDetail.resolved_at && <DetailItem label="Resolved" value={new Date(selectedDetail.resolved_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} />}
          </div>

          <div className="text-[12px] bg-background-secondary p-3 rounded-lg mb-4">
            <div className="text-text-tertiary mb-1 font-medium">Description</div>
            <div className="text-text-primary leading-relaxed">{selectedDetail.description || 'No description provided.'}</div>
          </div>

          {selectedDetail.officer_notes && (
            <div className="text-[12px] bg-blue-500/5 border border-blue-500/10 p-3 rounded-lg mb-4">
              <div className="text-blue-500 mb-1 font-medium">Officer Notes</div>
              <div className="text-text-primary leading-relaxed">{selectedDetail.officer_notes}</div>
            </div>
          )}

          {/* Activity Timeline */}
          {selectedDetail.activity_log?.length > 0 && (
            <div>
              <div className="text-[12px] font-semibold text-text-secondary mb-2">Activity Timeline</div>
              <div className="flex flex-col gap-0 ml-2">
                {selectedDetail.activity_log.map((log, i) => (
                  <div key={i} className="flex gap-3 relative">
                    <div className="flex flex-col items-center">
                      <div className={`w-2.5 h-2.5 rounded-full shrink-0 z-10 ${i === selectedDetail.activity_log.length - 1 ? 'bg-accent ring-2 ring-accent/20' : 'bg-border-primary'}`} />
                      {i < selectedDetail.activity_log.length - 1 && <div className="w-[1px] flex-1 bg-border-secondary" />}
                    </div>
                    <div className="pb-4">
                      <div className="text-[12px] font-medium text-text-primary">{log.action}</div>
                      <div className="text-[10px] text-text-tertiary mt-0.5">
                        {log.performed_by} · {new Date(log.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </div>
                      {log.notes && <div className="text-[11px] text-text-secondary mt-1">{log.notes}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Status Update Modal */}
      {statusModal && (
        <StatusUpdateModal
          grievance={statusModal}
          onClose={() => setStatusModal(null)}
          onUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
}

function Tab({ active, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-2 text-[12px] border-b-2 mb-[-1px] transition-all font-medium ${
        active
          ? 'text-accent border-accent'
          : 'text-text-tertiary border-transparent hover:text-text-primary'
      }`}
    >
      {label}
    </button>
  );
}

function getStatusColor(status) {
  switch (status) {
    case 'Assigned': return 'blue';
    case 'In Progress': return 'amber';
    case 'Overdue': return 'red';
    case 'Resolved': return 'green';
    case 'New': return 'purple';
    default: return 'gray';
  }
}

function DetailItem({ label, value }) {
  return (
    <div className="text-[12px]">
      <div className="text-text-tertiary mb-0.5 font-medium">{label}</div>
      <div className="font-semibold text-text-primary capitalize">{value}</div>
    </div>
  );
}
