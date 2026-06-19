import React, { useState } from 'react';
import { IconX, IconSend } from '@tabler/icons-react';

export default function StatusUpdateModal({ grievance, onClose, onUpdate }) {
  const [status, setStatus] = useState(grievance?.status || 'Assigned');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const statusOptions = ['New', 'Assigned', 'In Progress', 'Resolved', 'Overdue'];

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onUpdate(grievance.id, { status, notes });
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  if (!grievance) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative bg-background-primary border border-border-secondary rounded-xl shadow-2xl w-full max-w-md mx-4 animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-tertiary">
          <div>
            <h3 className="text-[14px] font-semibold text-text-primary">Update Status</h3>
            <p className="text-[12px] text-text-secondary mt-0.5">{grievance.id} — {grievance.assigned_department || grievance.dept}</p>
          </div>
          <button onClick={onClose} className="text-text-tertiary hover:text-text-primary transition-colors p-1 rounded-md hover:bg-background-secondary">
            <IconX size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 flex flex-col gap-3">
          <div className="text-[12px] text-text-secondary bg-background-secondary rounded-md p-3 leading-relaxed">
            {grievance.description || grievance.title || 'No description'}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[12px] text-text-secondary font-medium">New Status</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="form-input"
            >
              {statusOptions.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[12px] text-text-secondary font-medium">Officer Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Add notes about the status change..."
              className="form-input min-h-[80px] resize-y"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-5 py-3 border-t border-border-tertiary">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSubmit} disabled={loading} className="btn-primary">
            <IconSend size={14} />
            {loading ? 'Updating...' : 'Update Status'}
          </button>
        </div>
      </div>
    </div>
  );
}
