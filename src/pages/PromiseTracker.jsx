import React from 'react';
import { useProject } from '../context/ProjectContext';
import { 
  CheckSquare, 
  Plus, 
  User, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  HelpCircle 
} from 'lucide-react';
import { dataStore } from '../services/dataStore';
import { eventBus, EVENTS } from '../services/eventBus';

export default function PromiseTracker({ onOpenAddPromise }) {
  const { currentProject, promises, refresh } = useProject();

  if (!currentProject) {
    return (
      <div className="empty-state-card fade-in">
        <CheckSquare size={48} style={{ color: 'var(--color-warning)' }} />
        <h3 className="heading-text">No Project Active</h3>
        <p className="body-text" style={{ maxWidth: '400px' }}>
          Select or initialize a project to track team commitments and targets.
        </p>
      </div>
    );
  }

  const handleUpdateStatus = (promiseId, newStatus) => {
    const promise = dataStore.data.promises.find(p => p.id === promiseId);
    if (promise) {
      promise.status = newStatus;
      dataStore.savePromise(promise);
      
      if (newStatus === 'broken') {
        eventBus.emit(EVENTS.PROMISE_BROKEN, { promise });
      } else if (newStatus === 'kept') {
        eventBus.emit(EVENTS.PROMISE_KEPT, { promise });
        dataStore.data.drifts = dataStore.data.drifts.filter(d => d.id !== `drift-promise-${promise.id}`);
        dataStore._save();
      }
      
      refresh();
    }
  };

  const getStatusBadge = (status) => {
    const isKept = status === 'kept';
    const isBroken = status === 'broken';
    const color = isKept ? 'var(--color-success)' : isBroken ? 'var(--color-danger)' : 'var(--color-warning)';
    const bg = isKept ? 'var(--color-success-bg)' : isBroken ? 'var(--color-danger-bg)' : 'var(--color-warning-bg)';
    const border = isKept ? 'rgba(16, 185, 129, 0.15)' : isBroken ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)';

    return (
      <span className="mono-text" style={{
        fontSize: '0.65rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        color: color,
        backgroundColor: bg,
        border: `1px solid ${border}`,
        padding: '2px 6px',
        borderRadius: '4px',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px'
      }}>
        {isKept ? <CheckCircle2 size={10} /> : isBroken ? <XCircle size={10} /> : <Clock size={10} />}
        {status}
      </span>
    );
  };

  return (
    <div className="page-container fade-in" style={{ paddingBottom: 'var(--space-4)' }}>
      {/* Page Header */}
      <div className="page-header-container">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Commitment & Promise Tracker</h1>
            <p className="page-description">
              Verify cross-team dependencies and milestone commitments. Unmet commitments generate Promise Drifts automatically.
            </p>
          </div>
          <div className="primary-actions-row">
            <button className="btn btn-primary" onClick={onOpenAddPromise}>
              <Plus size={14} /> Track Promise
            </button>
          </div>
        </div>
      </div>

      {/* Promises List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
        {promises.length === 0 ? (
          <div className="empty-state-card">
            <CheckSquare size={32} className="empty-state-icon" />
            <h4 className="empty-state-title">No Commitments Tracked</h4>
            <p className="empty-state-description">Add project commitments to measure execution trust index.</p>
            <button className="btn btn-primary" style={{ marginTop: '12px' }} onClick={onOpenAddPromise}>
              <Plus size={14} /> Track Promise
            </button>
          </div>
        ) : (
          promises.map(prom => (
            <div key={prom.id} className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff', marginBottom: '2px' }}>{prom.title}</h4>
                  <p className="body-text" style={{ fontSize: '0.8rem', color: '#a1a1aa' }}>Context: {prom.context}</p>
                </div>
                {getStatusBadge(prom.status)}
              </div>

              <div style={{
                display: 'flex',
                gap: '16px',
                fontSize: '0.75rem',
                color: '#a1a1aa',
                borderTop: '1px solid var(--border-color)',
                borderBottom: '1px solid var(--border-color)',
                padding: '8px 0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User size={12} style={{ color: '#71717a' }} />
                  <span>Promised By: <strong style={{ color: '#ffffff' }}>{prom.owner}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={12} style={{ color: '#71717a' }} />
                  <span>Target Date: <strong style={{ color: '#ffffff' }}>{new Date(prom.dueDate).toLocaleDateString()}</strong></span>
                </div>
              </div>

              {prom.status === 'pending' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                  <span className="caption-text" style={{ fontSize: '0.75rem' }}>Update Commitment State:</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      className="btn btn-secondary"
                      style={{ height: '28px', fontSize: '0.7rem', color: 'var(--color-success)', borderColor: 'rgba(16,185,129,0.2)' }}
                      onClick={() => handleUpdateStatus(prom.id, 'kept')}
                    >
                      Mark Kept
                    </button>
                    <button 
                      className="btn btn-secondary"
                      style={{ height: '28px', fontSize: '0.7rem', color: 'var(--color-danger)', borderColor: 'rgba(239,68,68,0.2)' }}
                      onClick={() => handleUpdateStatus(prom.id, 'broken')}
                    >
                      Mark Broken
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
