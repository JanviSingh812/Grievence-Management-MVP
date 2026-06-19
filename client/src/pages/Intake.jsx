import React, { useState } from 'react';
import { IconCirclePlus, IconDeviceMobile, IconWorld, IconPhoneCall, IconMessage, IconSend, IconCircleCheck, IconAlertCircle } from '@tabler/icons-react';
import { Card, Pill } from '../components/UI';
import api from '../utils/api';

const routeMap = {
  'Water Supply / Sewage': 'Jal Board',
  'Electricity': 'BSES / TPDDL',
  'Roads / Footpaths': 'PWD',
  'Garbage / Sanitation': 'MCD',
  'Encroachment': 'Revenue Dept.',
  'Street Lighting': 'BSES / TPDDL',
  'Property / Revenue': 'Revenue Dept.',
  'Law & Order': 'Delhi Police',
};

const districts = [
  'New Delhi', 'North Delhi', 'North West Delhi', 'West Delhi', 'South West Delhi',
  'South Delhi', 'South East Delhi', 'Central Delhi', 'East Delhi', 'North East Delhi', 'Shahdara',
];

const highPriorityKeywords = ['flood', 'fire', 'collapse', 'electrocution', 'death', 'emergency', 'danger', 'critical', 'hazard', 'accident', 'burst', 'overflow', 'exposed wire', 'school'];

export default function Intake() {
  const [formData, setFormData] = useState({
    citizenName: '', mobile: '', district: '', ward: '', category: '', description: '', priority: 'med',
  });
  const [routedDept, setRoutedDept] = useState('Select category first');
  const [confirmMsg, setConfirmMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));

    if (name === 'category') {
      setRoutedDept(routeMap[value] || 'Select category first');
    }

    // AI-suggested priority based on keywords
    if (name === 'description') {
      const lower = value.toLowerCase();
      const isUrgent = highPriorityKeywords.some(kw => lower.includes(kw));
      if (isUrgent && formData.priority !== 'high') {
        setFormData(prev => ({ ...prev, priority: 'high', [name]: value }));
      }
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.citizenName.trim()) newErrors.citizenName = 'Name is required';
    if (!formData.mobile.trim() || formData.mobile.replace(/\D/g, '').length < 10) newErrors.mobile = 'Valid mobile number required';
    if (!formData.district) newErrors.district = 'Select a district';
    if (!formData.category) newErrors.category = 'Select a category';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const clearForm = () => {
    setFormData({ citizenName: '', mobile: '', district: '', ward: '', category: '', description: '', priority: 'med' });
    setRoutedDept('Select category first');
    setConfirmMsg('');
    setErrors({});
  };

  const submitGrievance = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await api.createGrievance(formData);
      if (data.success) {
        setConfirmMsg(`${data.grievance.id} registered for ${data.grievance.citizen_name || 'Citizen'} — Routed to ${data.grievance.assigned_department}`);
        setTimeout(() => setConfirmMsg(''), 8000);
        clearForm();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to submit grievance. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Registration Form */}
        <Card title={<><IconCirclePlus size={16} className="inline mr-1.5 -mt-0.5 text-accent" />Register New Grievance</>} className="animate-slide-up">
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <FormGroup label="Citizen Name" error={errors.citizenName}>
                <input type="text" name="citizenName" value={formData.citizenName} onChange={handleChange} placeholder="Full name" className={`form-input ${errors.citizenName ? 'border-red-400' : ''}`} />
              </FormGroup>
              <FormGroup label="Mobile / Aadhaar-linked" error={errors.mobile}>
                <input type="text" name="mobile" value={formData.mobile} onChange={handleChange} placeholder="+91 XXXXX XXXXX" className={`form-input ${errors.mobile ? 'border-red-400' : ''}`} />
              </FormGroup>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormGroup label="District" error={errors.district}>
                <select name="district" value={formData.district} onChange={handleChange} className={`form-input ${errors.district ? 'border-red-400' : ''}`}>
                  <option value="">Select district</option>
                  {districts.map(d => <option key={d}>{d}</option>)}
                </select>
              </FormGroup>
              <FormGroup label="Ward (optional)">
                <input type="text" name="ward" value={formData.ward} onChange={handleChange} placeholder="Ward no. or name" className="form-input" />
              </FormGroup>
            </div>

            <FormGroup label="Category" error={errors.category}>
              <select name="category" value={formData.category} onChange={handleChange} className={`form-input ${errors.category ? 'border-red-400' : ''}`}>
                <option value="">Select category</option>
                {Object.keys(routeMap).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </FormGroup>

            <FormGroup label="Description" error={errors.description}>
              <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Describe the issue in detail..." className={`form-input min-h-[90px] resize-y ${errors.description ? 'border-red-400' : ''}`} />
            </FormGroup>

            <div className="grid grid-cols-2 gap-3">
              <FormGroup label={<span>Priority <span className="text-accent text-[10px] ml-1">(AI-suggested)</span></span>}>
                <select name="priority" value={formData.priority} onChange={handleChange} className="form-input">
                  <option value="high">🔴 High — immediate action</option>
                  <option value="med">🟡 Medium — within 7 days</option>
                  <option value="low">🟢 Low — within 30 days</option>
                </select>
              </FormGroup>
              <FormGroup label="Auto-routed to">
                <input type="text" value={routedDept} readOnly className="form-input bg-background-secondary font-medium" />
              </FormGroup>
            </div>

            <div className="flex justify-end gap-2 mt-2">
              <button onClick={clearForm} className="btn-secondary">Clear</button>
              <button onClick={submitGrievance} disabled={loading} className={`btn-primary ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}>
                {loading ? (
                  <span className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  <><IconSend size={14} /> Submit & Route</>
                )}
              </button>
            </div>
          </div>
        </Card>

        {/* Side panels */}
        <div className="flex flex-col gap-4">
          <Card title="Intake Channels" className="animate-slide-up stagger-1">
            <div className="flex flex-col gap-2">
              <ChannelRow icon={<IconDeviceMobile className="text-blue-500" />} name="Mobile App" stats="4,231 submissions today" status="Active" color="green" />
              <ChannelRow icon={<IconWorld className="text-blue-500" />} name="Web Portal" stats="1,892 submissions today" status="Active" color="green" />
              <ChannelRow icon={<IconPhoneCall className="text-blue-500" />} name="Call Centre (1076)" stats="743 submissions today" status="Active" color="green" />
              <ChannelRow icon={<IconMessage className="text-amber-500" />} name="WhatsApp Bot" stats="312 submissions today" status="Beta" color="amber" />
            </div>
          </Card>

          <Card title="Routing Rules" className="animate-slide-up stagger-2">
            <div className="text-[12px] text-text-secondary leading-[2]">
              {Object.entries(routeMap).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2">
                  <span className="text-text-tertiary">{k}</span>
                  <span className="text-text-tertiary">→</span>
                  <strong className="font-semibold text-text-primary">{v}</strong>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Confirmation Banner */}
      {confirmMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center gap-3 animate-scale-in">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
            <IconCircleCheck className="text-emerald-500" size={22} />
          </div>
          <div>
            <div className="text-[13px] font-semibold text-emerald-600">{confirmMsg}</div>
            <div className="text-[11px] text-emerald-500 opacity-80 mt-0.5">Citizen will receive SMS confirmation. Tracking ID assigned.</div>
          </div>
        </div>
      )}
    </div>
  );
}

function FormGroup({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[12px] text-text-secondary font-medium">{label}</label>
      {children}
      {error && (
        <span className="text-[10px] text-red-500 flex items-center gap-1 mt-0.5">
          <IconAlertCircle size={10} /> {error}
        </span>
      )}
    </div>
  );
}

function ChannelRow({ icon, name, stats, status, color }) {
  return (
    <div className="flex items-center gap-2.5 p-2.5 bg-background-secondary rounded-lg hover:bg-background-primary hover:shadow-sm transition-all border border-transparent hover:border-border-secondary">
      <div className="w-8 h-8 rounded-lg bg-background-primary flex items-center justify-center">{icon}</div>
      <div className="flex-1">
        <div className="text-[12px] font-medium">{name}</div>
        <div className="text-[10px] text-text-tertiary">{stats}</div>
      </div>
      <Pill color={color}>{status}</Pill>
    </div>
  );
}
