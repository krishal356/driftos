import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { X } from 'lucide-react';

export default function AddTaskModal({ onClose }) {
  const { addTask, currentProject } = useProject();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [owner, setOwner] = useState(currentProject?.team?.[0]?.name || '');
  const [status, setStatus] = useState('todo');
  const [dueDate, setDueDate] = useState('');
  const [blockedBy, setBlockedBy] = useState('');
  const [blockedReason, setBlockedReason] = useState('');
  const [tags, setTags] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    addTask({
      title,
      priority,
      owner,
      status: blockedBy ? 'blocked' : status,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      blockedBy: blockedBy || null,
      blockedReason: blockedBy ? blockedReason || 'Blocked by upstream dependency' : null,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
    });
    onClose();
  };

  return (
    <div className="modal-backdrop fade-in">
      <div className="modal-content animate-slide-up" style={{ maxWidth: '540px' }}>
        <div className="modal-header">
          <h3 className="heading-text" style={{ fontSize: '1.1rem', color: '#ffffff' }}>Create Execution Task</h3>
          <button className="btn btn-ghost" style={{ height: '30px', width: '30px', padding: 0 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.65rem' }}>Task Title</label>
              <input 
                type="text" 
                className="form-input"
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="e.g. Integrate Stripe Payment Intents API"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-col">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Priority</label>
                <select className="form-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="critical">Critical Path</option>
                </select>
              </div>

              <div className="form-col">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Initial Status</label>
                <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)} disabled={!!blockedBy}>
                  <option value="backlog">Backlog</option>
                  <option value="todo">Todo</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="done">Done</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-col">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Owner / Assignee</label>
                <select className="form-select" value={owner} onChange={(e) => setOwner(e.target.value)}>
                  <option value="">Unassigned</option>
                  {currentProject?.team?.map(m => (
                    <option key={m.id} value={m.name}>{m.name} ({m.role})</option>
                  ))}
                </select>
              </div>

              <div className="form-col">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Due Date</label>
                <input 
                  type={currentProject?.mode === 'hackathon' ? 'datetime-local' : 'date'}
                  className="form-input"
                  value={dueDate} 
                  onChange={(e) => setDueDate(e.target.value)} 
                />
              </div>
            </div>

            <div style={{
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '12px',
              backgroundColor: 'rgba(255,255,255,0.01)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <span className="section-text" style={{ fontSize: '0.65rem', color: '#71717a' }}>Dependency Settings (Optional)</span>
              
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Blocked By Task</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={blockedBy} 
                  onChange={(e) => setBlockedBy(e.target.value)} 
                  placeholder="e.g. AI Model schema finalization"
                />
              </div>

              {blockedBy && (
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.65rem' }}>Blocker Reason / Details</label>
                  <input 
                    type="text" 
                    className="form-input"
                    value={blockedReason} 
                    onChange={(e) => setBlockedReason(e.target.value)} 
                    placeholder="Why is this task blocked? (e.g. schema changes require final signature)"
                  />
                </div>
              )}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.65rem' }}>Tags (Comma-separated)</label>
              <input 
                type="text" 
                className="form-input"
                value={tags} 
                onChange={(e) => setTags(e.target.value)} 
                placeholder="e.g. frontend, billing, api"
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create & Track Task</button>
          </div>
        </form>
      </div>
    </div>
  );
}
