import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { 
  Flame, 
  Check, 
  HelpCircle, 
  AlertCircle, 
  Sparkles,
  TrendingDown,
  Layers,
  ArrowRight
} from 'lucide-react';

export default function RecoveryCenter() {
  const { currentProject, recoveries, drifts, refresh, applyRecovery } = useProject();
  const [executingId, setExecutingId] = useState(null);
  const [successId, setSuccessId] = useState(null);

  if (!currentProject) {
    return (
      <div className="empty-state-card fade-in">
        <Flame size={48} style={{ color: 'var(--color-warning)' }} />
        <h3 className="heading-text">No Project Active</h3>
        <p className="body-text" style={{ maxWidth: '400px' }}>
          Select or initialize a project to view and inject recovery protocols.
        </p>
      </div>
    );
  }

  const handleApplyRecovery = (recovery) => {
    setExecutingId(recovery.id);
    
    setTimeout(async () => {
      await applyRecovery(recovery);
      setExecutingId(null);
      setSuccessId(recovery.id);

      setTimeout(() => {
        setSuccessId(null);
      }, 3000);
    }, 1500);
  };

  const getDriftTitle = (driftId) => {
    const d = drifts.find(drift => drift.id === driftId);
    return d ? d.title : 'General Project Drift';
  };

  return (
    <div className="page-container fade-in" style={{ paddingBottom: 'var(--space-4)' }}>
      {/* Page Header */}
      <div className="page-header-container">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Recovery Intel Center</h1>
            <p className="page-description">
              AI-generated recovery protocols to resolve active execution deviations and re-align milestone delivery paths.
            </p>
          </div>
        </div>
      </div>

      {/* Recoveries List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
        {recoveries.length === 0 ? (
          <div className="empty-state-card">
            <Sparkles size={32} className="empty-state-icon" style={{ color: 'var(--color-success)' }} />
            <h4 className="empty-state-title">Execution Nominal</h4>
            <p className="empty-state-description">All subsystems are running optimally. No active recovery strategies required.</p>
          </div>
        ) : (
          recoveries.map(rec => {
            const isExecuting = executingId === rec.id;
            const isSuccess = successId === rec.id;

            return (
              <div key={rec.id} className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px' }}>
                {/* Related Drift Header */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.75rem',
                  color: 'var(--color-danger)',
                  backgroundColor: 'var(--color-danger-bg)',
                  padding: '4px 10px',
                  borderRadius: '4px',
                  alignSelf: 'flex-start',
                  border: '1px solid rgba(239, 68, 68, 0.15)'
                }}>
                  <AlertCircle size={12} />
                  <span>Addressing: <strong>{getDriftTitle(rec.driftId)}</strong></span>
                </div>

                {/* Mitigation Title & Action */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '280px' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#ffffff', marginBottom: '4px' }}>{rec.action}</h4>
                    <p className="body-text" style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>{rec.description}</p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <div className="card-base" style={{ padding: '6px 10px', textAlign: 'center', minWidth: '80px', backgroundColor: 'rgba(255,255,255,0.01)' }}>
                      <span className="section-text" style={{ fontSize: '0.55rem', display: 'block', color: '#71717a' }}>CONFIDENCE</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#ffffff' }}>{Math.round(rec.confidence * 100)}%</span>
                    </div>
                    <div className="card-base" style={{ padding: '6px 10px', textAlign: 'center', minWidth: '80px', backgroundColor: 'rgba(255,255,255,0.01)' }}>
                      <span className="section-text" style={{ fontSize: '0.55rem', display: 'block', color: '#71717a' }}>EST. EFFORT</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-success)' }}>{rec.effort}</span>
                    </div>
                  </div>
                </div>

                {/* Outcome panel */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '12px',
                  backgroundColor: 'rgba(255,255,255,0.01)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  padding: '12px'
                }}>
                  <div>
                    <span className="section-text" style={{ fontSize: '0.65rem', color: '#71717a' }}>EXPECTED OUTCOME</span>
                    <span className="body-text" style={{ fontSize: '0.8rem', display: 'block', marginTop: '2px' }}>{rec.expectedOutcome}</span>
                  </div>
                  <div>
                    <span className="section-text" style={{ fontSize: '0.65rem', color: '#71717a' }}>TIME / SCOPE CREDIT</span>
                    <span className="body-text" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-success)', display: 'block', marginTop: '2px' }}>{rec.timeSaved}</span>
                  </div>
                </div>

                {/* Apply Button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '10px', marginTop: '4px' }}>
                  <button 
                    className={`btn ${isSuccess ? 'btn-secondary' : 'btn-primary'}`}
                    style={isSuccess ? { color: 'var(--color-success)', borderColor: 'rgba(16, 185, 129, 0.2)', cursor: 'default' } : {}}
                    onClick={() => handleApplyRecovery(rec)}
                    disabled={isExecuting || isSuccess}
                  >
                    {isExecuting ? (
                      <>Mitigating Deviations...</>
                    ) : isSuccess ? (
                      <>
                        <Check size={14} style={{ marginRight: '4px' }} /> Resolution Injected
                      </>
                    ) : (
                      <>
                        Inject Workaround <ArrowRight size={14} style={{ marginLeft: '4px' }} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
