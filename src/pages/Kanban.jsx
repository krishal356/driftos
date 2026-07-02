import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { 
  AlertTriangle, 
  Clock, 
  HelpCircle, 
  User, 
  Layers, 
  Plus, 
  ArrowRight,
  ShieldAlert,
  ChevronDown
} from 'lucide-react';

const COLUMNS = [
  { id: 'backlog', name: 'Backlog', color: '#71717a' },
  { id: 'todo', name: 'Todo', color: 'var(--color-info)' },
  { id: 'in_progress', name: 'In Progress', color: 'var(--color-warning)' },
  { id: 'review', name: 'Review', color: 'var(--primary)' },
  { id: 'blocked', name: 'Blocked', color: 'var(--color-danger)' },
  { id: 'done', name: 'Done', color: 'var(--color-success)' }
];

export default function Kanban({ onOpenAddTask }) {
  const { currentProject, tasks, updateTaskStatus, drifts, tasksLiveStatus, logBoardActivity, lemmaConnectionStatus, lemmaLatency, syncRate } = useProject();
  const [selectedTask, setSelectedTask] = useState(null);
  const [boardMode, setBoardMode] = useState(() => localStorage.getItem('driftos_board_mode') || 'manual');
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [dismissedProposals, setDismissedProposals] = useState([]);

  const toggleBoardMode = (mode) => {
    setBoardMode(mode);
    localStorage.setItem('driftos_board_mode', mode);
    if (logBoardActivity) {
      logBoardActivity('BOARD_MODE_SWITCHED', `Board mode switched to ${mode === 'ai' ? 'AI Assisted' : 'Manual'} Mode.`, { mode });
    }
  };

  // Generate list of active suggestions/proposals
  const proposals = [];
  if (boardMode === 'ai') {
    tasks.forEach(task => {
      const taskDrifts = drifts.filter(d => d.taskId === task.id && d.status === 'active');
      if (
        taskDrifts.length > 0 && 
        task.status !== 'blocked' && 
        !dismissedProposals.includes(task.id) &&
        !pendingApprovals.some(p => p.taskId === task.id)
      ) {
        proposals.push({
          id: task.id,
          taskId: task.id,
          taskTitle: task.title,
          proposedStatus: 'blocked',
          reason: `Active drift "${taskDrifts[0].title}" detected. Model recommends marking task Blocked.`,
        });
      }
    });
  }

  const approveProposal = (prop) => {
    setPendingApprovals(prev => [...prev, prop]);
  };

  const discardProposal = (prop) => {
    setDismissedProposals(prev => [...prev, prop.id]);
    if (logBoardActivity) {
      logBoardActivity('AI_RECOMMENDATION_REJECTED', `Discarded AI recommendation to mark "${prop.taskTitle}" as Blocked.`, { taskId: prop.taskId });
    }
  };

  const handleSaveChanges = async () => {
    for (const p of pendingApprovals) {
      await updateTaskStatus(p.taskId, p.proposedStatus);
      if (logBoardActivity) {
        await logBoardActivity('AI_RECOMMENDATION_ACCEPTED', `Applied AI recommendation: Mark task "${p.taskTitle}" as ${p.proposedStatus.toUpperCase()}.`, { taskId: p.taskId, status: p.proposedStatus });
      }
    }
    setPendingApprovals([]);
    setDismissedProposals([]);
  };

  const handleDiscardChanges = () => {
    setPendingApprovals([]);
    setDismissedProposals([]);
  };

  if (!currentProject) {
    return (
      <div className="empty-state-card fade-in">
        <Layers size={48} style={{ color: 'var(--color-warning)' }} />
        <h3 className="heading-text">No Project Active</h3>
        <p className="body-text" style={{ maxWidth: '400px' }}>
          Select or initialize a project to view the risk-aware task board.
        </p>
      </div>
    );
  }

  const getTasksByColumn = (colId) => {
    return tasks.filter(t => t.status === colId);
  };

  const getTaskDrifts = (taskId) => {
    return drifts.filter(d => d.taskId === taskId && d.status === 'active');
  };

  const handleStatusChange = (taskId, newStatus) => {
    updateTaskStatus(taskId, newStatus);
    setSelectedTask(null);
  };

  const getPriorityColor = (priority) => {
    if (priority === 'critical') return 'var(--color-danger)';
    if (priority === 'high') return 'var(--color-warning)';
    if (priority === 'medium') return 'var(--color-info)';
    return '#71717a';
  };

  return (
    <div className="page-container fade-in" style={{ paddingBottom: 'var(--space-4)', height: '100%', display: 'flex', flexDirection: 'column' }}>
      
      {/* Title Bar */}
      <div className="page-header-container">
        <div className="page-header-row">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 className="page-title">Risk-Aware Kanban Board</h1>
              <span className="mono-text" style={{
                fontSize: '0.65rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '4px',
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
                gap: '4px'
              }}>
                <span className="pulse-dot" style={{ 
                  width: '4px', 
                  height: '4px', 
                  borderRadius: '50%', 
                  backgroundColor: 
                    lemmaConnectionStatus === 'Connected' ? 'var(--color-success)' :
                    lemmaConnectionStatus === 'Offline' ? 'var(--color-danger)' : 'var(--primary)'
                }} />
                Lemma {lemmaConnectionStatus}
                {lemmaConnectionStatus === 'Connected' && ` (${lemmaLatency}ms)`}
              </span>
            </div>
            <p className="page-description">
              Observe task alignments. Live AI agents calculate delivery confidence weights and propose status changes automatically.
            </p>
          </div>

          <div className="primary-actions-row">
            {/* Execution Mode Selector */}
            <div className="card-base" style={{ display: 'inline-flex', padding: '2px', gap: '2px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', height: '32px', alignItems: 'center' }}>
              <button
                className={`btn ${boardMode === 'manual' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ height: '26px', fontSize: '0.7rem', padding: '0 8px' }}
                onClick={() => toggleBoardMode('manual')}
              >
                Manual
              </button>
              <button
                className={`btn ${boardMode === 'ai' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ height: '26px', fontSize: '0.7rem', padding: '0 8px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                onClick={() => toggleBoardMode('ai')}
              >
                🤖 AI-Assisted
              </button>
            </div>

            <button className="btn btn-primary" onClick={onOpenAddTask}>
              <Plus size={14} /> Add Task
            </button>
          </div>
        </div>
      </div>

      {/* AI Proposals Widget */}
      {boardMode === 'ai' && proposals.length > 0 && (
        <div className="card-base" style={{
          backgroundColor: 'rgba(99, 102, 241, 0.03)',
          border: '1px dashed rgba(99, 102, 241, 0.25)',
          padding: '12px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          marginBottom: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
            <span>🤖</span> Active AI Execution Proposals ({proposals.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {proposals.map(prop => (
              <div key={prop.id} className="card-base" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: 'rgba(255,255,255,0.01)',
                border: '1px solid var(--border-color)',
                padding: '8px 12px',
                borderRadius: '6px',
                gap: '12px',
                flexWrap: 'wrap'
              }}>
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff' }}>
                    Propose Blocked state for: "{prop.taskTitle}"
                  </div>
                  <div className="caption-text" style={{ fontSize: '0.75rem', marginTop: '1px' }}>
                    {prop.reason}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    className="btn btn-ghost"
                    style={{ height: '24px', fontSize: '0.7rem', color: 'var(--color-success)', borderColor: 'rgba(16, 185, 129, 0.15)', padding: '0 8px' }}
                    onClick={() => approveProposal(prop)}
                  >
                    Approve
                  </button>
                  <button
                    className="btn btn-ghost"
                    style={{ height: '24px', fontSize: '0.7rem', color: 'var(--color-danger)', borderColor: 'rgba(239, 68, 68, 0.15)', padding: '0 8px' }}
                    onClick={() => discardProposal(prop)}
                  >
                    Discard
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Board Scroll Container */}
      <div style={{
        display: 'flex',
        gap: '12px',
        overflowX: 'auto',
        paddingBottom: '12px',
        alignItems: 'flex-start',
        flex: 1,
        minHeight: 0
      }}>
        {COLUMNS.map(col => {
          const colTasks = getTasksByColumn(col.id);
          return (
            <div key={col.id} className="card-base card-secondary" style={{
              flex: '0 0 260px',
              width: '260px',
              backgroundColor: 'var(--bg-secondary)',
              display: 'flex',
              flexDirection: 'column',
              padding: '10px',
              maxHeight: '100%',
              overflowY: 'auto'
            }}>
              {/* Header */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid var(--border-color)',
                paddingBottom: '8px',
                marginBottom: '10px',
                borderTop: `2px solid ${col.color}`,
                paddingTop: '6px'
              }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff' }}>{col.name}</span>
                <span className="mono-text" style={{ fontSize: '0.65rem', padding: '1px 6px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.03)' }}>
                  {colTasks.length}
                </span>
              </div>

              {/* Cards Container */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {colTasks.length === 0 ? (
                  <div className="caption-text" style={{ textAlign: 'center', padding: '20px 0', border: '1px dashed var(--border-color)', borderRadius: '6px' }}>
                    Empty
                  </div>
                ) : (
                  colTasks.map(task => {
                    const taskDrifts = getTaskDrifts(task.id);
                    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
                    
                    return (
                      <div 
                        key={task.id} 
                        className="card-base"
                        style={{
                          padding: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                          backgroundColor: 'rgba(255,255,255,0.01)',
                          borderColor: taskDrifts.length > 0 ? 'var(--color-danger)' : task.status === 'blocked' ? 'var(--color-danger)' : 'var(--border-color)'
                        }}
                      >
                        {/* Tags */}
                        {task.tags && task.tags.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
                            {task.tags.map((tag, idx) => (
                              <span key={idx} className="mono-text" style={{ fontSize: '0.6rem', padding: '1px 4px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)' }}>
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div style={{ fontSize: '0.8rem', fontWeight: 500, color: '#ffffff', lineHeight: 1.4 }}>
                          {task.title}
                        </div>

                        {/* Owner & Priority */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: '#a1a1aa' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <User size={10} style={{ color: '#71717a' }} />
                            <span style={{ maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {task.owner || 'Unassigned'}
                            </span>
                          </div>
                          
                          <span className="mono-text" style={{
                            fontSize: '0.55rem',
                            fontWeight: 700,
                            padding: '1px 4px',
                            borderRadius: '3px',
                            border: '1px solid',
                            color: getPriorityColor(task.priority),
                            borderColor: getPriorityColor(task.priority),
                            textTransform: 'uppercase'
                          }}>
                            {task.priority}
                          </span>
                        </div>

                        {/* Warnings */}
                        {(taskDrifts.length > 0 || isOverdue || task.status === 'blocked') && (
                          <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px',
                            backgroundColor: 'rgba(239, 68, 68, 0.03)',
                            padding: '6px',
                            borderRadius: '4px',
                            border: '1px solid rgba(239, 68, 68, 0.1)'
                          }}>
                            {isOverdue && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', color: 'var(--color-danger)' }}>
                                <Clock size={10} /> <span>OVERDUE</span>
                              </div>
                            )}
                            {task.status === 'blocked' && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', color: 'var(--color-danger)' }}>
                                <AlertTriangle size={10} /> <span>Blocked: {task.blockedReason || 'Dependency'}</span>
                              </div>
                            )}
                            {taskDrifts.map(d => (
                              <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', color: 'var(--color-danger)' }}>
                                <ShieldAlert size={10} /> <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Drift: {d.title}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Due Date & Action Menu */}
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          borderTop: '1px solid var(--border-color)',
                          paddingTop: '6px',
                          marginTop: '2px'
                        }}>
                          <span className="caption-text" style={{ fontSize: '0.65rem' }}>
                            {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No target'}
                          </span>

                          <div style={{ position: 'relative' }}>
                            <button 
                              className="btn btn-secondary"
                              style={{ height: '20px', padding: '0 6px', fontSize: '0.65rem', display: 'inline-flex', alignItems: 'center', gap: '2px' }}
                              onClick={() => setSelectedTask(selectedTask === task.id ? null : task.id)}
                            >
                              Move <ChevronDown size={10} />
                            </button>
                            
                            {selectedTask === task.id && (
                              <div className="card-base" style={{
                                position: 'absolute',
                                bottom: '100%',
                                right: 0,
                                padding: '4px',
                                zIndex: 100,
                                width: '120px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '2px',
                                backgroundColor: 'var(--bg-card)',
                                boxShadow: 'var(--shadow-premium)'
                              }}>
                                {COLUMNS.map(c => (
                                  <button
                                    key={c.id}
                                    className="btn btn-ghost"
                                    style={{
                                      height: '24px',
                                      fontSize: '0.7rem',
                                      justifyContent: 'flex-start',
                                      textAlign: 'left',
                                      color: task.status === c.id ? 'var(--primary)' : '#a1a1aa',
                                      fontWeight: task.status === c.id ? 600 : 400
                                    }}
                                    onClick={() => handleStatusChange(task.id, c.id)}
                                  >
                                    {c.name}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Changes Action Bar */}
      {pendingApprovals.length > 0 && (
        <div className="card-primary fade-in" style={{
          position: 'fixed',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          boxShadow: '0 8px 32px rgba(99, 102, 241, 0.25)',
          padding: '10px 20px',
          borderRadius: '30px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          zIndex: 1000
        }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>🤖</span> Staged {pendingApprovals.length} AI updates
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-primary" style={{ height: '28px', fontSize: '0.7rem', padding: '0 12px' }} onClick={handleSaveChanges}>
              Save
            </button>
            <button className="btn btn-secondary" style={{ height: '28px', fontSize: '0.7rem', padding: '0 12px' }} onClick={handleDiscardChanges}>
              Discard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
