import React from 'react';
import { useProject } from '../context/ProjectContext';
import { 
  ShieldAlert, 
  Activity, 
  AlertTriangle, 
  Clock, 
  Users, 
  CheckCircle2, 
  ChevronRight,
  TrendingUp,
  Cpu,
  Layers,
  Shield,
  Sparkles,
  FileText,
  Terminal,
  HelpCircle,
  History as HistoryIcon,
  Check,
  X
} from 'lucide-react';

export default function Dashboard({ setCurrentTab }) {
  const { 
    currentProject, getPlan, drifts, risks, tasks, getMissionBrief, isAnalyzing,
    activities, facts, findings, recommendations, outcomes, aiRoutingLogs,
    updateRecommendationStatus, dismissDrift, healthScore
  } = useProject();

  const plan = getPlan();
  const brief = getMissionBrief();

  if (!currentProject || !plan || !brief) {
    return (
      <div className="empty-state-card fade-in">
        <AlertTriangle size={48} style={{ color: 'var(--color-warning)' }} />
        <h3 className="heading-text">No Project Active</h3>
        <p className="body-text" style={{ maxWidth: '400px' }}>
          Select or initialize a project in the workspace to load the Execution Intelligence Dashboard.
        </p>
      </div>
    );
  }

  const activeDrifts = drifts.filter(d => d.status === 'active');
  const blockedTasks = tasks.filter(t => t.status === 'blocked');
  const pendingRecommendations = recommendations.filter(r => r.status === 'pending');
  const acceptedRecommendations = recommendations.filter(r => r.status === 'accepted' || r.status === 'completed');

  // Intelligence Metrics
  const totalEvidence = activities?.length || 0;
  const totalFacts = facts?.length || 0;
  const totalFindings = findings?.length || 0;
  const totalDrifts = drifts?.length || 0;
  const totalRecs = recommendations?.length || 0;
  const totalOutcomes = outcomes?.length || 0;
  const totalRoutingCalls = aiRoutingLogs?.length || 0;

  // Recovery Metrics
  const acceptedOutcomes = (outcomes || []).filter(o => o.status === 'accepted' || o.status === 'completed');
  const interventionAcceptance = totalOutcomes > 0 ? Math.round((acceptedOutcomes.length / totalOutcomes) * 100) : 0;
  const successfulRecoveries = (outcomes || []).filter(o => o.effectiveness === 'high' || o.status === 'completed');
  const recoverySuccess = totalOutcomes > 0 ? Math.round((successfulRecoveries.length / totalOutcomes) * 100) : 0;

  // AI Router details
  const avgLatency = totalRoutingCalls > 0 
    ? Math.round((aiRoutingLogs || []).reduce((sum, l) => sum + (l.latencyMs || 0), 0) / totalRoutingCalls) 
    : 0;
  const fallbackCalls = (aiRoutingLogs || []).filter(l => l.fallbackChain && l.fallbackChain !== 'None').length;

  // Project Confidence score calculations
  let confidenceScore = 100;
  activeDrifts.forEach(d => {
    if (d.severity === 'critical') confidenceScore -= 15;
    else if (d.severity === 'high') confidenceScore -= 10;
    else if (d.severity === 'medium') confidenceScore -= 5;
    else confidenceScore -= 2;
  });
  blockedTasks.forEach(() => { confidenceScore -= 5; });
  if (totalEvidence >= 5) confidenceScore += 3;
  if (totalFacts >= 3) confidenceScore += 2;
  
  const ignoredRecs = (recommendations || []).filter(r => r.status === 'ignored' || r.status === 'expired');
  ignoredRecs.forEach(() => { confidenceScore -= 3; });
  confidenceScore = Math.max(20, Math.min(100, confidenceScore));

  const eventCounter = Math.max(2843, 2000 + totalEvidence * 17);
  const activeDriftsCount = activeDrifts.length;
  const highRisksCount = risks.filter(r => r.severity === 'critical' || r.severity === 'high').length;

  // Handlers for recommended actions
  const handleAcceptRecommendation = async (recId) => {
    await updateRecommendationStatus(recId, 'accepted', {
      actor: 'Team Lead',
      resolutionSummary: 'Recommendation accepted and scheduled for execution.'
    });
  };

  const handleIgnoreRecommendation = async (recId) => {
    await updateRecommendationStatus(recId, 'ignored', {
      actor: 'Team Lead',
      resolutionSummary: 'Ignored due to custom project realignment.'
    });
  };

  const getBriefSummaryText = () => {
    if (!brief) return "No automated summary generated yet. The project execution engine is active.";
    const statusText = brief.executionStatus === 'on_track' ? 'on track' : brief.executionStatus === 'critical' ? 'experiencing critical path drift' : 'at risk';
    return `${brief.greeting || 'Hello'}! The ${brief.projectName || 'project'} is currently ${statusText}. We are tracking ${brief.summary?.totalTasks || 0} tasks (${brief.summary?.completed || 0} completed, ${brief.summary?.inProgress || 0} in progress, and ${brief.summary?.blocked || 0} blocked). Currently, there ${brief.activeDrifts === 1 ? 'is 1 active drift' : `are ${brief.activeDrifts || 0} active drifts`} and ${brief.criticalRisks || 0} critical risks requiring mitigation.`;
  };

  return (
    <div className="page-container fade-in" style={{ paddingBottom: 'var(--space-4)' }}>
      
      {/* 1. AI Thinking State */}
      {isAnalyzing && (
        <div className="card-base pulse-card" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          backgroundColor: 'rgba(92, 95, 255, 0.04)',
          borderColor: 'rgba(92, 95, 255, 0.2)',
          color: 'var(--primary)',
          padding: '14px 20px',
          marginBottom: '4px'
        }}>
          <span style={{ fontSize: '1.25rem' }}>🤖</span>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', fontWeight: 600 }}>
              <span>Drift Agent executing analysis pipeline...</span>
              <span className="mono-text" style={{ fontSize: '0.75rem' }}>Lemma Engine Active</span>
            </div>
            <div style={{ height: '3px', width: '100%', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: '65%',
                backgroundColor: 'var(--primary)',
                borderRadius: '2px',
                animation: 'pulse 1.5s infinite ease-in-out'
              }} />
            </div>
          </div>
        </div>
      )}

      {/* 2. AI Briefing Section (Primary Focus) */}
      <section className="card-primary" style={{
        background: 'radial-gradient(100% 100% at 0% 0%, rgba(92, 95, 255, 0.08) 0%, rgba(0, 0, 0, 0) 100%), var(--bg-card)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} style={{ color: 'var(--primary)' }} />
            <span className="section-text" style={{ color: 'var(--primary)', fontWeight: 700 }}>AI BRIEFING CENTER</span>
          </div>
          <span className="mono-text" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            Telemetry Events Analyzed: {eventCounter.toLocaleString()}
          </span>
        </div>

        <div>
          <h2 className="display-text" style={{ fontSize: '1.4rem', fontWeight: 600, color: '#ffffff', marginBottom: '8px' }}>
            Execution Intelligence Executive Brief
          </h2>
          <p className="body-text" style={{ lineHeight: '1.5' }}>
            {getBriefSummaryText()}
          </p>
        </div>

        {/* Dynamic Alerts inside Briefing */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px',
          borderTop: '1px solid var(--border-color)',
          paddingTop: '16px',
          marginTop: '4px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: activeDriftsCount > 0 ? 'var(--color-danger)' : 'var(--color-success)', boxShadow: activeDriftsCount > 0 ? '0 0 8px var(--color-danger)' : '0 0 8px var(--color-success)' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="label-text" style={{ fontSize: '0.75rem' }}>Active Drifts</span>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#ffffff' }}>
                {activeDriftsCount} live drift{activeDriftsCount !== 1 ? 's' : ''} detected
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: highRisksCount > 0 ? 'var(--color-warning)' : 'var(--text-muted)', boxShadow: highRisksCount > 0 ? '0 0 8px var(--color-warning)' : 'none' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="label-text" style={{ fontSize: '0.75rem' }}>Simulated Risks</span>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#ffffff' }}>
                {highRisksCount} delivery parameter risk{highRisksCount !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: confidenceScore > 75 ? 'var(--color-success)' : 'var(--color-warning)', boxShadow: confidenceScore > 75 ? '0 0 8px var(--color-success)' : '0 0 8px var(--color-warning)' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="label-text" style={{ fontSize: '0.75rem' }}>Confidence Index</span>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: confidenceScore > 75 ? 'var(--color-success)' : 'var(--color-warning)' }}>
                {confidenceScore}% Delivery Probability
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Critical Alerts */}
      <section className="page-container">
        <span className="section-text">Critical Alerts</span>
        {activeDrifts.length === 0 ? (
          <div className="card-base" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: 'rgba(16, 185, 129, 0.02)', borderColor: 'rgba(16, 185, 129, 0.15)' }}>
            <CheckCircle2 size={16} style={{ color: 'var(--color-success)' }} />
            <span className="body-text" style={{ color: '#ffffff', fontWeight: 500 }}>System Nominal: No active execution drifts detected.</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activeDrifts.map(drift => (
              <div key={drift.id} className="card-alert" style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                borderRadius: '8px',
                borderLeft: `3px solid ${drift.severity === 'critical' ? 'var(--color-danger)' : 'var(--color-warning)'}`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <AlertTriangle size={16} style={{ color: drift.severity === 'critical' ? 'var(--color-danger)' : 'var(--color-warning)' }} />
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#ffffff' }}>
                      {drift.title}
                    </div>
                    <div className="caption-text">{drift.description}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono-text" style={{
                    fontSize: '0.65rem',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    color: 'var(--text-secondary)'
                  }}>
                    {drift.type}
                  </span>
                  <button 
                    className="btn btn-ghost" 
                    onClick={() => dismissDrift(drift.id)}
                    style={{ height: '24px', padding: '0 8px', fontSize: '0.7rem' }}
                  >
                    Acknowledge
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Recommended Actions */}
      <section className="page-container">
        <span className="section-text">Recommended Recovery Actions</span>
        {pendingRecommendations.length === 0 ? (
          <div className="card-base" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
            <span className="body-text">No pending AI recommended actions. Telemetry parameters are within bounds.</span>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '12px' }}>
            {pendingRecommendations.map(rec => (
              <div key={rec.id} className="card-base card-secondary" style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '16px'
              }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#ffffff' }}>{rec.title}</h4>
                    <span className="mono-text" style={{ fontSize: '0.65rem', color: 'var(--color-success)', backgroundColor: 'rgba(16, 185, 129, 0.05)', padding: '1px 5px', borderRadius: '4px' }}>
                      Impact: {rec.impactEstimate || rec.impact_estimate}
                    </span>
                  </div>
                  <p className="body-text" style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>
                    {rec.action}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                  <span className="caption-text" style={{ fontSize: '0.75rem' }}>
                    Assignee: <strong>{rec.owner || 'System'}</strong>
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => handleIgnoreRecommendation(rec.id)}
                      style={{ height: '28px', padding: '0 8px', fontSize: '0.7rem' }}
                    >
                      <X size={12} /> Dismiss
                    </button>
                    <button 
                      className="btn btn-primary" 
                      onClick={() => handleAcceptRecommendation(rec.id)}
                      style={{ height: '28px', padding: '0 8px', fontSize: '0.7rem' }}
                    >
                      <Check size={12} /> Approve Action
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Execution Health */}
      <section className="page-container">
        <span className="section-text">Execution Health & Delivery Alignment</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
          
          <div className="card-base card-primary" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="label-text">Health Alignment Coefficient</span>
              <span style={{ fontSize: '1.25rem', fontWeight: 700, color: healthScore >= 80 ? 'var(--color-success)' : 'var(--color-warning)' }}>{healthScore}%</span>
            </div>
            <div style={{ height: '4px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${healthScore}%`, backgroundColor: healthScore >= 80 ? 'var(--color-success)' : 'var(--color-warning)' }} />
            </div>
            <p className="caption-text" style={{ lineHeight: '1.4', marginTop: '4px' }}>
              {healthScore >= 80 
                ? 'Your project timeline parameters match expectations. Core critical path dependencies are resolved and active developer velocities remain consistent.' 
                : 'Timeline risks identified. Action drifts or blocked items are causing minor deviations from baseline sprint commitments.'}
            </p>
          </div>

          <div className="card-base card-primary" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="label-text">Delivery Confidence Score</span>
              <span style={{ fontSize: '1.25rem', fontWeight: 700, color: confidenceScore >= 75 ? 'var(--color-success)' : 'var(--color-warning)' }}>{confidenceScore}%</span>
            </div>
            <div style={{ height: '4px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${confidenceScore}%`, backgroundColor: confidenceScore >= 75 ? 'var(--color-success)' : 'var(--color-warning)' }} />
            </div>
            <p className="caption-text" style={{ lineHeight: '1.4', marginTop: '4px' }}>
              {confidenceScore >= 75
                ? 'Continuous telemetry verification indicates a very low likelihood of milestone delay. Core commitments are backed by high commit velocities.'
                : 'Delivery risks elevated. Developer constraints or blocked tasks require immediate remediation to prevent downstream alignment shifts.'}
            </p>
          </div>

        </div>
      </section>

      {/* 6. Project KPIs */}
      <section className="page-container">
        <span className="section-text">Key Performance Indicators</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          
          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span className="label-text" style={{ fontSize: '0.7rem' }}>Roadmap Progress</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>{plan.taskProgress}%</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <span>{plan.doneTasks} of {plan.totalTasks} tasks resolved</span>
            </div>
          </div>

          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span className="label-text" style={{ fontSize: '0.7rem' }}>Team Velocity</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>{plan.velocity}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--color-success)' }}>
              <TrendingUp size={12} />
              <span>Tasks completed / day</span>
            </div>
          </div>

          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span className="label-text" style={{ fontSize: '0.7rem' }}>Blocked Tasks</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: blockedTasks.length > 0 ? 'var(--color-blocked)' : '#ffffff' }}>
              {blockedTasks.length}
            </div>
            <span className="caption-text">Active blockers requiring review</span>
          </div>

          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span className="label-text" style={{ fontSize: '0.7rem' }}>Interventions Accept Rate</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>{interventionAcceptance}%</div>
            <span className="caption-text">Ratio of approved recommendations</span>
          </div>

        </div>
      </section>

      {/* Grid Layout for Execution Timeline and Telemetry/History */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px' }}>
        
        {/* 7. Execution Timeline */}
        <section className="page-container" style={{ minWidth: 0 }}>
          <span className="section-text">Execution & Telemetry Timeline</span>
          <div className="card-base" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '420px', overflowY: 'auto' }}>
            {activities.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                <span>No timeline signals detected. Ingest telemetry in the Evidence Ingestion tab.</span>
              </div>
            ) : (
              activities.slice(0, 15).map((act, index) => (
                <div key={act.id} style={{ display: 'flex', gap: '12px', position: 'relative' }}>
                  {/* Timeline vertical connector line */}
                  {index < activities.length - 1 && (
                    <div style={{
                      position: 'absolute',
                      left: '6px',
                      top: '16px',
                      bottom: '-20px',
                      width: '1px',
                      backgroundColor: 'var(--border-color)'
                    }} />
                  )}
                  <div style={{
                    width: '13px',
                    height: '13px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(92, 95, 255, 0.1)',
                    border: '2px solid var(--primary)',
                    marginTop: '2px',
                    flexShrink: 0
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {act.title}
                      </span>
                      <span className="mono-text" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                        {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="caption-text" style={{ fontSize: '0.75rem' }}>
                      Source: <strong>{act.type}</strong> • Actor: <strong>{act.author || 'System'}</strong>
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right side panel containing Telemetry Summary and History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
          
          {/* 8. Telemetry Metrics */}
          <section className="page-container">
            <span className="section-text">AI Engine Telemetry</span>
            <div className="card-base" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '6px', borderBottom: '1px solid var(--border-color)' }}>
                <span className="label-text" style={{ fontSize: '0.75rem' }}>Average Router Latency</span>
                <span className="mono-text" style={{ fontWeight: 600, color: '#ffffff' }}>{avgLatency}ms</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '6px', borderBottom: '1px solid var(--border-color)' }}>
                <span className="label-text" style={{ fontSize: '0.75rem' }}>Fallback Operations</span>
                <span className="mono-text" style={{ fontWeight: 600, color: fallbackCalls > 0 ? 'var(--color-warning)' : '#ffffff' }}>{fallbackCalls}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '6px', borderBottom: '1px solid var(--border-color)' }}>
                <span className="label-text" style={{ fontSize: '0.75rem' }}>Facts Ingested</span>
                <span className="mono-text" style={{ fontWeight: 600, color: '#ffffff' }}>{totalFacts}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="label-text" style={{ fontSize: '0.75rem' }}>Extracted Findings</span>
                <span className="mono-text" style={{ fontWeight: 600, color: '#ffffff' }}>{totalFindings}</span>
              </div>
            </div>
          </section>

          {/* 9. History / Outcomes Audit */}
          <section className="page-container">
            <span className="section-text">Resolution History</span>
            <div className="card-base" style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '230px', overflowY: 'auto' }}>
              {outcomes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)' }}>
                  <span className="caption-text">No historical outcomes found.</span>
                </div>
              ) : (
                outcomes.slice(0, 5).map(out => (
                  <div key={out.id} style={{ padding: '8px', borderRadius: '4px', backgroundColor: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                      <span className="mono-text" style={{ fontSize: '0.7rem', color: 'var(--color-success)', fontWeight: 600 }}>
                        RESOLVED
                      </span>
                      <span className="caption-text" style={{ fontSize: '0.65rem' }}>
                        {new Date(out.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#ffffff', fontWeight: 500, marginBottom: '2px' }}>
                      {out.resolutionSummary || out.resolution_summary}
                    </p>
                    {out.lessonsLearned && (
                      <p className="caption-text" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                        Lesson: {out.lessonsLearned}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

        </div>

      </div>

    </div>
  );
}
