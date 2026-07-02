import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { Bookmark, Plus, Search, Calendar, User, Tag } from 'lucide-react';
import { queryDecisions } from '../services/ai';

export default function DecisionMemory({ onOpenAddDecision }) {
  const { currentProject, decisions } = useProject();
  const [searchQuery, setSearchQuery] = useState('');

  if (!currentProject) {
    return (
      <div className="empty-state-card fade-in">
        <Bookmark size={48} style={{ color: 'var(--color-warning)' }} />
        <h3 className="heading-text">No Project Active</h3>
        <p className="body-text" style={{ maxWidth: '400px' }}>
          Select or initialize a project to access decision memory.
        </p>
      </div>
    );
  }

  const filteredDecisions = searchQuery.trim() 
    ? queryDecisions(decisions, searchQuery) 
    : decisions;

  return (
    <div className="page-container fade-in" style={{ paddingBottom: 'var(--space-4)' }}>
      {/* Page Header */}
      <div className="page-header-container">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Decision Memory Vault</h1>
            <p className="page-description">
              Record system architectures, technical trade-offs, and critical scope agreements to keep team reasoning transparent.
            </p>
          </div>
          <div className="primary-actions-row">
            <button className="btn btn-primary" onClick={onOpenAddDecision}>
              <Plus size={14} /> Record Decision
            </button>
          </div>
        </div>
      </div>

      {/* Search Input Card */}
      <div className="card-base card-secondary" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px' }}>
        <Search size={16} style={{ color: 'var(--text-muted)' }} />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search recorded decisions, technical reasoning, tags..."
          className="form-input"
          style={{ background: 'transparent', border: 'none', padding: 0, height: 'auto' }}
        />
      </div>

      {/* Decisions List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
        {filteredDecisions.length === 0 ? (
          <div className="empty-state-card">
            <Search size={32} className="empty-state-icon" />
            <h4 className="empty-state-title">No Decisions Found</h4>
            <p className="empty-state-description">Try searching for a different keyword or record a new decision.</p>
          </div>
        ) : (
          filteredDecisions.map(dec => (
            <div key={dec.id} className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px' }}>
              
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                <div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff', marginBottom: '6px' }}>
                    {dec.title}
                  </h4>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.65rem',
                      fontWeight: 600,
                      color: 'var(--primary)',
                      backgroundColor: 'rgba(92, 95, 255, 0.08)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      textTransform: 'uppercase'
                    }}>
                      <Tag size={10} /> {dec.category}
                    </span>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.65rem',
                      fontWeight: 500,
                      color: '#a1a1aa',
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                      padding: '2px 6px',
                      borderRadius: '4px'
                    }}>
                      <User size={10} /> {dec.madeBy || dec.owner || 'System'}
                    </span>
                  </div>
                </div>
                <span className="mono-text" style={{ fontSize: '0.7rem', color: '#71717a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={12} /> {new Date(dec.date).toLocaleDateString()}
                </span>
              </div>

              {/* Context */}
              {dec.context && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderLeft: '2px solid var(--border-color)', paddingLeft: '12px' }}>
                  <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>CONTEXT & CONSTRAINTS</span>
                  <p className="body-text" style={{ fontSize: '0.8rem', lineHeight: '1.4', margin: 0 }}>{dec.context}</p>
                </div>
              )}

              {/* Reasoning */}
              {dec.reasoning && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderLeft: '2px solid var(--primary)', paddingLeft: '12px' }}>
                  <span className="section-text" style={{ fontSize: '0.6rem', color: 'var(--primary)' }}>DECISION & TRADE-OFFS</span>
                  <p className="body-text" style={{ fontSize: '0.8rem', lineHeight: '1.4', margin: 0 }}>{dec.reasoning}</p>
                </div>
              )}

            </div>
          ))
        )}
      </div>
    </div>
  );
}
