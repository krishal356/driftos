import React from 'react';
import { useProject } from '../context/ProjectContext';
import { 
  AlertTriangle, 
  Radio, 
  ArrowRight, 
  Clock, 
  Cpu, 
  Compass, 
  Layers, 
  HeartHandshake,
  CheckCircle,
  XCircle,
  History,
  Sparkles,
  Check
} from 'lucide-react';

export default function DriftCenter({ setCurrentTab }) {
  const { 
    currentProject, 
    drifts, 
    driftsLiveStatus, 
    lemmaConnectionStatus,
    lemmaLatency,
    syncRate,
    tasks, 
    dismissDrift,
    recommendations,
    outcomes,
    updateRecommendationStatus
  } = useProject();

  if (!currentProject) {
    return (
      <div className="empty-state-card fade-in">
        <AlertTriangle size={48} style={{ color: 'var(--color-warning)' }} />
        <h3 className="heading-text">No Project Active</h3>
        <p className="body-text" style={{ maxWidth: '400px' }}>
          Select or initialize a project to monitor execution drifts.
        </p>
      </div>
    );
  }

  const getTaskName = (taskId) => {
    const t = tasks.find(item => item.id === taskId);
    return t ? t.title : 'General Workspace';
  };

  const getDriftIcon = (type) => {
    switch (type) {
      case 'deadline': return <Clock size={16} />;
      case 'dependency': return <Layers size={16} />;
      case 'promise': return <HeartHandshake size={16} />;
      case 'scope': return <Compass size={16} />;
      default: return <Cpu size={16} />;
    }
  };

  return (
    <div className="page-container fade-in" style={{ paddingBottom: 'var(--space-4)' }}>
      {/* Page Header */}
      <div className="page-header-container">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Drift Detection Center</h1>
            <p className="page-description">
              Execution drift highlights gaps between expected baseline commitments and real-time execution telemetry.
            </p>
          </div>
          <div className="primary-actions-row">
            <span style={{
              fontSize: '0.7rem',
              fontWeight: '600',
              padding: '4px 12px',
              borderRadius: '99px',
              backgroundColor: 
                lemmaConnectionStatus === 'Connected' ? 'rgba(16, 185, 129, 0.08)' :
                lemmaConnectionStatus === 'Offline' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(92, 95, 255, 0.08)',
              color: 
                lemmaConnectionStatus === 'Connected' ? 'var(--color-success)' :
                lemmaConnectionStatus === 'Offline' ? 'var(--color-danger)' : 'var(--primary)',
              border: `1px solid ${
                lemmaConnectionStatus === 'Connected' ? 'rgba(16, 185, 129, 0.15)' :
                lemmaConnectionStatus === 'Offline' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(92, 95, 255, 0.15)'
              }`,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span className={`pulse-dot`} style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 
                  lemmaConnectionStatus === 'Connected' ? 'var(--color-success)' :
                  lemmaConnectionStatus === 'Offline' ? 'var(--color-danger)' : 'var(--primary)',
                display: 'inline-block'
              }} />
              <span>Lemma {lemmaConnectionStatus}</span>
              {lemmaConnectionStatus === 'Connected' && (
                <span style={{ color: '#71717a', fontSize: '0.65rem', marginLeft: '4px' }}>
                  ({lemmaLatency}ms • {syncRate})
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* AI Context Summary Banner */}
      <div className="ai-context-summary">
        <Sparkles size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong>Drift Engine Diagnostics:</strong> Active workspace scans identified {drifts.length} deviations from project plan constraints. Resolve drifts in the Recovery Center or approve tactical recommendations below.
        </div>
      </div>

      {/* Main Workspace - Drifts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '16px', marginTop: '8px' }}>
        {drifts.length === 0 ? (
          <div className="empty-state-card" style={{ gridColumn: '1 / -1' }}>
            <Radio size={32} className="empty-state-icon" />
            <h4 className="empty-state-title">System Nominal</h4>
            <p className="empty-state-description">No active execution drift or anomalies detected in the project yet.</p>
          </div>
        ) : (
          drifts.map(drift => {
            const isCritical = drift.severity === 'critical';
            return (
              <div 
                key={drift.id} 
                className={`card-base ${isCritical ? 'card-alert' : 'card-secondary'}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  justifyContent: 'space-between'
                }}
              >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {getDriftIcon(drift.type)}
                    <div>
                      <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff' }}>
                        {drift.title || 'Execution Anomaly'}
                      </h4>
                      <span className="caption-text" style={{ fontSize: '0.65rem' }}>
                        Detected {new Date(drift.detectedAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>

                  <span className="mono-text" style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: isCritical ? 'var(--color-danger-bg)' : 'var(--color-warning-bg)',
                    color: isCritical ? 'var(--color-danger)' : 'var(--color-warning)',
                    border: `1px solid ${isCritical ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                  }}>
                    {drift.severity}
                  </span>
                </div>

                {/* Associated Task */}
                <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>
                  <span style={{ fontWeight: 600, marginRight: '4px' }}>TASK:</span>
                  <span className="mono-text">{getTaskName(drift.taskId)}</span>
                </div>

                {/* Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>DETAILS</span>
                  <p className="body-text" style={{ fontSize: '0.8rem', margin: 0, lineHeight: 1.4 }}>{drift.description}</p>
                </div>

                {/* Telemetry Metrics */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.01)',
                  padding: '10px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-color)'
                }}>
                  <div>
                    <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>CASCADING IMPACT</span>
                    <div style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--color-warning)', marginTop: '2px' }}>{drift.impact || 'Medium'}</div>
                  </div>
                  <div>
                    <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>CONFIDENCE MATCH</span>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-success)', marginTop: '2px' }}>{drift.confidence || 90}%</div>
                  </div>
                  <div>
                    <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>EVIDENCE</span>
                    <div style={{ fontSize: '0.75rem', color: '#a1a1aa', marginTop: '2px' }}>
                      {drift.evidenceUsed && drift.evidenceUsed.length > 0 ? drift.evidenceUsed.join(', ') : 'Direct System Event'}
                    </div>
                  </div>
                  <div>
                    <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>ROUTER ROUTING</span>
                    <div className="mono-text" style={{ fontSize: '0.7rem', color: '#a1a1aa', marginTop: '2px' }}>
                      {drift.routingLog || 'Deterministic'}
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '10px', marginTop: '4px' }}>
                  <button
                    className="btn btn-ghost"
                    style={{ padding: 0, height: 'auto', fontSize: '0.75rem', textDecoration: 'underline' }}
                    onClick={() => {
                      if (confirm('Are you sure you want to dismiss this warning?')) {
                        dismissDrift(drift.id);
                      }
                    }}
                  >
                    Dismiss Warning
                  </button>
                  <button 
                    className="btn btn-secondary" 
                    style={{ height: '28px', padding: '0 8px', fontSize: '0.7rem' }}
                    onClick={() => setCurrentTab('recovery')}
                  >
                    Resolve Drift <ArrowRight size={12} style={{ marginLeft: '4px' }} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Strategic Recovery Recommendations */}
      <div className="page-header-container" style={{ marginTop: 'var(--space-3)' }}>
        <h3 className="heading-text" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={16} style={{ color: 'var(--primary)' }} />
          Strategic Recovery Recommendations
        </h3>
        <p className="page-description">AI-generated interventions mapping recommendations to active execution outcomes.</p>
      </div>

      {/* Stats row */}
      {(() => {
        const totalOutcomes = outcomes.length;
        const acceptedOutcomes = outcomes.filter(o => o.status === 'accepted' || o.status === 'completed' || o.status === 'modified').length;
        const acceptanceRate = totalOutcomes > 0 ? Math.round((acceptedOutcomes / totalOutcomes) * 100) : 100;
        const highEffectiveness = outcomes.filter(o => o.effectiveness === 'high').length;
        const recoverySuccessRate = acceptedOutcomes > 0 ? Math.round((highEffectiveness / acceptedOutcomes) * 100) : 100;

        return (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginTop: '8px' }}>
            <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span className="section-text" style={{ fontSize: '0.65rem' }}>INTERVENTION ACCEPTANCE</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-success)' }}>{acceptanceRate}%</span>
                <span className="caption-text">({acceptedOutcomes} of {totalOutcomes})</span>
              </div>
              <div style={{ width: '100%', height: '3px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: `${acceptanceRate}%`, height: '100%', backgroundColor: 'var(--color-success)' }} />
              </div>
            </div>

            <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span className="section-text" style={{ fontSize: '0.65rem' }}>RECOVERY SUCCESS RATE</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{recoverySuccessRate}%</span>
                <span className="caption-text">({highEffectiveness} high impact)</span>
              </div>
              <div style={{ width: '100%', height: '3px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: `${recoverySuccessRate}%`, height: '100%', backgroundColor: 'var(--primary)' }} />
              </div>
            </div>

            <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span className="section-text" style={{ fontSize: '0.65rem' }}>TOTAL INTERVENTIONS</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>{totalOutcomes}</span>
              <span className="caption-text">Audited outcomes ledger</span>
            </div>

            <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span className="section-text" style={{ fontSize: '0.65rem' }}>ACTIVE ANOMALIES</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-danger)' }}>{drifts.length}</span>
              <span className="caption-text">Unmitigated timeline threats</span>
            </div>
          </div>
        );
      })()}

      {/* Recommendations Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '16px', marginTop: '16px' }}>
        {recommendations.length === 0 ? (
          <div className="empty-state-card" style={{ gridColumn: '1 / -1' }}>
            <Sparkles size={32} className="empty-state-icon" />
            <h5 className="empty-state-title">No Active Recommendations</h5>
            <p className="empty-state-description">Drift parameters are within baseline limits. No AI recommendation generated.</p>
          </div>
        ) : (
          recommendations.map(rec => {
            const associatedDrift = drifts.find(d => d.id === rec.driftId || d.id === rec.drift_id);
            const statusColor = rec.status === 'accepted' ? 'var(--color-success)' :
                                rec.status === 'completed' ? 'var(--primary)' :
                                rec.status === 'modified' ? 'var(--color-info)' :
                                rec.status === 'rejected' ? 'var(--color-danger)' :
                                rec.status === 'expired' ? '#71717a' : 'var(--color-warning)';
            
            return (
              <div key={rec.id} className="card-base card-secondary" style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px'
              }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                    <span className="caption-text" style={{ fontSize: '0.65rem' }}>
                      Addressing: <strong style={{ color: '#ffffff' }}>{associatedDrift ? associatedDrift.title : 'Project Anomaly'}</strong>
                    </span>
                    <span style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      backgroundColor: `${statusColor}15`,
                      color: statusColor,
                      border: `1px solid ${statusColor}33`
                    }}>{rec.status}</span>
                  </div>

                  <h5 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#ffffff', marginBottom: '4px' }}>{rec.title}</h5>
                  <p className="body-text" style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>{rec.action}</p>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1.2fr 0.8fr',
                  gap: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.01)',
                  padding: '8px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-color)'
                }}>
                  <div>
                    <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>IMPACT ESTIMATE</span>
                    <div style={{ fontSize: '0.75rem', color: '#ffffff', fontWeight: 500 }}>{rec.impactEstimate || rec.impact_estimate || 'Moderate'}</div>
                  </div>
                  <div>
                    <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>PROPOSED OWNER</span>
                    <div style={{ fontSize: '0.75rem', color: '#ffffff', fontWeight: 500 }}>{rec.owner || 'Unassigned'}</div>
                  </div>
                </div>

                {/* Actions Footer */}
                {rec.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                    <button
                      className="btn btn-primary"
                      style={{ flex: 1, height: '28px', fontSize: '0.75rem' }}
                      onClick={() => updateRecommendationStatus(rec.id, 'accepted', {
                        actor: 'Team Lead',
                        resolutionSummary: `Approved action: ${rec.action}`,
                        effectiveness: 'high'
                      })}
                    >
                      Approve
                    </button>
                    <button
                      className="btn btn-secondary"
                      style={{ height: '28px', fontSize: '0.75rem' }}
                      onClick={() => {
                        const newAction = prompt("Modify intervention details:", rec.action);
                        if (newAction) {
                          updateRecommendationStatus(rec.id, 'modified', {
                            actor: 'Team Lead',
                            resolutionSummary: `Modified action: ${newAction}`,
                            effectiveness: 'high'
                          });
                        }
                      }}
                    >
                      Modify
                    </button>
                    <button
                      className="btn btn-danger"
                      style={{ height: '28px', fontSize: '0.75rem', padding: '0 8px' }}
                      onClick={() => updateRecommendationStatus(rec.id, 'rejected', {
                        actor: 'Team Lead',
                        resolutionSummary: 'Rejected manually.',
                        effectiveness: 'none'
                      })}
                    >
                      Reject
                    </button>
                  </div>
                )}

                {(rec.status === 'accepted' || rec.status === 'modified') && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                    <button
                      className="btn btn-primary"
                      style={{ flex: 1, height: '28px', fontSize: '0.75rem', background: 'var(--color-success)', borderColor: 'transparent' }}
                      onClick={() => {
                        const feedback = prompt("Execution summary / Lessons learned:", "Resolved successfully.");
                        if (feedback !== null) {
                          updateRecommendationStatus(rec.id, 'completed', {
                            actor: 'Team Lead',
                            resolutionSummary: `Action complete.`,
                            effectiveness: 'high',
                            lessonsLearned: feedback
                          });
                        }
                      }}
                    >
                      Mark Completed
                    </button>
                    <button
                      className="btn btn-ghost"
                      style={{ height: '28px', fontSize: '0.75rem' }}
                      onClick={() => {
                        if (confirm("Expire recommendation?")) {
                          updateRecommendationStatus(rec.id, 'expired', {
                            actor: 'System',
                            resolutionSummary: 'Expired.',
                            effectiveness: 'none'
                          });
                        }
                      }}
                    >
                      Expire
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Outcome Logs Section */}
      <div className="page-header-container" style={{ marginTop: 'var(--space-3)' }}>
        <h3 className="heading-text" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <History size={16} style={{ color: 'var(--primary)' }} />
          Execution Outcomes Audit Log
        </h3>
        <p className="page-description">Historical ledger of approved recovery interventions and lessons learned.</p>
      </div>

      <div className="table-container">
        {outcomes.length === 0 ? (
          <p className="body-text" style={{ textAlign: 'center', padding: '32px', color: '#71717a' }}>
            No outcomes recorded yet. Approve recommendations to populate logs.
          </p>
        ) : (
          <table className="enterprise-table">
            <thead>
              <tr>
                <th>RECOMMENDATION</th>
                <th>STATUS</th>
                <th>DECIDED BY</th>
                <th>EFFECTIVENESS</th>
                <th>RESOLUTION SUMMARY</th>
                <th>LESSONS LEARNED</th>
              </tr>
            </thead>
            <tbody>
              {outcomes.map(out => {
                const recObj = recommendations.find(r => r.id === out.recommendationId || r.id === out.recommendation_id);
                const decider = out.approvedBy || out.rejectedBy || 'System';
                const statusColor = out.status === 'accepted' ? 'var(--color-success)' :
                                    out.status === 'completed' ? 'var(--primary)' :
                                    out.status === 'modified' ? 'var(--color-info)' :
                                    out.status === 'rejected' ? 'var(--color-danger)' : '#71717a';
                return (
                  <tr key={out.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#ffffff' }}>{recObj ? recObj.title : 'General Recommendation'}</div>
                    </td>
                    <td>
                      <span style={{
                        fontSize: '0.65rem',
                        fontWeight: '700',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: `${statusColor}15`,
                        color: statusColor,
                        border: `1px solid ${statusColor}33`
                      }}>{out.status.toUpperCase()}</span>
                    </td>
                    <td>{decider}</td>
                    <td>
                      <span style={{
                        color: out.effectiveness === 'high' ? 'var(--color-success)' : '#a1a1aa'
                      }}>{out.effectiveness?.toUpperCase() || 'N/A'}</span>
                    </td>
                    <td>{out.resolutionSummary}</td>
                    <td><em style={{ color: 'var(--text-secondary)' }}>{out.lessonsLearned}</em></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
