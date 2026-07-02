import React, { useState } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { X } from 'lucide-react';

export default function CreateWorkspaceModal({ onClose }) {
  const { createWorkspace, error } = useWorkspace();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [timezone, setTimezone] = useState('UTC');
  const [loading, setLoading] = useState(false);

  const handleNameChange = (val) => {
    setName(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !slug) return;
    setLoading(true);
    try {
      await createWorkspace(name, slug, timezone);
      onClose();
    } catch (err) {
      // Error handled by context
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop fade-in">
      <div className="modal-content animate-slide-up" style={{ maxWidth: '420px' }}>
        <div className="modal-header">
          <h3 className="heading-text" style={{ fontSize: '1.1rem', color: '#ffffff' }}>Create Workspace</h3>
          <button className="btn btn-ghost" style={{ height: '30px', width: '30px', padding: 0 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.65rem' }}>Workspace Name</label>
              <input 
                type="text" 
                className="form-input"
                value={name} 
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Acme Corporation"
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.65rem' }}>Workspace Slug</label>
              <input 
                type="text" 
                className="form-input"
                value={slug} 
                onChange={(e) => setSlug(e.target.value)}
                placeholder="acme-corporation"
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.65rem' }}>Timezone</label>
              <select 
                value={timezone} 
                onChange={(e) => setTimezone(e.target.value)}
                className="form-select"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">EST (New York)</option>
                <option value="Europe/London">GMT (London)</option>
                <option value="Asia/Kolkata">IST (India)</option>
                <option value="Asia/Tokyo">JST (Tokyo)</option>
              </select>
            </div>

            {error && <div style={{ color: 'var(--color-danger)', fontSize: '0.75rem', fontWeight: 500 }}>{error}</div>}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button 
              type="submit" 
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Initializing...' : 'Create Workspace'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
