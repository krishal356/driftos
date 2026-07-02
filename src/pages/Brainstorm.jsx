import React, { useState, useEffect, useRef } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useProject } from '../context/ProjectContext';
import { lemmaClient } from '../services/lemmaClient';
import { 
  Lightbulb, 
  FileText, 
  BookmarkCheck, 
  AlertTriangle, 
  HelpCircle, 
  Sparkles,
  ArrowRight,
  Send,
  Loader2
} from 'lucide-react';
import { useLiveRecords } from 'lemma-sdk/react';
import { dataStore } from '../services/dataStore';

export default function Brainstorm() {
  const { activeWorkspaceId, activePodId } = useWorkspace();
  const { currentProjectId, refresh } = useProject();
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: "Hello! I am your DriftOS Consensus Agent. Tell me about any recent decisions, risks, assumptions, or ideas from your meetings or development syncs. I will parse your input, suggest classifications and action items, and help you fuse them to the workspace's Trace Evidence layer.",
      timestamp: new Date()
    }
  ]);

  const messagesEndRef = useRef(null);

  const { records: signals } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'evidence_signals',
    enabled: !!activePodId
  });

  const localActivities = dataStore.getActivities(currentProjectId || '') || [];

  const workspaceNotes = React.useMemo(() => {
    const list = [...(signals || [])]
      .filter(s => s.workspace_id === activeWorkspaceId)
      .map(s => ({
        id: s.id,
        workspace_id: s.workspace_id,
        project_id: s.project_id,
        evidence_source: s.evidence_source || 'brainstorming_space',
        evidence_type: s.evidence_type,
        title: s.title,
        description: s.description,
        actor: s.actor || 'Consensus Agent',
        occurred_at: s.occurred_at,
        metadata: s.metadata
      }));

    localActivities.forEach(act => {
      const isBrainstorm = act.type === 'brainstorm_note' || act.type === 'meeting_decision';
      if (isBrainstorm && !list.some(l => l.id === act.id)) {
        list.push({
          id: act.id,
          workspace_id: activeWorkspaceId,
          project_id: currentProjectId,
          evidence_source: 'brainstorming_space',
          evidence_type: act.type,
          title: act.title,
          description: act.description || act.content || '',
          actor: act.author || 'Consensus Agent',
          occurred_at: act.timestamp || new Date().toISOString(),
          metadata: JSON.stringify(act)
        });
      }
    });

    return list.filter(s => 
      s.evidence_type === 'brainstorm_note' || s.evidence_type === 'meeting_decision'
    );
  }, [signals, activeWorkspaceId, currentProjectId, localActivities]);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg = {
      id: crypto.randomUUID(),
      sender: 'user',
      text: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsThinking(true);

    setTimeout(() => {
      // Basic heuristic classifier
      const lowerText = userMsg.text.toLowerCase();
      let type = 'decision';
      if (lowerText.includes('risk') || lowerText.includes('warn') || lowerText.includes('danger') || lowerText.includes('fail') || lowerText.includes('threat') || lowerText.includes('break')) {
        type = 'risk';
      } else if (lowerText.includes('assume') || lowerText.includes('assumption') || lowerText.includes('hypothesis') || lowerText.includes('presume')) {
        type = 'assumption';
      } else if (lowerText.includes('idea') || lowerText.includes('suggest') || lowerText.includes('maybe') || lowerText.includes('concept') || lowerText.includes('proposal')) {
        type = 'idea';
      }

      // Generate suggested title (first 6 words capitalized)
      const words = userMsg.text.split(' ');
      const rawTitle = words.slice(0, 6).join(' ').replace(/[,.!?;:]/g, '');
      const title = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);

      // Generate custom action items
      let actionItems = [];
      if (type === 'risk') {
        actionItems = ['Assess impact on core telemetry pipelines', 'Configure automated fallback rules in AI router'];
      } else if (type === 'decision') {
        actionItems = ['Document implementation requirements in wiki', 'Notify development team of new consensus model'];
      } else if (type === 'idea') {
        actionItems = ['Schedule technical spikes session', 'Create brief prototype implementation'];
      } else {
        actionItems = ['Gather telemetry data to evaluate assumption', 'Define success metrics to monitor outcome'];
      }

      const assistantMsg = {
        id: crypto.randomUUID(),
        sender: 'assistant',
        text: `I have compiled your input into a **${type}** proposal. You can refine the draft details below before fusing it to the Evidence Layer.`,
        timestamp: new Date(),
        proposal: {
          type,
          title,
          description: userMsg.text,
          actionItems,
          fused: false
        }
      };

      setMessages(prev => [...prev, assistantMsg]);
      setIsThinking(false);
    }, 900);
  };

  const handleFuseProposal = async (msgId, proposal) => {
    const noteId = crypto.randomUUID();
    const decId = `dec-${crypto.randomUUID().slice(0, 8)}`;
    const occurredAt = new Date().toISOString();

    // 1. Save locally to dataStore first for immediate UI updates
    try {
      dataStore.saveActivity({
        id: noteId,
        projectId: currentProjectId || '',
        type: proposal.type === 'decision' ? 'meeting_decision' : 'brainstorm_note',
        title: `${proposal.type.toUpperCase()}: ${proposal.title}`,
        author: 'Consensus Agent',
        timestamp: occurredAt,
        description: proposal.description,
        content: proposal.description,
        actionItems: proposal.actionItems
      });

      if (proposal.type === 'decision') {
        dataStore.saveDecision({
          id: decId,
          projectId: currentProjectId || '',
          title: proposal.title,
          owner: 'Consensus Agent',
          date: occurredAt.split('T')[0],
          context: proposal.description
        });
      }
    } catch (err) {
      console.error('[Brainstorm] Failed to save locally to dataStore:', err);
    }

    // 2. Sync to Lemma in background with strict format check validation
    if (activePodId) {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const validProjectId = uuidRegex.test(currentProjectId) ? currentProjectId : null;
      const validWorkspaceId = uuidRegex.test(activeWorkspaceId) ? activeWorkspaceId : null;

      try {
        await lemmaClient.records.create('evidence_signals', {
          id: noteId,
          workspace_id: validWorkspaceId,
          project_id: validProjectId,
          evidence_source: 'brainstorming_space',
          evidence_type: proposal.type === 'decision' ? 'meeting_decision' : 'brainstorm_note',
          title: `${proposal.type.toUpperCase()}: ${proposal.title}`,
          description: proposal.description,
          actor: 'Consensus Agent',
          occurred_at: occurredAt,
          metadata: JSON.stringify({
            title: proposal.title,
            content: proposal.description,
            type: proposal.type,
            actionItems: proposal.actionItems,
            projectId: currentProjectId || ''
          }),
          verified: true
        });

        if (proposal.type === 'decision') {
          await lemmaClient.records.create('decisions', {
            id: decId,
            workspace_id: validWorkspaceId,
            project_id: validProjectId,
            title: proposal.title,
            owner: 'Consensus Agent',
            date: occurredAt,
            context: proposal.description
          });
        }

        await lemmaClient.records.create('audit_logs', {
          id: crypto.randomUUID(),
          workspace_id: validWorkspaceId,
          action: 'NOTE_CREATED',
          details: `Brainstorming note captured via Chat: "${proposal.title}" of type ${proposal.type}.`,
          timestamp: occurredAt
        });
      } catch (err) {
        console.warn('[Brainstorm] Failed to sync to Lemma database, but local write was successful:', err);
      }
    }

    // 3. Update message state to show fused state
    setMessages(prev => prev.map(m => {
      if (m.id === msgId) {
        return { ...m, proposal: { ...m.proposal, fused: true } };
      }
      return m;
    }));
    
    refresh();
  };

  const getNoteIcon = (type) => {
    switch (type) {
      case 'decision': return <BookmarkCheck size={16} style={{ color: 'var(--color-success)' }} />;
      case 'risk': return <AlertTriangle size={16} style={{ color: 'var(--color-danger)' }} />;
      case 'assumption': return <HelpCircle size={16} style={{ color: 'var(--color-warning)' }} />;
      case 'idea': return <Lightbulb size={16} style={{ color: 'var(--primary)' }} />;
      default: return <FileText size={16} style={{ color: '#a1a1aa' }} />;
    }
  };

  return (
    <div className="page-container fade-in" style={{ paddingBottom: 'var(--space-3)' }}>
      {/* Page Header */}
      <div className="page-header-container">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Consensus & Brainstorming Space</h1>
            <p className="page-description">
              Record meeting agreements, assumptions, and blockers to construct trace evidence references.
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '16px', marginTop: '8px', height: 'calc(100vh - 190px)' }}>
        
        {/* Chat Room (Left) */}
        <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', padding: 0 }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} style={{ color: 'var(--primary)' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff' }}>AI Consensus Workspace Agent</span>
          </div>

          {/* Messages feed */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.map((msg) => {
              const isAssistant = msg.sender === 'assistant';
              return (
                <div 
                  key={msg.id} 
                  style={{
                    alignSelf: isAssistant ? 'flex-start' : 'flex-end',
                    maxWidth: isAssistant ? '85%' : '75%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div 
                    style={{
                      padding: '10px 14px',
                      borderRadius: isAssistant ? '12px 12px 12px 0' : '12px 12px 0 12px',
                      backgroundColor: isAssistant ? 'var(--bg-tertiary)' : 'var(--primary)',
                      border: isAssistant ? '1px solid var(--border-color)' : 'none',
                      color: isAssistant ? '#ededf0' : '#ffffff',
                      fontSize: '0.8rem',
                      lineHeight: '1.4'
                    }}
                  >
                    {msg.text}

                    {/* Proposal Card Form inside assistant message */}
                    {msg.proposal && (
                      <div className="card-base" style={{
                        marginTop: '10px',
                        backgroundColor: 'rgba(0, 0, 0, 0.25)',
                        border: '1px solid var(--border-color-hover)',
                        borderRadius: '8px',
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {getNoteIcon(msg.proposal.type)}
                            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#ffffff', textTransform: 'uppercase' }}>
                              {msg.proposal.type} PROPOSAL
                            </span>
                          </div>
                          <span className="mono-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>Editable Draft</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>PROPOSAL TITLE</span>
                          <input 
                            type="text"
                            className="form-input"
                            style={{ padding: '4px 8px', fontSize: '0.75rem', height: '28px', backgroundColor: 'rgba(255,255,255,0.02)' }}
                            value={msg.proposal.title}
                            onChange={(e) => {
                              const titleVal = e.target.value;
                              setMessages(prev => prev.map(m => {
                                if (m.id === msg.id) {
                                  return { ...m, proposal: { ...m.proposal, title: titleVal } };
                                }
                                return m;
                              }));
                            }}
                          />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>CONTEXT / DESCRIPTION</span>
                          <textarea 
                            className="form-input"
                            style={{ padding: '6px 8px', fontSize: '0.75rem', height: '54px', resize: 'none', backgroundColor: 'rgba(255,255,255,0.02)' }}
                            value={msg.proposal.description}
                            onChange={(e) => {
                              const descVal = e.target.value;
                              setMessages(prev => prev.map(m => {
                                if (m.id === msg.id) {
                                  return { ...m, proposal: { ...m.proposal, description: descVal } };
                                }
                                return m;
                              }));
                            }}
                          />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>ACTION ITEMS (ONE PER LINE)</span>
                          <textarea 
                            className="form-input"
                            style={{ padding: '6px 8px', fontSize: '0.75rem', height: '40px', resize: 'none', backgroundColor: 'rgba(255,255,255,0.02)' }}
                            value={msg.proposal.actionItems.join('\n')}
                            onChange={(e) => {
                              const items = e.target.value.split('\n');
                              setMessages(prev => prev.map(m => {
                                if (m.id === msg.id) {
                                  return { ...m, proposal: { ...m.proposal, actionItems: items } };
                                }
                                return m;
                              }));
                            }}
                          />
                        </div>

                        {msg.proposal.fused ? (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '6px', backgroundColor: 'rgba(16,185,129,0.06)', borderRadius: '6px', border: '1px solid rgba(16,185,129,0.2)', color: 'var(--color-success)', fontSize: '0.75rem', fontWeight: 600 }}>
                            <BookmarkCheck size={14} /> Fused to Evidence Layer
                          </div>
                        ) : (
                          <button 
                            className="btn btn-primary"
                            style={{ height: '30px', fontSize: '0.75rem', fontWeight: 600, width: '100%', marginTop: '4px' }}
                            onClick={() => handleFuseProposal(msg.id, msg.proposal)}
                          >
                            <Sparkles size={12} /> Approve & Fuse Proposal
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <span style={{ alignSelf: isAssistant ? 'flex-start' : 'flex-end', fontSize: '0.6rem', color: '#71717a', margin: '0 4px' }}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })}

            {isThinking && (
              <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 14px', borderRadius: '12px 12px 12px 0', backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: '#71717a', fontSize: '0.8rem' }}>
                <Loader2 className="animate-spin" size={14} />
                <span>Agent parsing consensus...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Bottom input area */}
          <form onSubmit={handleSendMessage} style={{ padding: '12px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '8px', backgroundColor: 'var(--bg-tertiary)' }}>
            <input 
              type="text"
              className="form-input"
              style={{ flex: 1, height: '36px', padding: '0 12px', fontSize: '0.8rem' }}
              placeholder="e.g. Relocate Stripe webhook tests to sandbox (risk: might disrupt billing testbed)"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
            />
            <button className="btn btn-primary" style={{ width: '36px', height: '36px', padding: 0 }} type="submit">
              <Send size={14} />
            </button>
          </form>
        </div>

        {/* Existing notes Feed (Right) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%', overflow: 'hidden' }}>
          <h4 className="heading-text" style={{ fontSize: '0.95rem', color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FileText size={16} style={{ color: 'var(--primary)' }} />
            Captured Workspace Evidence ({workspaceNotes.length})
          </h4>
          
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', paddingRight: '4px' }}>
            {workspaceNotes.length === 0 ? (
              <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 16px', textAlign: 'center', gap: '8px', borderStyle: 'dashed' }}>
                <Lightbulb size={24} style={{ color: '#71717a' }} />
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff' }}>No Notes Captured</span>
                <p style={{ fontSize: '0.7rem', color: '#71717a', margin: 0, maxWidth: '220px', lineHeight: 1.4 }}>
                  Submit meeting notes in the consensus chat to compile trace models.
                </p>
              </div>
            ) : (
              workspaceNotes.slice().reverse().map(note => {
                let metadata = {};
                try {
                  metadata = JSON.parse(note.metadata);
                } catch {}

                const noteTypeTag = note.title.split(':')[0] || 'NOTE';
                const cleanTitle = note.title.substring(note.title.indexOf(':') + 1).trim();

                return (
                  <div key={note.id} className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {getNoteIcon(noteTypeTag.toLowerCase())}
                        <strong style={{ fontSize: '0.8rem', color: '#ffffff' }}>{cleanTitle}</strong>
                      </div>
                      <span className="mono-text" style={{ fontSize: '0.65rem', color: '#71717a' }}>
                        {new Date(note.occurred_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p className="body-text" style={{ fontSize: '0.75rem', margin: 0, lineHeight: '1.4', color: '#a1a1aa' }}>
                      {note.description}
                    </p>
                    
                    {metadata.actionItems && metadata.actionItems.length > 0 && (
                      <div style={{
                        marginTop: '4px',
                        backgroundColor: 'rgba(255,255,255,0.01)',
                        border: '1px dashed var(--border-color)',
                        borderRadius: '6px',
                        padding: '6px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}>
                        <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>ACTION ITEMS</span>
                        {metadata.actionItems.map((act, index) => (
                          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.7rem', color: '#a1a1aa' }}>
                            <ArrowRight size={10} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                            <span>{act}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
