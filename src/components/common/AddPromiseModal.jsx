import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { X } from 'lucide-react';

export default function AddPromiseModal({ onClose }) {
  const { addPromise, currentProject } = useProject();
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState(currentProject?.team?.[0]?.name || '');
  const [dueDate, setDueDate] = useState('');
  const [context, setContext] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    addPromise({
      title,
      owner,
      dueDate: new Date(dueDate).toISOString(),
      context,
      status: 'pending',
    });
    onClose();
  };

  return (
    <div className="modal-backdrop fade-in">
      <div className="modal-content animate-slide-up" style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h3 className="heading-text" style={{ fontSize: '1.1rem', color: '#ffffff' }}>Track Team Promise / Commitment</h3>
          <button className="btn btn-ghost" style={{ height: '30px', width: '30px', padding: 0 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.65rem' }}>What was promised? (Commitment Title)</label>
              <input 
                type="text" 
                className="form-input"
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="e.g. Deliver completed landing page assets"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-col">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Who committed?</label>
                <select className="form-select" value={owner} onChange={(e) => setOwner(e.target.value)} required>
                  <option value="">Select Builder</option>
                  {currentProject?.team?.map(m => (
                    <option key={m.id} value={m.name}>{m.name} ({m.role})</option>
                  ))}
                </select>
              </div>

              <div className="form-col">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Promise Deadline</label>
                <input 
                  type={currentProject?.mode === 'hackathon' ? 'datetime-local' : 'date'}
                  className="form-input"
                  value={dueDate} 
                  onChange={(e) => setDueDate(e.target.value)} 
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.65rem' }}>Commitment Context (Slack/Meeting details)</label>
              <textarea 
                rows={3}
                className="form-textarea"
                value={context} 
                onChange={(e) => setContext(e.target.value)} 
                placeholder="e.g. Promised during morning standup. Crucial for backend integration test starting Friday evening."
                required
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Record Promise</button>
          </div>
        </form>
      </div>
    </div>
  );
}
