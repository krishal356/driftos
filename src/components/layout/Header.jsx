import React from 'react';
import { useProject } from '../../context/ProjectContext';
import { 
  ShieldAlert, 
  Hourglass, 
  Plus, 
  FileCheck
} from 'lucide-react';

export default function Header({ onOpenWizard, onOpenAddTask, onOpenAddDecision, onOpenAddPromise }) {
  const { currentProject, healthScore, confidence, drifts } = useProject();

  if (!currentProject) {
    return (
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: '56px',
        padding: '0 var(--space-3)',
        backgroundColor: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-color)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h2 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#ffffff' }}>DriftOS Command Center</h2>
          <div style={{ width: '1px', height: '14px', backgroundColor: 'var(--border-color)' }}></div>
          <p style={{ fontSize: '0.8rem', color: '#71717a' }}>Create or select a project to initialize execution telemetry.</p>
        </div>
        <div>
          <button className="btn btn-primary" onClick={onOpenWizard}>
            <Plus size={14} /> Initialize Project
          </button>
        </div>
      </header>
    );
  }

  const getRemainingTimeStr = () => {
    const now = new Date();
    const deadline = new Date(currentProject.deadline);
    const diffMs = deadline - now;
    
    if (diffMs <= 0) return 'Deadline Missed';
    
    const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
    if (diffHours < 24) {
      return `${diffHours}h left`;
    }
    const diffDays = Math.ceil(diffHours / 24);
    return `${diffDays}d left`;
  };

  const remainingTimeStr = getRemainingTimeStr();

  const getHealthColor = (score) => {
    if (score >= 80) return 'var(--color-success)';
    if (score >= 50) return 'var(--color-warning)';
    return 'var(--color-danger)';
  };

  const getConfidenceColor = (score) => {
    if (score >= 75) return 'var(--color-success)';
    if (score >= 45) return 'var(--color-warning)';
    return 'var(--color-danger)';
  };

  return (
    <header style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      height: '56px',
      padding: '0 var(--space-3)',
      backgroundColor: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border-color)',
      flexShrink: 0,
    }}>
      {/* Title & Mode */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <h2 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#ffffff', whiteSpace: 'nowrap' }}>
            {currentProject.name}
          </h2>
          <span style={{
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '0.65rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            backgroundColor: 'rgba(92, 95, 255, 0.08)',
            color: 'var(--primary)',
            border: '1px solid rgba(92, 95, 255, 0.15)',
            whiteSpace: 'nowrap'
          }}>
            {currentProject.mode}
          </span>
        </div>
        <div style={{ width: '1px', height: '14px', backgroundColor: 'var(--border-color)', flexShrink: 0 }}></div>
        <p style={{ fontSize: '0.8rem', color: '#71717a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>
          {currentProject.goal}
        </p>
      </div>

      {/* Metrics & Quick Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
        {/* Health */}
        <div style={{
          padding: '4px 10px',
          borderRadius: '6px',
          backgroundColor: 'rgba(255, 255, 255, 0.01)',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          height: '32px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ShieldAlert size={12} style={{ color: getHealthColor(healthScore) }} />
            <span style={{ fontSize: '0.65rem', fontWeight: 600, color: '#71717a', letterSpacing: '0.05em' }}>HEALTH</span>
          </div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: getHealthColor(healthScore) }}>
            {healthScore}%
          </span>
        </div>

        {/* Confidence */}
        <div style={{
          padding: '4px 10px',
          borderRadius: '6px',
          backgroundColor: 'rgba(255, 255, 255, 0.01)',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          height: '32px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FileCheck size={12} style={{ color: getConfidenceColor(confidence) }} />
            <span style={{ fontSize: '0.65rem', fontWeight: 600, color: '#71717a', letterSpacing: '0.05em' }}>CONFIDENCE</span>
          </div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: getConfidenceColor(confidence) }}>
            {confidence}%
          </span>
        </div>

        {/* Time Remaining */}
        <div style={{
          padding: '4px 10px',
          borderRadius: '6px',
          backgroundColor: 'rgba(255, 255, 255, 0.01)',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          height: '32px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Hourglass size={12} style={{ color: '#71717a' }} />
            <span style={{ fontSize: '0.65rem', fontWeight: 600, color: '#71717a', letterSpacing: '0.05em' }}>TIME</span>
          </div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#ffffff' }}>
            {remainingTimeStr}
          </span>
        </div>

        {/* Action Button Group */}
        <div style={{
          display: 'flex',
          gap: '6px',
          borderLeft: '1px solid var(--border-color)',
          paddingLeft: '12px',
          alignItems: 'center',
          height: '32px',
        }}>
          <button className="btn btn-secondary" onClick={onOpenAddTask} style={{ height: '32px', padding: '0 8px' }} title="Log a task">
            <Plus size={12} /> Task
          </button>
          <button className="btn btn-secondary" onClick={onOpenAddPromise} style={{ height: '32px', padding: '0 8px' }} title="Track a commitment">
            <Plus size={12} /> Promise
          </button>
          <button className="btn btn-secondary" onClick={onOpenAddDecision} style={{ height: '32px', padding: '0 8px' }} title="Record a decision">
            <Plus size={12} /> Decision
          </button>
        </div>
      </div>
    </header>
  );
}
