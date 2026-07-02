import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { X } from 'lucide-react';

export default function AddDecisionModal({ onClose }) {
  const { addDecision, currentProject } = useProject();
  const [title, setTitle] = useState('');
  const [context, setContext] = useState('');
  const [reasoning, setReasoning] = useState('');
  const [madeBy, setMadeBy] = useState(currentProject?.team?.[0]?.name || '');
  const [category, setCategory] = useState('technology');

  const handleSubmit = (e) => {
    e.preventDefault();
    addDecision({
      title,
      context,
      reasoning,
      madeBy,
      category,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop fade-in">
      <div className="modal-content animate-slide-up" style={{ maxWidth: '520px' }}>
        <div className="modal-header">
          <h3 className="heading-text" style={{ fontSize: '1.1rem', color: '#ffffff' }}>Record Decision Memory</h3>
          <button className="btn btn-ghost" style={{ height: '30px', width: '30px', padding: 0 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.65rem' }}>Decision Made</label>
              <input 
                type="text" 
                className="form-input"
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="e.g. Use Firebase instead of Supabase"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-col">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Decision Category</label>
                <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="technology">Technology Stack</option>
                  <option value="architecture">System Architecture</option>
                  <option value="scope">Scope Management</option>
                  <option value="design">Design & Styling</option>
                  <option value="strategy">Product Strategy</option>
                </select>
              </div>

              <div className="form-col">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Made By</label>
                <select className="form-select" value={madeBy} onChange={(e) => setMadeBy(e.target.value)}>
                  <option value="Team">Entire Team</option>
                  {currentProject?.team?.map(m => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.65rem' }}>Context / Background</label>
              <textarea 
                rows={2}
                className="form-textarea"
                value={context} 
                onChange={(e) => setContext(e.target.value)} 
                placeholder="What problem were we trying to solve? What were the alternatives?"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.65rem' }}>Reasoning / Trade-offs Considered</label>
              <textarea 
                rows={3}
                className="form-textarea"
                value={reasoning} 
                onChange={(e) => setReasoning(e.target.value)} 
                placeholder="Why did we choose this path? What are the implications?"
                required
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Record Decision</button>
          </div>
        </form>
      </div>
    </div>
  );
}
