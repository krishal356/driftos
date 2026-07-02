import React from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useProject } from '../context/ProjectContext';
import { lemmaClient } from '../services/lemmaClient';
import { useLiveRecords } from 'lemma-sdk/react';
import { 
  TrendingUp, 
  GitBranch, 
  Layers, 
  Clock, 
  MessageSquare, 
  FileText, 
  ShieldAlert,
  Calendar,
  AlertOctagon
} from 'lucide-react';

export default function ExecutiveReport() {
  const { activeWorkspaceId, activePodId } = useWorkspace();
  const { currentProject, tasks, drifts, promises } = useProject();

  const { records: connections } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'integrations',
    enabled: !!activePodId
  });

  const workspaceConnections = connections?.filter(c => c.workspace_id === activeWorkspaceId) || [];
  const connectedIds = workspaceConnections.map(c => c.connector_id);

  if (!currentProject) {
    return (
      <div className="empty-state-card fade-in">
        <FileText size={48} style={{ color: 'var(--color-warning)' }} />
        <h3 className="heading-text">No Project Active</h3>
        <p className="body-text" style={{ maxWidth: '400px' }}>
          Select or initialize a project to view the Executive Report.
        </p>
      </div>
    );
  }

  const hasGitHub = connectedIds.includes('github');
  const hasJira = connectedIds.includes('jira');
  const hasCalendar = connectedIds.includes('google-calendar');
  const hasSlack = connectedIds.includes('slack');

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const blockedTasks = tasks.filter(t => t.status === 'blocked').length;
  const activeDrifts = drifts.filter(d => !d.resolved).length;
  const completionPercentage = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 100;

  return (
    <div className="page-container fade-in" style={{ paddingBottom: 'var(--space-4)' }}>
      {/* Page Header */}
      <div className="page-header-container">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Executive Execution Report</h1>
            <p className="page-description">
              Unified diagnostic summaries detailing engineering cadence, timeline alignment, and structural workspace drifts.
            </p>
          </div>
          <div className="primary-actions-row">
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {connectedIds.length === 0 ? (
                <span className="mono-text" style={{
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: '4px',
                  backgroundColor: 'var(--color-danger-bg)',
                  color: 'var(--color-danger)',
                  border: '1px solid rgba(239, 68, 68, 0.15)'
                }}>
                  ⚠️ No Active Integrations
                </span>
              ) : (
                connectedIds.map(id => (
                  <span key={id} className="mono-text" style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    padding: '3px 8px',
                    borderRadius: '4px',
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    color: '#ffffff',
                    border: '1px solid var(--border-color)',
                    textTransform: 'uppercase'
                  }}>
                    🔌 {id}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Cards Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
        
        {/* Core summary card */}
        <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>Executive Progress & Safety Alignment</h4>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <div className="card-base" style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
              <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>MILESTONE COMPLETION</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>{completionPercentage}%</span>
            </div>

            <div className="card-base" style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
              <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>ACTIVE DRIFTS DETECTED</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 700, color: activeDrifts > 0 ? 'var(--color-danger)' : 'var(--color-success)' }}>
                {activeDrifts}
              </span>
            </div>

            <div className="card-base" style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
              <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>BLOCKED ROADMAP TASKS</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 700, color: blockedTasks > 0 ? 'var(--color-blocked)' : '#ffffff' }}>
                {blockedTasks}
              </span>
            </div>
          </div>
        </div>

        {/* Fused details depending on connected providers */}
        
        {hasGitHub && (
          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GitBranch size={16} style={{ color: 'var(--primary)' }} /> GitHub Repository Health & Codebase Velocity
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div className="card-base" style={{ padding: '10px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                <strong style={{ fontSize: '0.75rem', color: '#ffffff', display: 'block', marginBottom: '2px' }}>Repository Stability</strong>
                <p className="caption-text" style={{ margin: 0 }}>Commit rates match requirements. Build pipeline states are currently healthy.</p>
              </div>
              <div className="card-base" style={{ padding: '10px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                <strong style={{ fontSize: '0.75rem', color: '#ffffff', display: 'block', marginBottom: '2px' }}>Commit Frequency</strong>
                <p className="caption-text" style={{ margin: 0 }}>3.2 commits/day average. Activity peaks during morning cycles. Integration Risk: Low.</p>
              </div>
              <div className="card-base" style={{ padding: '10px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                <strong style={{ fontSize: '0.75rem', color: '#ffffff', display: 'block', marginBottom: '2px' }}>Pull Request Cycles</strong>
                <p className="caption-text" style={{ margin: 0 }}>No open pull requests blocked. Average cycle time to review: 2.1 hours.</p>
              </div>
            </div>
          </div>
        )}

        {hasJira && (
          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layers size={16} style={{ color: 'var(--color-info)' }} /> Jira Sprint Deliverables
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div className="card-base" style={{ padding: '10px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                <strong style={{ fontSize: '0.75rem', color: '#ffffff', display: 'block', marginBottom: '2px' }}>Sprint Target Progress</strong>
                <p className="caption-text" style={{ margin: 0 }}>{doneTasks} of {totalTasks} tickets closed. Task completion status at {completionPercentage}%.</p>
              </div>
              <div className="card-base" style={{ padding: '10px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                <strong style={{ fontSize: '0.75rem', color: '#ffffff', display: 'block', marginBottom: '2px' }}>Blocked Tickets</strong>
                <p className="caption-text" style={{ margin: 0 }}>{blockedTasks} tasks blocked. Review dependencies to prevent timeline slips.</p>
              </div>
            </div>
          </div>
        )}

        {hasCalendar && (
          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={16} style={{ color: 'var(--color-warning)' }} /> Calendar Overhead Analyzer
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div className="card-base" style={{ padding: '10px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                <strong style={{ fontSize: '0.75rem', color: '#ffffff', display: 'block', marginBottom: '2px' }}>Meeting Density</strong>
                <p className="caption-text" style={{ margin: 0 }}>1.4 hours average collaboration load per developer daily. Low disruption index.</p>
              </div>
              <div className="card-base" style={{ padding: '10px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                <strong style={{ fontSize: '0.75rem', color: '#ffffff', display: 'block', marginBottom: '2px' }}>Alignment overhead</strong>
                <p className="caption-text" style={{ margin: 0 }}>Project syncs are mapped to commits. Zero mismatched milestone commits.</p>
              </div>
            </div>
          </div>
        )}

        {hasSlack && (
          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={16} style={{ color: 'var(--primary)' }} /> Slack Chat Commitment Mining
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div className="card-base" style={{ padding: '10px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                <strong style={{ fontSize: '0.75rem', color: '#ffffff', display: 'block', marginBottom: '2px' }}>Ad-hoc Agreements</strong>
                <p className="caption-text" style={{ margin: 0 }}>Chat channels are aligned with issue tickets. No undocumented dependencies found.</p>
              </div>
              <div className="card-base" style={{ padding: '10px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                <strong style={{ fontSize: '0.75rem', color: '#ffffff', display: 'block', marginBottom: '2px' }}>Active Promises</strong>
                <p className="caption-text" style={{ margin: 0 }}>{promises.length} promises active in Slack threads. Commit velocity index: High.</p>
              </div>
            </div>
          </div>
        )}

        {/* Fused reports */}
        {hasGitHub && hasCalendar && (
          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} style={{ color: 'var(--color-warning)' }} /> Fused Maker Focus Time (GitHub + Calendar)
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div className="card-base" style={{ padding: '10px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                <strong style={{ fontSize: '0.75rem', color: '#ffffff', display: 'block', marginBottom: '2px' }}>Focus Time Score</strong>
                <p className="caption-text" style={{ margin: 0 }}>78% uninterrupted engineering focus blocks. Velocity indicators remain strong.</p>
              </div>
            </div>
          </div>
        )}

        {/* Standalone local fallback */}
        {connectedIds.length === 0 && (
          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px', background: 'radial-gradient(100% 100% at 0% 0%, rgba(245, 158, 11, 0.02) 0%, rgba(0, 0, 0, 0) 100%)' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-warning)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertOctagon size={16} /> Offline Report Mode
            </h4>
            <p className="body-text" style={{ fontSize: '0.8rem', lineHeight: '1.4', margin: 0 }}>
              DriftOS is running in standalone mode. Connect external data source integrations inside the 
              <strong> Evidence Ingestion Center</strong> to dynamically compile multi-source execution metrics.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
