import React, { useState } from 'react';
import { IconCirclePlus, IconDeviceMobile, IconWorld, IconPhoneCall, IconMessage, IconSend, IconCircleCheck } from '@tabler/icons-react';
import { Card, Pill } from '../components/UI';

export default function Intake() {
  const [formData, setFormData] = useState({
    citizenName: '',
    mobile: '',
    district: '',
    ward: '',
    category: '',
    description: '',
    priority: 'med'
  });
  
  const [routedDept, setRoutedDept] = useState('Select category first');
  const [confirmMsg, setConfirmMsg] = useState('');

  const routeMap = {
    'Water Supply / Sewage': 'Jal Board',
    'Electricity': 'BSES / TPDDL',
    'Roads / Footpaths': 'PWD',
    'Garbage / Sanitation': 'MCD',
    'Encroachment': 'Revenue Dept.',
    'Street Lighting': 'BSES / TPDDL',
    'Property / Revenue': 'Revenue Dept.',
    'Law & Order': 'Delhi Police'
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'category') {
      setRoutedDept(routeMap[value] || 'Select category first');
    }
  };

  const clearForm = () => {
    setFormData({ citizenName: '', mobile: '', district: '', ward: '', category: '', description: '', priority: 'med' });
    setRoutedDept('Select category first');
    setConfirmMsg('');
  };

  const submitGrievance = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/grievances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (data.success) {
        setConfirmMsg(`${data.grievance.id} registered for ${data.grievance.citizen_name || 'Citizen'} — SMS sent`);
        setTimeout(() => setConfirmMsg(''), 5000);
        setFormData({ citizenName: '', mobile: '', district: '', ward: '', category: '', description: '', priority: 'med' });
        setRoutedDept('Select category first');
      }
    } catch (err) {
      console.error(err);
      alert("Failed to submit grievance");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Registration Form */}
        <Card title={<><IconCirclePlus size={16} className="inline mr-1 -mt-0.5" /> Register New Grievance</>}>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <FormGroup label="Citizen Name">
                <input type="text" name="citizenName" value={formData.citizenName} onChange={handleChange} placeholder="Full name" className="form-input" />
              </FormGroup>
              <FormGroup label="Mobile / Aadhaar-linked">
                <input type="text" name="mobile" value={formData.mobile} onChange={handleChange} placeholder="+91 XXXXX XXXXX" className="form-input" />
              </FormGroup>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <FormGroup label="District">
                <select name="district" value={formData.district} onChange={handleChange} className="form-input">
                  <option value="">Select district</option>
                  <option>Rohini</option><option>Dwarka</option><option>Shahdara</option>
                  <option>Karol Bagh</option><option>Lajpat Nagar</option><option>Okhla</option>
                  <option>Janakpuri</option><option>Mustafabad</option>
                </select>
              </FormGroup>
              <FormGroup label="Ward">
                <input type="text" name="ward" value={formData.ward} onChange={handleChange} placeholder="Ward no. or name" className="form-input" />
              </FormGroup>
            </div>
            
            <FormGroup label="Category">
              <select name="category" value={formData.category} onChange={handleChange} className="form-input">
                <option value="">Select category</option>
                {Object.keys(routeMap).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </FormGroup>
            
            <FormGroup label="Description">
              <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Describe the issue in detail..." className="form-input min-h-[80px] resize-y" />
            </FormGroup>
            
            <div className="grid grid-cols-2 gap-3">
              <FormGroup label="Priority (AI-suggested)">
                <select name="priority" value={formData.priority} onChange={handleChange} className="form-input">
                  <option value="high">High — immediate action</option>
                  <option value="med">Medium — within 7 days</option>
                  <option value="low">Low — within 30 days</option>
                </select>
              </FormGroup>
              <FormGroup label="Auto-routed to">
                <input type="text" value={routedDept} readOnly className="form-input bg-background-secondary" />
              </FormGroup>
            </div>
            
            <div className="flex justify-end gap-2 mt-1">
              <button onClick={clearForm} className="btn-secondary">Clear</button>
              <button onClick={submitGrievance} className="btn-primary"><IconSend size={14} /> Submit & Route</button>
            </div>
          </div>
        </Card>

        {/* Side panels */}
        <div className="flex flex-col gap-4">
          <Card title="Intake Channels">
            <div className="flex flex-col gap-2">
              <ChannelRow icon={<IconDeviceMobile className="text-[#378ADD]" />} name="Mobile App" stats="4,231 submissions today" status="Active" color="green" />
              <ChannelRow icon={<IconWorld className="text-[#378ADD]" />} name="Web Portal" stats="1,892 submissions today" status="Active" color="green" />
              <ChannelRow icon={<IconPhoneCall className="text-[#378ADD]" />} name="Call Centre (1076)" stats="743 submissions today" status="Active" color="green" />
              <ChannelRow icon={<IconMessage className="text-[#EF9F27]" />} name="WhatsApp Bot" stats="312 submissions today" status="Beta" color="amber" />
            </div>
          </Card>
          
          <Card title="Routing Rules">
            <div className="text-[12px] text-text-secondary leading-[1.8]">
              {Object.entries(routeMap).map(([k, v]) => (
                <div key={k}>{k} &rarr; <strong className="font-medium text-text-primary">{v}</strong></div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Confirmation Banner */}
      {confirmMsg && (
        <div className="bg-background-success border border-border-success rounded-lg p-4 flex items-center gap-3">
          <IconCircleCheck className="text-text-success" size={24} />
          <div>
            <div className="text-[14px] font-medium text-text-success">{confirmMsg}</div>
            <div className="text-[12px] text-text-success opacity-90">Citizen will receive SMS confirmation. Tracking ID assigned.</div>
          </div>
        </div>
      )}
    </div>
  );
}

function FormGroup({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[12px] text-text-secondary font-medium">{label}</label>
      {children}
    </div>
  );
}

function ChannelRow({ icon, name, stats, status, color }) {
  return (
    <div className="flex items-center gap-2.5 p-2 bg-background-secondary rounded-md">
      {icon}
      <div className="flex-1">
        <div className="text-[12px] font-medium">{name}</div>
        <div className="text-[11px] text-text-secondary">{stats}</div>
      </div>
      <Pill color={color}>{status}</Pill>
    </div>
  );
}
