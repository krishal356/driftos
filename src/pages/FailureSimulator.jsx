import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { Skull, AlertTriangle, ShieldAlert, Zap, RefreshCw } from 'lucide-react';

export default function FailureSimulator() {
  const { currentProject, getFailureSimulations } = useProject();
  const [simulations, setSimulations] = useState([]);
  const [loading, setLoading] = useState(false);

  if (!currentProject) {
    return (
      <div className="empty-state-card fade-in">
        <Skull size={48} style={{ color: 'var(--color-warning)' }} />
        <h3 className="heading-text">No Project Active</h3>
        <p className="body-text" style={{ maxWidth: '400px' }}>
          Select or initialize a project to simulate execution stressors and vulnerability points.
        </p>
      </div>
    );
  }

  const handleSimulate = () => {
    setLoading(true);
    setSimulations([]);
    
    setTimeout(() => {
      const results = getFailureSimulations();
      setSimulations(results);
      setLoading(false);
    }, 1200);
  };

  const getImpactBadge = (imp) => {
    const isCritical = imp === 'critical';
    const isHigh = imp === 'high';
    const color = isCritical ? 'var(--color-danger)' : isHigh ? 'var(--color-warning)' : 'var(--color-info)';
    const bg = isCritical ? 'var(--color-danger-bg)' : isHigh ? 'var(--color-warning-bg)' : 'var(--color-info-bg)';
    const border = isCritical ? 'rgba(239, 68, 68, 0.2)' : isHigh ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)';

    return (
      <span className="mono-text" style={{
        fontSize: '0.65rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        color: color,
        backgroundColor: bg,
        border: `1px solid ${border}`,
        padding: '2px 6px',
        borderRadius: '4px'
      }}>
        {imp === 'critical' ? 'Critical Blocker' : imp === 'high' ? 'High Severity' : 'Moderate Risk'}
      </span>
    );
  };

  return (
    <div className="page-container fade-in" style={{ paddingBottom: 'var(--space-4)' }}>
      {/* Page Header */}
      <div className="page-header-container">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Pre-Mortem Failure Simulator</h1>
            <p className="page-description">
              Execute simulated execution stressors to discover potential points of failure before they delay deliverables.
            </p>
          </div>
        </div>
      </div>

      {/* Simulator Control Card */}
      <div className="card-primary" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px',
        background: 'radial-gradient(100% 100% at 0% 0%, rgba(239, 68, 68, 0.04) 0%, rgba(0, 0, 0, 0) 100%), var(--bg-card)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Zap size={18} style={{ color: 'var(--color-danger)' }} />
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff' }}>Run Risk Stress Simulation</h4>
            <p className="caption-text">
              Analyses current scope metrics, work distribution, active commitments, and blockers.
            </p>
          </div>
        </div>
        <button 
          className="btn" 
          onClick={handleSimulate}
          disabled={loading}
          style={{
            background: 'linear-gradient(135deg, #ef4444 0%, #ec4899 100%)',
            color: '#ffffff',
            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.15)'
          }}
        >
          {loading ? (
            <>
              <RefreshCw size={14} className="spin" /> Simulating Stressors...
            </>
          ) : (
            <>Run Pre-Mortem Scan</>
          )}
        </button>
      </div>

      {/* Simulation Results */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
        {loading ? (
          <div className="card-base" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px', gap: '12px' }}>
            <ShieldAlert size={32} className="pulse" style={{ color: 'var(--color-danger)' }} />
            <span className="body-text">Running cascading scope failure and dependency disruption models...</span>
          </div>
        ) : simulations.length === 0 ? (
          <div className="empty-state-card">
            <AlertTriangle size={32} className="empty-state-icon" />
            <h4 className="empty-state-title">Simulator Ready</h4>
            <p className="empty-state-description">Trigger a stress simulation scan to view structural vulnerabilities.</p>
          </div>
        ) : (
          simulations.map(sim => (
            <div key={sim.id} className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff' }}>{sim.title}</h4>
                {getImpactBadge(sim.impact)}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>SIMULATION SCENARIO</span>
                <p className="body-text" style={{ fontSize: '0.8rem', lineHeight: '1.4', margin: 0 }}>{sim.scenario}</p>
              </div>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                backgroundColor: 'rgba(239, 68, 68, 0.02)',
                padding: '10px',
                borderRadius: '6px',
                borderLeft: '3px solid var(--color-danger)'
              }}>
                <span className="section-text" style={{ fontSize: '0.6rem', color: 'var(--color-danger)' }}>CASCADING PROJECT IMPACT</span>
                <p className="body-text" style={{ fontSize: '0.8rem', lineHeight: '1.4', margin: 0, color: '#ffffff' }}>{sim.result}</p>
              </div>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                backgroundColor: 'rgba(16, 185, 129, 0.02)',
                padding: '10px',
                borderRadius: '6px',
                borderLeft: '3px solid var(--color-success)'
              }}>
                <span className="section-text" style={{ fontSize: '0.6rem', color: 'var(--color-success)' }}>TACTICAL MITIGATION & RISK EXCLUSION PLAN</span>
                <p className="body-text" style={{ fontSize: '0.8rem', lineHeight: '1.4', margin: 0, color: '#ffffff' }}>{sim.prevention}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
