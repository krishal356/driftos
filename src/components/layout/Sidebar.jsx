import React from 'react';
import { useProject } from '../../context/ProjectContext';
import { 
  LayoutDashboard, 
  KanbanSquare, 
  Radio, 
  Flame, 
  CheckSquare, 
  Bookmark, 
  Skull, 
  Activity, 
  Plus,
  Trash2,
  Cable,
  FileSpreadsheet,
  Lightbulb,
  Cpu
} from 'lucide-react';
import { PROJECT_MODES } from '../../data/mockData';

import WorkspaceSelector from '../common/WorkspaceSelector';
import CreateWorkspaceModal from '../common/CreateWorkspaceModal';

export default function Sidebar({ currentTab, setCurrentTab, onOpenWizard }) {
  const { projects, currentProjectId, selectProject, deleteProject, demoMode, setDemoMode } = useProject();
  const [showCreateWorkspace, setShowCreateWorkspace] = React.useState(false);

  const handleProjectDelete = (e, id) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this project? All tasks, drifts and promises will be permanently removed.')) {
      deleteProject(id);
    }
  };

  const renderNavItem = (id, label, icon) => {
    const Icon = icon;
    const isActive = currentTab === id;
    return (
      <button
        key={id}
        onClick={() => setCurrentTab(id)}
        className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
        disabled={!currentProjectId}
      >
        <Icon size={16} style={{ color: isActive ? 'var(--primary)' : 'inherit' }} />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">Δ</div>
          <span>DriftOS</span>
        </div>
      </div>

      <div className="sidebar-content">
        {/* Workspace Switcher */}
        <div className="sidebar-group" style={{ paddingBottom: 'var(--space-2)', borderBottom: '1px solid var(--border-color)' }}>
          <span className="sidebar-group-label">Workspace</span>
          <WorkspaceSelector onOpenCreateWorkspace={() => setShowCreateWorkspace(true)} />
        </div>

        {showCreateWorkspace && (
          <CreateWorkspaceModal onClose={() => setShowCreateWorkspace(false)} />
        )}

        {/* Active Projects List */}
        <div className="sidebar-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="sidebar-group-label">Active Projects</span>
            <button 
              className="btn btn-ghost" 
              onClick={onOpenWizard} 
              title="Create New Project"
              style={{ width: '24px', height: '24px', padding: 0 }}
            >
              <Plus size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '160px', overflowY: 'auto' }}>
            {projects.length === 0 ? (
              <div style={{ fontSize: '0.75rem', color: '#71717a', padding: '8px', border: '1px dashed var(--border-color)', borderRadius: '6px', textAlign: 'center' }}>
                No active projects
              </div>
            ) : (
              projects.map(p => {
                const modeInfo = PROJECT_MODES.find(m => m.id === p.mode) || { icon: '📂' };
                const isActive = p.id === currentProjectId;
                return (
                  <div 
                    key={p.id} 
                    onClick={() => selectProject(p.id)}
                    className={`sidebar-project-item ${isActive ? 'active' : ''}`}
                  >
                    <span style={{ fontSize: '0.85rem' }}>{modeInfo.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 500, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.name}
                      </div>
                      <div style={{ fontSize: '0.6rem', color: '#71717a', textTransform: 'uppercase', fontWeight: 600 }}>
                        {p.mode}
                      </div>
                    </div>
                    <button 
                      className="btn btn-ghost"
                      onClick={(e) => handleProjectDelete(e, p.id)}
                      style={{ width: '20px', height: '20px', padding: 0, opacity: 0.5 }}
                    >
                      <Trash2 size={10} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Grouped Navigation */}
        <div className="sidebar-group">
          <span className="sidebar-group-label">Execution</span>
          {renderNavItem('dashboard', 'Command Center', LayoutDashboard)}
          {renderNavItem('integrations', 'Evidence Ingestion', Cable)}
          {renderNavItem('kanban', 'Risk Kanban', KanbanSquare)}
          {renderNavItem('drift', 'Drift Detection', Radio)}
          {renderNavItem('recovery', 'Recovery Center', Flame)}
        </div>

        <div className="sidebar-group">
          <span className="sidebar-group-label">AI Operations</span>
          {demoMode && renderNavItem('simulator', 'Failure Simulator', Skull)}
          {renderNavItem('brainstorm', 'Brainstorm Space', Lightbulb)}
        </div>

        <div className="sidebar-group">
          <span className="sidebar-group-label">Analytics</span>
          {renderNavItem('activity', 'Evidence Graph', Activity)}
          {renderNavItem('executive_report', 'Executive Report', FileSpreadsheet)}
          {renderNavItem('promises', 'Promise Tracker', CheckSquare)}
          {renderNavItem('decisions', 'Decision Memory', Bookmark)}
        </div>
      </div>

      {/* Privacy Indicator */}
      <div style={{
        marginTop: 'auto',
        padding: '10px',
        borderRadius: '6px',
        backgroundColor: 'rgba(255, 255, 255, 0.01)',
        border: '1px solid var(--border-color)'
      }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#ffffff', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Cpu size={12} style={{ color: 'var(--color-success)' }} />
          <span>Local Engine Active</span>
        </div>
        <p style={{ fontSize: '0.65rem', color: '#71717a', lineHeight: 1.3, marginBottom: '6px' }}>
          Telemetry processing runs fully local on the Lemma Stack.
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.04)', paddingTop: '6px', marginTop: '4px' }}>
          <span style={{ fontSize: '0.65rem', color: '#71717a', fontWeight: 500 }}>Demo Mode</span>
          <button 
            onClick={() => setDemoMode(prev => {
              const next = !prev;
              localStorage.setItem('driftos_demo_mode', String(next));
              return next;
            })} 
            style={{
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '0.6rem',
              fontWeight: 600,
              backgroundColor: demoMode ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
              color: demoMode ? '#ffffff' : '#71717a',
              border: '1px solid var(--border-color)',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            {demoMode ? 'ENABLED' : 'DISABLED'}
          </button>
        </div>
      </div>
    </aside>
  );
}
