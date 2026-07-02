import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { Play, Pause, RotateCcw, Zap, ChevronDown, ChevronUp } from 'lucide-react';

export default function DemoController() {
  const { 
    startDemoData, 
    resetDemoData, 
    demoState, 
    setDemoState, 
    activePodId, 
    tasksLiveStatus,
    lemmaConnectionStatus,
    lemmaLatency,
    syncRate,
    demoMode
  } = useProject();

  const [isCollapsed, setIsCollapsed] = useState(true);

  if (!demoMode) return null;

  if (isCollapsed) {
    return (
      <button 
        onClick={() => setIsCollapsed(false)}
        className="demo-dock-collapsed glass-panel fade-in"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 12px',
          borderRadius: '20px',
          border: '1px solid var(--border-color)',
          backgroundColor: 'rgba(92, 95, 255, 0.1)',
          color: 'var(--primary)',
          cursor: 'pointer',
          fontWeight: 600,
          fontSize: '0.75rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          transition: 'all 0.2s ease',
        }}
      >
        <Zap size={12} fill="var(--primary)" />
        <span>Demo Controls</span>
        <ChevronUp size={12} />
      </button>
    );
  }

  return (
    <div className="demo-dock glass-panel fade-in" style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000 }}>
      <div className="demo-dock-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Zap size={14} style={{ color: 'var(--primary)' }} />
          <span className="demo-dock-title">DEMO CONTROLLER</span>
        </div>
        <button 
          onClick={() => setIsCollapsed(true)}
          style={{
            background: 'none',
            border: 'none',
            color: '#71717a',
            cursor: 'pointer',
            padding: 0,
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <ChevronDown size={14} />
        </button>
      </div>

      <div className="demo-dock-controls">
        {/* Start / Seed Demo */}
        <button 
          onClick={startDemoData} 
          className="btn"
          style={{
            flex: 1,
            height: '30px',
            fontSize: '0.7rem',
            backgroundColor: demoState === 'playing' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.03)',
            borderColor: demoState === 'playing' ? 'var(--color-success)' : 'var(--border-color)',
            color: demoState === 'playing' ? 'var(--color-success)' : 'var(--text-primary)'
          }}
          title="Seed healthy initial state and start presentation"
        >
          <Play size={10} fill={demoState === 'playing' ? 'var(--color-success)' : 'none'} />
          <span>Start</span>
        </button>

        {/* Play/Pause Toggle */}
        <button 
          onClick={() => setDemoState(s => s === 'playing' ? 'paused' : 'playing')} 
          className="btn btn-secondary"
          style={{ flex: 1, height: '30px', fontSize: '0.7rem' }}
          disabled={demoState === 'idle'}
          title="Toggle play/pause state"
        >
          {demoState === 'playing' ? <Pause size={10} /> : <Play size={10} />}
          <span>{demoState === 'playing' ? 'Pause' : 'Play'}</span>
        </button>

        {/* Reset Demo */}
        <button 
          onClick={resetDemoData} 
          className="btn btn-danger"
          style={{ flex: 1, height: '30px', fontSize: '0.7rem' }}
          title="Wipe database and restore default projects"
        >
          <RotateCcw size={10} />
          <span>Reset</span>
        </button>
      </div>

      <div className="demo-dock-footer">
        <span>LEMMA POD:</span>
        <span style={{ 
          color: lemmaConnectionStatus === 'Connected' ? 'var(--color-success)' : 'var(--color-warning)',
          textTransform: 'uppercase',
          fontWeight: 600
        }}>
          {lemmaConnectionStatus === 'Connected' ? `Connected (${lemmaLatency}ms)` : lemmaConnectionStatus}
        </span>
      </div>
    </div>
  );
}
