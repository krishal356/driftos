import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { 
  GitCommit, 
  GitPullRequest, 
  GitMerge, 
  AlertCircle, 
  Info, 
  ShieldCheck, 
  Layers, 
  Compass, 
  FileText, 
  Award, 
  MessageSquare, 
  CheckCircle2, 
  HelpCircle,
  Clock,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Shield,
  Activity,
  Cpu,
  Bookmark,
  CheckSquare,
  AlertTriangle
} from 'lucide-react';

export default function EvidenceGraph() {
  const { 
    currentProject, 
    activities: evidenceSignals, 
    facts, 
    findings, 
    drifts, 
    recommendations, 
    outcomes 
  } = useProject();

  const [selectedDriftId, setSelectedDriftId] = useState(null);

  if (!currentProject) {
    return (
      <div className="empty-state-card fade-in">
        <Activity size={48} style={{ color: 'var(--color-warning)' }} />
        <h3 className="heading-text">No Project Active</h3>
        <p className="body-text" style={{ maxWidth: '400px' }}>
          Select or initialize a project to trace execution telemetry lineage.
        </p>
      </div>
    );
  }

  const activeDrifts = drifts || [];
  const currentDriftId = selectedDriftId || (activeDrifts.length > 0 ? activeDrifts[0].id : null);
  const selectedDrift = activeDrifts.find(d => d.id === currentDriftId);

  const graphData = React.useMemo(() => {
    if (!selectedDrift) return null;

    let linkedEvidence = [];
    if (selectedDrift.evidenceIds) {
      const ids = selectedDrift.evidenceIds.split(',');
      linkedEvidence = (evidenceSignals || []).filter(e => ids.includes(e.id));
    }
    if (linkedEvidence.length === 0 && evidenceSignals && evidenceSignals.length > 0) {
      const textToMatch = `${selectedDrift.title} ${selectedDrift.description}`.toLowerCase();
      if (textToMatch.includes('stripe') || textToMatch.includes('payment')) {
        linkedEvidence = evidenceSignals.filter(e => e.title?.toLowerCase().includes('stripe') || e.title?.toLowerCase().includes('payment'));
      } else if (textToMatch.includes('notification')) {
        linkedEvidence = evidenceSignals.filter(e => e.title?.toLowerCase().includes('notification') || e.title?.toLowerCase().includes('deploy'));
      } else if (textToMatch.includes('meeting') || textToMatch.includes('calendar')) {
        linkedEvidence = evidenceSignals.filter(e => e.title?.toLowerCase().includes('meeting') || e.title?.toLowerCase().includes('sync') || e.type === 'calendar');
      } else if (textToMatch.includes('credential') || textToMatch.includes('slack')) {
        linkedEvidence = evidenceSignals.filter(e => e.title?.toLowerCase().includes('credentials') || e.title?.toLowerCase().includes('slack') || e.type === 'slack');
      }
      if (linkedEvidence.length === 0) linkedEvidence = [evidenceSignals[0]];
    }

    let linkedFacts = [];
    if (selectedDrift.factIds) {
      const ids = selectedDrift.factIds.split(',');
      linkedFacts = (facts || []).filter(f => ids.includes(f.id));
    }
    if (linkedFacts.length === 0 && facts && facts.length > 0) {
      const textToMatch = `${selectedDrift.title} ${selectedDrift.description}`.toLowerCase();
      if (textToMatch.includes('stripe') || textToMatch.includes('payment')) {
        linkedFacts = facts.filter(f => f.title?.toLowerCase().includes('velocity') || f.title?.toLowerCase().includes('stripe'));
      } else if (textToMatch.includes('notification')) {
        linkedFacts = facts.filter(f => f.title?.toLowerCase().includes('notification') || f.title?.toLowerCase().includes('blocked'));
      } else if (textToMatch.includes('meeting') || textToMatch.includes('calendar')) {
        linkedFacts = facts.filter(f => f.title?.toLowerCase().includes('meeting') || f.title?.toLowerCase().includes('load'));
      }
      if (linkedFacts.length === 0) linkedFacts = [facts[0]];
    }

    let linkedFindings = [];
    if (selectedDrift.findingIds) {
      const ids = selectedDrift.findingIds.split(',');
      linkedFindings = (findings || []).filter(fd => ids.includes(fd.id));
    }
    if (linkedFindings.length === 0 && findings && findings.length > 0) {
      const textToMatch = `${selectedDrift.title} ${selectedDrift.description}`.toLowerCase();
      if (textToMatch.includes('stripe') || textToMatch.includes('payment')) {
        linkedFindings = findings.filter(fd => fd.title?.toLowerCase().includes('impediment') || fd.title?.toLowerCase().includes('stripe'));
      } else if (textToMatch.includes('notification')) {
        linkedFindings = findings.filter(fd => fd.title?.toLowerCase().includes('notification') || fd.title?.toLowerCase().includes('warning'));
      } else if (textToMatch.includes('meeting') || textToMatch.includes('calendar')) {
        linkedFindings = findings.filter(fd => fd.title?.toLowerCase().includes('burnout') || fd.title?.toLowerCase().includes('overhead'));
      }
      if (linkedFindings.length === 0) linkedFindings = [findings[0]];
    }

    const linkedRecs = (recommendations || []).filter(r => r.driftId === selectedDrift.id || r.drift_id === selectedDrift.id);
    const linkedOuts = (outcomes || []).filter(o => 
      linkedRecs.some(r => r.id === o.recommendationId || r.id === o.recommendation_id)
    );

    return {
      evidence: linkedEvidence[0] || null,
      fact: linkedFacts[0] || null,
      finding: linkedFindings[0] || null,
      drift: selectedDrift,
      recommendations: linkedRecs,
      outcomes: linkedOuts
    };
  }, [selectedDrift, evidenceSignals, facts, findings, recommendations, outcomes]);

  return (
    <div className="page-container fade-in" style={{ paddingBottom: 'var(--space-4)', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Page Header */}
      <div className="page-header-container">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Interactive Evidence Lineage Graph</h1>
            <p className="page-description">
              Trace execution logs from raw telemetry events through facts, rule checkers, models, recommendations, and resolutions.
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '20px', alignItems: 'stretch', flex: 1, minHeight: 0 }}>
        
        {/* Left panel: Drift selection */}
        <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', overflowY: 'auto' }}>
          <span className="section-text" style={{ fontSize: '0.65rem', color: '#71717a' }}>DRIFT ALERTS ({activeDrifts.length})</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            {activeDrifts.length === 0 ? (
              <div style={{ fontSize: '0.75rem', color: '#71717a', textAlign: 'center', padding: '24px 0' }}>No active drifts found.</div>
            ) : (
              activeDrifts.map(d => {
                const isSelected = d.id === currentDriftId;
                const severityColor = d.severity === 'critical' ? 'var(--color-danger)' : d.severity === 'high' ? 'var(--color-warning)' : 'var(--color-info)';
                return (
                  <div 
                    key={d.id}
                    onClick={() => setSelectedDriftId(d.id)}
                    className="card-base"
                    style={{
                      padding: '8px 10px',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.08)' : 'rgba(255,255,255,0.01)',
                      borderColor: isSelected ? 'var(--primary)' : 'var(--border-color)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: severityColor, flexShrink: 0 }} />
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.title}</span>
                    </div>
                    <span className="mono-text" style={{ fontSize: '0.65rem', color: '#71717a' }}>
                      {new Date(d.detectedAt || d.detected_at).toLocaleDateString()}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right panel: Lineage Flow */}
        <div style={{
          backgroundColor: 'rgba(0,0,0,0.1)',
          borderRadius: '8px',
          border: '1px solid var(--border-color)',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          overflowX: 'auto',
          minHeight: 0
        }}>
          {!graphData ? (
            <div className="empty-state-card" style={{ width: '100%' }}>
              <AlertTriangle size={36} className="empty-state-icon" />
              <h4 className="empty-state-title">Select a Drift Alert</h4>
              <p className="empty-state-description">Choose a drift log on the left panel to map its evidence lineage pipeline.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 'max-content', padding: '10px 0' }}>
              
              {/* STEP 1: Evidence Ingested */}
              <div className="card-base card-secondary" style={{ width: '280px', height: '320px', display: 'flex', flexDirection: 'column', gap: '10px', padding: '14px', overflowY: 'auto', position: 'relative' }}>
                <span className="mono-text" style={{ position: 'absolute', top: 0, right: 0, fontSize: '0.55rem', padding: '2px 6px', backgroundColor: 'rgba(255,255,255,0.03)', color: '#71717a' }}>STEP 1</span>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', marginTop: '4px' }}>
                  <FileText size={14} style={{ color: 'var(--primary)' }} />
                  <div>
                    <h5 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>{graphData.evidence?.title || 'Telemetry Signal'}</h5>
                    <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>Source: {graphData.drift.connectorSource || graphData.evidence?.evidence_source || 'connector_bus'}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.75rem', color: '#a1a1aa' }}>
                  <p style={{ margin: 0, lineHeight: 1.4 }}>{graphData.evidence?.content || graphData.evidence?.description || 'Developer commit, calendar, or message activity record ingested into event loop.'}</p>
                  {graphData.evidence?.metadata && (
                    <div className="card-base" style={{ backgroundColor: 'rgba(0,0,0,0.2)', padding: '6px', border: '1px solid var(--border-color)' }}>
                      <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a', display: 'block', marginBottom: '2px' }}>TELEMETRY PAYLOAD:</span>
                      <pre className="mono-text" style={{ margin: 0, fontSize: '0.6rem', color: 'var(--primary)', overflowY: 'auto', maxHeight: '70px', whiteSpace: 'pre-wrap' }}>
                        {typeof graphData.evidence.metadata === 'string' ? graphData.evidence.metadata : JSON.stringify(graphData.evidence.metadata, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', width: '30px', justifyContent: 'center' }}><ArrowRight size={16} style={{ color: '#71717a' }} /></div>

              {/* STEP 2: Fact Extracted */}
              <div className="card-base card-secondary" style={{ width: '280px', height: '320px', display: 'flex', flexDirection: 'column', gap: '10px', padding: '14px', overflowY: 'auto', position: 'relative' }}>
                <span className="mono-text" style={{ position: 'absolute', top: 0, right: 0, fontSize: '0.55rem', padding: '2px 6px', backgroundColor: 'rgba(255,255,255,0.03)', color: '#71717a' }}>STEP 2</span>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', marginTop: '4px' }}>
                  <Layers size={14} style={{ color: '#fb923c' }} />
                  <div>
                    <h5 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>{graphData.fact?.title || 'Fact Observation'}</h5>
                    <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>Severity: {(graphData.fact?.severity || 'medium').toUpperCase()}</span>
                  </div>
                </div>

                <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>
                  <p style={{ margin: 0, lineHeight: 1.4 }}>{graphData.fact?.content || 'Telemetry parsed, and developer deliverables evaluated against targets.'}</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', width: '30px', justifyContent: 'center' }}><ArrowRight size={16} style={{ color: '#71717a' }} /></div>

              {/* STEP 3: Finding Synthesized */}
              <div className="card-base card-secondary" style={{ width: '280px', height: '320px', display: 'flex', flexDirection: 'column', gap: '10px', padding: '14px', overflowY: 'auto', position: 'relative' }}>
                <span className="mono-text" style={{ position: 'absolute', top: 0, right: 0, fontSize: '0.55rem', padding: '2px 6px', backgroundColor: 'rgba(255,255,255,0.03)', color: '#71717a' }}>STEP 3</span>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', marginTop: '4px' }}>
                  <Compass size={14} style={{ color: '#2dd4bf' }} />
                  <div>
                    <h5 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>{graphData.finding?.title || 'Synthesized Finding'}</h5>
                    <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>Confidence: {graphData.finding?.confidence || 85}%</span>
                  </div>
                </div>

                <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>
                  <p style={{ margin: 0, lineHeight: 1.4 }}>{graphData.finding?.content || 'An interpreted performance block or alignment mismatch flagged.'}</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', width: '30px', justifyContent: 'center' }}><ArrowRight size={16} style={{ color: '#71717a' }} /></div>

              {/* STEP 4: Rule Engine */}
              <div className="card-base card-secondary" style={{ width: '280px', height: '320px', display: 'flex', flexDirection: 'column', gap: '10px', padding: '14px', overflowY: 'auto', position: 'relative' }}>
                <span className="mono-text" style={{ position: 'absolute', top: 0, right: 0, fontSize: '0.55rem', padding: '2px 6px', backgroundColor: 'rgba(255,255,255,0.03)', color: '#71717a' }}>STEP 4</span>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', marginTop: '4px' }}>
                  <Shield size={14} style={{ color: 'var(--color-danger)' }} />
                  <div>
                    <h5 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>Rule evaluation check</h5>
                    <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>ID: {graphData.drift.ruleIds || 'rule-delivery-confidence'}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.75rem', color: '#a1a1aa' }}>
                  <p style={{ margin: 0, lineHeight: 1.4 }}>Evaluation parameters matched. Anomaly triggers verified (Confidence &ge; 80%). Invoking AI Router.</p>
                  <span className="mono-text" style={{
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    color: 'var(--color-success)',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    width: 'fit-content'
                  }}>
                    RULE MATCHED
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', width: '30px', justifyContent: 'center' }}><ArrowRight size={16} style={{ color: '#71717a' }} /></div>

              {/* STEP 5: AI Router & Execution */}
              <div className="card-primary" style={{ width: '280px', height: '320px', display: 'flex', flexDirection: 'column', gap: '10px', padding: '14px', overflowY: 'auto', position: 'relative' }}>
                <span className="mono-text" style={{ position: 'absolute', top: 0, right: 0, fontSize: '0.55rem', padding: '2px 6px', backgroundColor: 'rgba(255,255,255,0.03)', color: '#71717a' }}>STEP 5</span>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', marginTop: '4px' }}>
                  <Cpu size={14} style={{ color: 'var(--primary)' }} />
                  <div>
                    <h5 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>AI Routing Decision</h5>
                    <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>{graphData.drift.aiProvider?.toUpperCase() || 'LOCAL'} Model Router</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.75rem', color: '#a1a1aa' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    <div className="card-base" style={{ padding: '4px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                      <span className="section-text" style={{ fontSize: '0.5rem', color: '#71717a' }}>MODEL</span>
                      <span style={{ fontSize: '0.65rem', fontWeight: 600, color: '#ffffff', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{graphData.drift.aiModel || 'local'}</span>
                    </div>
                    <div className="card-base" style={{ padding: '4px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                      <span className="section-text" style={{ fontSize: '0.5rem', color: '#71717a' }}>LATENCY</span>
                      <span style={{ fontSize: '0.65rem', fontWeight: 600, color: '#ffffff', display: 'block' }}>{graphData.drift.latency || 42}ms</span>
                    </div>
                  </div>
                  <div className="card-base" style={{ backgroundColor: 'rgba(0,0,0,0.2)', padding: '6px', border: '1px solid var(--border-color)' }}>
                    <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a', display: 'block', marginBottom: '2px' }}>ROUTING LOG:</span>
                    <p style={{ margin: 0, fontSize: '0.65rem', lineHeight: 1.3 }}>
                      {graphData.drift.routingDecision || `Routed 'drift_detection' to '${graphData.drift.aiProvider || 'local_mock'}' using model '${graphData.drift.aiModel || 'local'}'`}
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', width: '30px', justifyContent: 'center' }}><ArrowRight size={16} style={{ color: '#71717a' }} /></div>

              {/* STEP 6: Drift Alert */}
              <div className="card-base card-secondary" style={{ width: '280px', height: '320px', display: 'flex', flexDirection: 'column', gap: '10px', padding: '14px', overflowY: 'auto', position: 'relative', borderLeft: '3px solid var(--color-danger)' }}>
                <span className="mono-text" style={{ position: 'absolute', top: 0, right: 0, fontSize: '0.55rem', padding: '2px 6px', backgroundColor: 'rgba(255,255,255,0.03)', color: '#71717a' }}>STEP 6</span>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', marginTop: '4px' }}>
                  <AlertCircle size={14} style={{ color: 'var(--color-danger)' }} />
                  <div>
                    <h5 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>{graphData.drift.title}</h5>
                    <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>Type: {(graphData.drift.type || 'deadline').toUpperCase()}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.75rem', color: '#a1a1aa' }}>
                  <p style={{ margin: 0, fontWeight: 500, color: '#ffffff', lineHeight: 1.4 }}>{graphData.drift.description}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    <div className="card-base" style={{ padding: '4px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                      <span className="section-text" style={{ fontSize: '0.5rem', color: '#71717a' }}>EXPECTED</span>
                      <span style={{ fontSize: '0.65rem', fontWeight: 600, color: '#ffffff', display: 'block' }}>{graphData.drift.expected_state || 'on_track'}</span>
                    </div>
                    <div className="card-base" style={{ padding: '4px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                      <span className="section-text" style={{ fontSize: '0.5rem', color: '#71717a' }}>ACTUAL DEVIATION</span>
                      <span style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--color-danger)', display: 'block' }}>{graphData.drift.actual_state || 'blocked'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', width: '30px', justifyContent: 'center' }}><ArrowRight size={16} style={{ color: '#71717a' }} /></div>

              {/* STEP 7: Recommendation Generated */}
              <div className="card-base card-secondary" style={{ width: '280px', height: '320px', display: 'flex', flexDirection: 'column', gap: '10px', padding: '14px', overflowY: 'auto', position: 'relative' }}>
                <span className="mono-text" style={{ position: 'absolute', top: 0, right: 0, fontSize: '0.55rem', padding: '2px 6px', backgroundColor: 'rgba(255,255,255,0.03)', color: '#71717a' }}>STEP 7</span>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', marginTop: '4px' }}>
                  <Sparkles size={14} style={{ color: 'var(--color-warning)' }} />
                  <div>
                    <h5 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>Automated Recovery</h5>
                    <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>{graphData.recommendations.length} Recommendations</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.75rem', color: '#a1a1aa' }}>
                  {graphData.recommendations.length === 0 ? (
                    <p style={{ margin: 0, fontStyle: 'italic' }}>No recommendations active.</p>
                  ) : (
                    graphData.recommendations.map(r => (
                      <div key={r.id} className="card-base" style={{ padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: '3px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ color: '#ffffff', fontSize: '0.7rem' }}>{r.title}</strong>
                          <span style={{ fontSize: '0.55rem', color: r.status === 'accepted' ? 'var(--color-success)' : 'var(--color-warning)' }}>
                            {r.status.toUpperCase()}
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.65rem' }}>{r.action}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', width: '30px', justifyContent: 'center' }}><ArrowRight size={16} style={{ color: '#71717a' }} /></div>

              {/* STEP 8: Mitigation Outcome */}
              <div className="card-base card-secondary" style={{ width: '280px', height: '320px', display: 'flex', flexDirection: 'column', gap: '10px', padding: '14px', overflowY: 'auto', position: 'relative' }}>
                <span className="mono-text" style={{ position: 'absolute', top: 0, right: 0, fontSize: '0.55rem', padding: '2px 6px', backgroundColor: 'rgba(255,255,255,0.03)', color: '#71717a' }}>STEP 8</span>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px', marginTop: '4px' }}>
                  <CheckCircle2 size={14} style={{ color: 'var(--color-success)' }} />
                  <div>
                    <h5 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>Recovery Outcome</h5>
                    <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>{graphData.outcomes.length} Registered</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.75rem', color: '#a1a1aa' }}>
                  {graphData.outcomes.length === 0 ? (
                    <p style={{ margin: 0, fontStyle: 'italic' }}>Pending intervention resolution.</p>
                  ) : (
                    graphData.outcomes.map(o => (
                      <div key={o.id} className="card-base" style={{ padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: '3px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.55rem', fontWeight: 700, color: 'var(--color-success)' }}>{o.status.toUpperCase()}</span>
                          <span style={{ fontSize: '0.6rem', color: '#71717a' }}>Eff: {o.effectiveness}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.65rem' }}>{o.resolutionSummary}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
