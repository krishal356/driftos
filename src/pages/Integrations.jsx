import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import { useProject } from '../context/ProjectContext';
import { lemmaClient } from '../services/lemmaClient';
import { integrationManager } from '../services/integrationManager';
import { SCENARIOS, scenarioEngine } from '../demo/scenarios';
import { aiRouter } from '../services/ai/aiRouter';
import { 
  GitBranch, Mail, Calendar, FileText, HardDrive, 
  KanbanSquare, MessageSquare, ShieldCheck, Activity, 
  Zap, Heart, AlertOctagon, CheckCircle, Flame,
  ArrowUp, ArrowDown, Settings, Save, RefreshCw,
  ChevronDown, ChevronUp, Cable, Loader2
} from 'lucide-react';
import { useLiveRecords } from 'lemma-sdk/react';

const LOCAL_CONNECTOR_REGISTRY = [
  {
    id: 'github',
    name: 'GitHub',
    category: 'Development',
    logo_url: null,
    description: 'Tracks repository events, commits, pull requests, and review outcomes to measure delivery cadence.',
    version: '1.4.2',
    provider_implementation: 'Composio / Octokit',
    api_version: 'REST v3 / GraphQL v4',
    webhook_version: 'v1',
    demo_mode: 'demo',
    supported_events: ['push', 'pull_request', 'pull_request_review', 'issues'],
    supported_evidence_types: ['commit', 'pr', 'pr_review', 'issue'],
    required_scopes: ['repo', 'read:user', 'read:org'],
    average_latency: '235ms',
    health_score: 100
  },
  {
    id: 'gmail',
    name: 'Gmail',
    category: 'Communication',
    logo_url: null,
    description: 'Monitors customer communications, approvals, and stakeholder emails for execution agreements.',
    version: '1.2.0',
    provider_implementation: 'Composio / Google API',
    api_version: 'Gmail v1',
    webhook_version: 'v1',
    demo_mode: 'demo',
    supported_events: ['message_received', 'message_sent', 'thread_updated'],
    supported_evidence_types: ['email_agreement', 'escalation_signal'],
    required_scopes: ['https://www.googleapis.com/auth/gmail.readonly'],
    average_latency: '310ms',
    health_score: 95
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    category: 'Communication',
    logo_url: null,
    description: 'Tracks stakeholder meetings, synchronization events, and calendar bookings to discover process overload.',
    version: '1.1.5',
    provider_implementation: 'Composio / Google Calendar API',
    api_version: 'v3',
    webhook_version: 'v1',
    demo_mode: 'demo',
    supported_events: ['event_created', 'event_modified', 'event_cancelled'],
    supported_evidence_types: ['meeting_load', 'sync_overhead'],
    required_scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
    average_latency: '280ms',
    health_score: 98
  },
  {
    id: 'google-docs',
    name: 'Google Docs',
    category: 'Documentation',
    logo_url: null,
    description: 'Extracts product specification changes, decision documents, and project briefs.',
    version: '1.0.8',
    provider_implementation: 'Composio / Google Docs API',
    api_version: 'v1',
    webhook_version: 'v1',
    demo_mode: 'demo',
    supported_events: ['document_created', 'document_modified'],
    supported_evidence_types: ['spec_change', 'requirement_update'],
    required_scopes: ['https://www.googleapis.com/auth/documents.readonly'],
    average_latency: '340ms',
    health_score: 94
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    category: 'Storage',
    logo_url: null,
    description: 'Monitors file modifications, access permissions, and upload histories for collaborative deliverables.',
    version: '1.1.0',
    provider_implementation: 'Composio / Google Drive API',
    api_version: 'v3',
    webhook_version: 'v1',
    demo_mode: 'demo',
    supported_events: ['file_uploaded', 'file_shared', 'file_deleted'],
    supported_evidence_types: ['asset_delivery', 'sharing_anomaly'],
    required_scopes: ['https://www.googleapis.com/auth/drive.readonly'],
    average_latency: '295ms',
    health_score: 97
  },
  {
    id: 'jira',
    name: 'Jira',
    category: 'Management',
    logo_url: null,
    description: 'Listens to sprint completions, task status transitions, and issue assignments to capture blocker signals.',
    version: '2.0.1',
    provider_implementation: 'Composio / Jira Software API',
    api_version: 'v3 REST',
    webhook_version: 'v2',
    demo_mode: 'demo',
    supported_events: ['issue_created', 'issue_updated', 'sprint_completed'],
    supported_evidence_types: ['blocker_signal', 'delivery_cadence'],
    required_scopes: ['read:jira-work', 'read:jira-user'],
    average_latency: '260ms',
    health_score: 99
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'Communication',
    logo_url: null,
    description: 'Audits team discussions, ad-hoc decisions, and agreement indicators across channels.',
    version: '1.8.0',
    provider_implementation: 'Composio / Slack Web API',
    api_version: 'Web API / Events API',
    webhook_version: 'v1',
    demo_mode: 'demo',
    supported_events: ['message', 'channel_created', 'reaction_added'],
    supported_evidence_types: ['ad_hoc_decision', 'agreement_signal'],
    required_scopes: ['channels:history', 'channels:read', 'users:read'],
    average_latency: '190ms',
    health_score: 100
  }
];

export default function Integrations() {
  const { activeWorkspaceId, activePodId, hasPermission } = useWorkspace();
  const { 
    currentProjectId, 
    refresh,
    aiRouterConfig,
    saveAIRouterConfig,
    revertAIRouterConfig
  } = useProject();

  const [selectedScenario, setSelectedScenario] = useState(SCENARIOS[0].id);
  const [isIngesting, setIsIngesting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Health degradation states
  const [degradeConnector, setDegradeConnector] = useState('github');
  const [degradeStatus, setDegradeStatus] = useState('degraded');
  const [isDegrading, setIsDegrading] = useState(false);

  // Simulated OAuth flow states
  const [simulatingOAuthConnector, setSimulatingOAuthConnector] = useState(null);
  const [oauthStep, setOauthStep] = useState('init'); // 'init', 'loading', 'success'
  const [oauthProgressText, setOauthProgressText] = useState('');

  const handleStartConnect = (conn) => {
    if (!hasPermission('integration.connect')) {
      alert('Unauthorized: You do not have permissions to manage integrations.');
      return;
    }
    setSimulatingOAuthConnector(conn);
    setOauthStep('init');
  };

  const handleAuthorizeOAuth = () => {
    setOauthStep('loading');
    setOauthProgressText('Initializing handshake with secure token service...');
    
    setTimeout(() => {
      setOauthProgressText('Redirecting to provider authorization page...');
      setTimeout(() => {
        setOauthProgressText('Verifying requested permissions and scopes...');
        setTimeout(() => {
          setOauthStep('success');
          setTimeout(() => {
            // Apply connection
            handleToggleConnection(simulatingOAuthConnector.id);
            setSimulatingOAuthConnector(null);
          }, 1200);
        }, 800);
      }, 800);
    }, 800);
  };

  // AI Router telemetry stats state
  const [telemetry, setTelemetry] = useState(aiRouter.getTelemetry());

  // Connector Expansion details state
  const [expandedConnector, setExpandedConnector] = useState(null);

  // AI Router Configuration interactive states
  const [localPreference, setLocalPreference] = useState('balanced');
  const [localPriorities, setLocalPriorities] = useState(['gemini', 'groq', 'local_mock']);
  const [localBindings, setLocalBindings] = useState({
    dashboard_summary: ['groq', 'gemini', 'local_mock'],
    drift_detection: ['groq', 'gemini', 'local_mock'],
    recommendations: ['gemini', 'groq', 'local_mock'],
    executive_reports: ['gemini', 'groq', 'local_mock'],
    brainstorm_analysis: ['groq', 'gemini', 'local_mock'],
    evidence_summaries: ['gemini', 'groq', 'local_mock'],
  });

  useEffect(() => {
    if (aiRouterConfig) {
      setLocalPreference(aiRouterConfig.routingPreference || 'balanced');
      setLocalPriorities(aiRouterConfig.providerPriorities || ['gemini', 'groq', 'local_mock']);
      setLocalBindings(aiRouterConfig.featureRouting || {
        dashboard_summary: ['groq', 'gemini', 'local_mock'],
        drift_detection: ['groq', 'gemini', 'local_mock'],
        recommendations: ['gemini', 'groq', 'local_mock'],
        executive_reports: ['gemini', 'groq', 'local_mock'],
        brainstorm_analysis: ['groq', 'gemini', 'local_mock'],
        evidence_summaries: ['gemini', 'groq', 'local_mock'],
      });
    }
  }, [aiRouterConfig]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry({ ...aiRouter.getTelemetry() });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // 1. Live records subscriptions from Lemma Datastore
  const { records: registry } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'connector_registry',
    enabled: !!activePodId
  });

  const { records: connections } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'integrations',
    enabled: !!activePodId
  });

  const { records: healthRecords } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'connector_health',
    enabled: !!activePodId
  });

  const { records: logs } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'integration_logs',
    enabled: !!activePodId
  });

  const { records: signals } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'evidence_signals',
    enabled: !!activePodId
  });

  const workspaceConnections = connections?.filter(c => c.workspace_id === activeWorkspaceId) || [];
  const workspaceLogs = logs?.filter(l => l.workspace_id === activeWorkspaceId) || [];
  const workspaceSignals = signals?.filter(s => s.workspace_id === activeWorkspaceId) || [];

  const latestLog = workspaceLogs[workspaceLogs.length - 1];
  const toolCallsToday = latestLog ? latestLog.tool_calls_today : 0;
  const toolCallsThisMonth = latestLog ? latestLog.tool_calls_this_month : 0;
  const remainingBudget = latestLog ? latestLog.remaining_budget : 20000;
  const budgetPercentage = Math.min(100, (toolCallsThisMonth / 20000) * 100);

  const getConnectorIcon = (id) => {
    switch (id) {
      case 'github': return <GitBranch size={16} />;
      case 'gmail': return <Mail size={16} />;
      case 'google-calendar': return <Calendar size={16} />;
      case 'google-docs': return <FileText size={16} />;
      case 'google-drive': return <HardDrive size={16} />;
      case 'jira': return <KanbanSquare size={16} />;
      case 'slack': return <MessageSquare size={16} />;
      default: return <Zap size={16} />;
    }
  };

  const handleToggleConnection = async (connectorId) => {
    if (!hasPermission('integration.connect')) {
      alert('Unauthorized: You do not have permissions to manage integrations.');
      return;
    }

    const isConnected = workspaceConnections.some(c => c.connector_id === connectorId);
    try {
      if (isConnected) {
        await integrationManager.disconnect(activeWorkspaceId, connectorId);
      } else {
        await integrationManager.connect(activeWorkspaceId, connectorId, { projectId: currentProjectId });
      }
      refresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleIngestScenario = async () => {
    setIsIngesting(true);
    setFeedback(null);

    try {
      const result = await scenarioEngine.runScenario(activeWorkspaceId, currentProjectId, selectedScenario);
      
      const isAnomaly = result && (
        result.title.toLowerCase().includes('block') || 
        result.title.toLowerCase().includes('delay') || 
        result.title.toLowerCase().includes('warning') || 
        result.title.toLowerCase().includes('alert')
      );

      setFeedback({
        status: 'success',
        message: isAnomaly 
          ? `Ingested: "${result.title}". Rule check matched. Cascaded to AI router for analysis.`
          : `Ingested: "${result.title}". Clean event. No anomalies found.`
      });
      refresh();
    } catch (e) {
      setFeedback({ status: 'error', message: `Ingestion failed: ${e.message}` });
    } finally {
      setIsIngesting(false);
    }
  };

  const handleDegradeHealth = async () => {
    setIsDegrading(true);
    try {
      const existing = healthRecords?.find(h => h.connector_id === degradeConnector);
      if (existing) {
        await lemmaClient.records.update('connector_health', existing.id, {
          connection_health: degradeStatus === 'healthy' ? 'healthy' : 'degraded',
          authentication_status: degradeStatus === 'healthy' ? 'authenticated' : 'expired',
          consecutive_failures: degradeStatus === 'healthy' ? 0 : 3,
          error_message: degradeStatus === 'healthy' ? '' : 'Simulated API connection failure'
        });
      }
      setFeedback({
        status: 'success',
        message: `Successfully set ${degradeConnector} health to: ${degradeStatus.toUpperCase()}`
      });
      refresh();
    } catch (e) {
      setFeedback({ status: 'error', message: `Health update failed: ${e.message}` });
    } finally {
      setIsDegrading(false);
    }
  };

  const movePriority = (index, direction) => {
    const nextPriorities = [...localPriorities];
    const targetIndex = index + direction;
    if (targetIndex >= 0 && targetIndex < nextPriorities.length) {
      const temp = nextPriorities[index];
      nextPriorities[index] = nextPriorities[targetIndex];
      nextPriorities[targetIndex] = temp;
      setLocalPriorities(nextPriorities);
    }
  };

  const handleSaveChanges = async () => {
    await saveAIRouterConfig({
      id: aiRouterConfig?.id,
      routingPreference: localPreference,
      providerPriorities: localPriorities,
      featureRouting: localBindings
    });
    setFeedback({ status: 'success', message: 'Successfully saved AI Router settings!' });
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleRevertChanges = () => {
    revertAIRouterConfig();
    setFeedback({ status: 'success', message: 'AI Router configurations reverted.' });
    setTimeout(() => setFeedback(null), 3000);
  };

  const hasUnsavedChanges = JSON.stringify({
    routingPreference: localPreference,
    providerPriorities: localPriorities,
    featureRouting: localBindings
  }) !== JSON.stringify({
    routingPreference: aiRouterConfig?.routingPreference || 'balanced',
    providerPriorities: aiRouterConfig?.providerPriorities || ['gemini', 'groq', 'local_mock'],
    featureRouting: aiRouterConfig?.featureRouting || {
      dashboard_summary: ['groq', 'gemini', 'local_mock'],
      drift_detection: ['groq', 'gemini', 'local_mock'],
      recommendations: ['gemini', 'groq', 'local_mock'],
      executive_reports: ['gemini', 'groq', 'local_mock'],
      brainstorm_analysis: ['groq', 'gemini', 'local_mock'],
      evidence_summaries: ['gemini', 'groq', 'local_mock'],
    }
  });

  const activeScenarioObj = SCENARIOS.find(s => s.id === selectedScenario);

  const allConnectors = (registry && registry.length > 0) ? registry : LOCAL_CONNECTOR_REGISTRY;
  const activeConnectors = allConnectors.filter(conn => workspaceConnections.some(c => c.connector_id === conn.id));
  const availableConnectors = allConnectors.filter(conn => !workspaceConnections.some(c => c.connector_id === conn.id));

  const renderConnectorCard = (conn, isActive) => {
    const isExpanded = expandedConnector === conn.id;
    const health = healthRecords?.find(h => h.connector_id === conn.id);
    const isDegraded = health?.connection_health === 'degraded';

    return (
      <div 
        key={conn.id} 
        className="card-base card-secondary" 
        style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '10px', 
          padding: '12px',
          border: isActive ? '1px solid rgba(92, 95, 255, 0.15)' : '1px solid var(--border-color)',
          backgroundColor: isActive ? 'rgba(92, 95, 255, 0.01)' : 'var(--bg-tertiary)',
          transition: 'all 0.2s ease'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ 
              color: isActive ? (isDegraded ? 'var(--color-danger)' : 'var(--primary)') : '#71717a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              backgroundColor: isActive ? 'rgba(92, 95, 255, 0.05)' : 'rgba(255, 255, 255, 0.01)',
              border: '1px solid var(--border-color)'
            }}>
              {getConnectorIcon(conn.id)}
            </span>
            <div>
              <h5 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>{conn.name}</h5>
              <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a' }}>{conn.category.toUpperCase()}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <button 
              className="btn btn-ghost"
              style={{ width: '26px', height: '26px', padding: 0 }}
              onClick={() => setExpandedConnector(isExpanded ? null : conn.id)}
              title="Toggle Details"
            >
              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            <button 
              className={isActive ? "btn btn-danger" : "btn btn-primary"}
              style={{ height: '26px', padding: '0 10px', fontSize: '0.75rem', fontWeight: 600 }}
              onClick={() => isActive ? handleToggleConnection(conn.id) : handleStartConnect(conn)}
            >
              {isActive ? 'Disconnect' : 'Connect'}
            </button>
          </div>
        </div>
        
        <p className="body-text" style={{ fontSize: '0.75rem', margin: 0, lineHeight: 1.4, color: '#a1a1aa' }}>
          {conn.description}
        </p>
        
        {isActive && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', fontWeight: 600, marginTop: '2px' }}>
            <span style={{ 
              width: '6px', 
              height: '6px', 
              borderRadius: '50%', 
              backgroundColor: isDegraded ? 'var(--color-danger)' : 'var(--color-success)',
              animation: isDegraded ? 'none' : 'pulse 2s infinite' 
            }} />
            <span style={{ color: isDegraded ? 'var(--color-danger)' : 'var(--color-success)' }}>
              {isDegraded ? 'DEGRADED (CREDENTIALS EXPIRED)' : 'ACTIVE & NOMINAL'}
            </span>
          </div>
        )}

        {/* Expanded Detail Drawer */}
        {isExpanded && (
          <div className="card-base" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '10px', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', marginTop: '4px' }}>
            <div>
              <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a', display: 'block', marginBottom: '4px' }}>CONNECTOR METADATA</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '0.7rem', color: '#a1a1aa' }}>
                <div>Version: <strong style={{ color: '#ffffff' }}>{conn.version || '1.0.0'}</strong></div>
                <div>Provider: <strong style={{ color: '#ffffff' }}>{conn.provider_implementation || 'Composio'}</strong></div>
                <div>API Mode: <strong style={{ color: '#ffffff' }}>{conn.api_version || 'REST'}</strong></div>
                <div>Average Latency: <strong style={{ color: '#ffffff' }}>{conn.average_latency || '250ms'}</strong></div>
              </div>
            </div>

            <div>
              <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a', display: 'block', marginBottom: '4px' }}>WEBHOOK SUBSCRIPTION EVENTS</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {conn.supported_events?.map(ev => (
                  <span key={ev} className="mono-text" style={{ fontSize: '0.6rem', padding: '1px 4px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: '#ffffff' }}>
                    {ev}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="page-container fade-in" style={{ paddingBottom: 'var(--space-4)' }}>
      <style>{`
        @keyframes pulse {
          0% { opacity: 0.6; }
          50% { opacity: 1; }
          100% { opacity: 0.6; }
        }
        @keyframes scaleIn {
          from { transform: scale(0.96); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes pulseGreen {
          0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); }
          100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }
      `}</style>

      {/* Title Header */}
      <div className="page-header-container">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Evidence Ingestion Center</h1>
            <p className="page-description">
              Configure external development integrations and model parameters. Ingest live execution telemetry to analyze drifts.
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Budget and Router stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', marginBottom: '8px' }}>
        
        {/* Budget Card */}
        <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={16} style={{ color: 'var(--primary)' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff' }}>Composio Integration Budget</span>
            </div>
            <span className="mono-text" style={{ fontSize: '0.75rem' }}>{toolCallsThisMonth} / 20k calls</span>
          </div>
          <div style={{ height: '4px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${budgetPercentage}%`, backgroundColor: 'var(--primary)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#a1a1aa' }}>
            <span>Today: <strong>{toolCallsToday}</strong></span>
            <span>Remaining: <strong>{remainingBudget}</strong></span>
            <span style={{ color: 'var(--primary)' }}>OAuth Engine Active</span>
          </div>
        </div>

        {/* AI Router Card */}
        <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={16} style={{ color: 'var(--color-success)' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff' }}>AI Router Live Failover Metrics</span>
            </div>
            <button 
              className="btn btn-ghost" 
              style={{ fontSize: '0.7rem', padding: '0 6px', height: '22px' }}
              onClick={() => {
                aiRouter.resetHealth();
                setTelemetry({ ...aiRouter.getTelemetry() });
              }}
            >
              Reset Logs
            </button>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            {Object.entries(telemetry).map(([providerId, metrics]) => {
              const isHealthy = metrics.healthy;
              return (
                <div key={providerId} className="card-base" style={{ padding: '6px', fontSize: '0.7rem', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '3px' }}>
                    <strong style={{ color: '#ffffff', textTransform: 'capitalize' }}>
                      {providerId === 'local_mock' ? 'fallback' : providerId}
                    </strong>
                    <span style={{ color: isHealthy ? 'var(--color-success)' : 'var(--color-danger)', fontSize: '0.6rem' }}>●</span>
                  </div>
                  <div style={{ color: '#a1a1aa' }}>Lat: {metrics.latencyMs}ms</div>
                  <div style={{ color: '#a1a1aa' }}>Reqs: {metrics.requestCount}</div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* AI Router Configuration Room */}
      <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Settings size={16} style={{ color: 'var(--primary)' }} />
          <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff' }}>AI Routing Strategy & Feature Fallback Bindings</h4>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {/* Left panel: Preferences & Priorities */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="form-label" style={{ fontSize: '0.65rem', margin: 0 }}>ROUTING PREFERENCE MODE</label>
              <select 
                className="form-input"
                style={{ padding: '6px', width: '100%' }}
                value={localPreference}
                onChange={(e) => setLocalPreference(e.target.value)}
              >
                <option value="balanced">Balanced (Optimal Speed/Accuracy)</option>
                <option value="highest_quality">Quality-Aware (Prioritize Gemini)</option>
                <option value="lowest_latency">Latency-Aware (Prioritize Groq)</option>
                <option value="prefer_free">Cost-Aware (Prioritize Free / Local Mock)</option>
              </select>
            </div>

            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="form-label" style={{ fontSize: '0.65rem', margin: 0 }}>PROVIDER FALLBACK CHAIN</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {localPriorities.map((prov, index) => (
                  <div key={prov} className="card-base" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 12px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                    <span className="mono-text" style={{ fontSize: '0.75rem', textTransform: 'capitalize', color: '#ffffff' }}>
                      {prov === 'local_mock' ? 'local fallback' : prov}
                    </span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button 
                        className="btn btn-ghost"
                        style={{ width: '22px', height: '22px', padding: 0 }}
                        disabled={index === 0}
                        onClick={() => movePriority(index, -1)}
                      >
                        <ArrowUp size={10} />
                      </button>
                      <button 
                        className="btn btn-ghost"
                        style={{ width: '22px', height: '22px', padding: 0 }}
                        disabled={index === localPriorities.length - 1}
                        onClick={() => movePriority(index, 1)}
                      >
                        <ArrowDown size={10} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel: Bindings */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <label className="form-label" style={{ fontSize: '0.65rem', margin: 0 }}>PER-FEATURE PROVIDER BINDINGS</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {Object.keys(localBindings).map(feature => (
                <div key={feature} className="card-base" style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '6px 10px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)' }}>
                  <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>{feature.replace('_', ' ').toUpperCase()}</span>
                  <select 
                    className="form-input"
                    style={{ padding: '3px 6px', fontSize: '0.75rem', height: 'auto', width: '100%' }}
                    value={localBindings[feature][0] || 'gemini'}
                    onChange={(e) => {
                      const newArr = [e.target.value, ...localPriorities.filter(p => p !== e.target.value)];
                      setLocalBindings({
                        ...localBindings,
                        [feature]: newArr
                      });
                    }}
                  >
                    <option value="gemini">Gemini</option>
                    <option value="groq">Groq</option>
                    <option value="local_mock">Local Fallback</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Unsaved changes action bar */}
        {hasUnsavedChanges && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'rgba(245, 158, 11, 0.04)',
            border: '1px dashed rgba(245, 158, 11, 0.2)',
            borderRadius: '6px',
            padding: '8px 12px',
            marginTop: '4px'
          }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-warning)', fontWeight: 600 }}>
              ⚠️ Unsaved AI Routing configurations detected.
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-secondary" style={{ height: '28px', fontSize: '0.7rem' }} onClick={handleRevertChanges}>
                Revert
              </button>
              <button className="btn btn-primary" style={{ height: '28px', fontSize: '0.7rem' }} onClick={handleSaveChanges}>
                <Save size={12} style={{ marginRight: '4px' }} /> Save Settings
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Workspace Integrations Section */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 600, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <Cable size={18} style={{ color: 'var(--primary)' }} />
            Workspace Integrations & Connectors
          </h4>
          <span style={{ fontSize: '0.65rem', color: '#71717a', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            {workspaceConnections.length} / {allConnectors.length} Connected
          </span>
        </div>

        {/* 2-column Grid of ALL connectors */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {allConnectors.map(conn => {
            const isActive = workspaceConnections.some(c => c.connector_id === conn.id);
            return renderConnectorCard(conn, isActive);
          })}
        </div>
      </div>

      {/* Ingestion Stress Lab & Telemetry Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>Execution Stressor & Telemetry Ingestion Lab</h3>
          <p className="caption-text" style={{ marginTop: '2px' }}>
            Inject mock signals and simulate real-time API degradation to analyze failover routing.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          
          {/* Left: Stressor controls */}
          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px' }}>
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>Telemetry Event Injector</h4>
              <span className="caption-text">Manually trigger execution incidents to check intelligence pipelines.</span>
            </div>

            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="form-label" style={{ fontSize: '0.65rem', margin: 0 }}>CHOOSE INCIDENT SCENARIO</label>
              <select 
                className="form-input"
                style={{ padding: '8px', width: '100%' }}
                value={selectedScenario}
                onChange={(e) => setSelectedScenario(e.target.value)}
              >
                {SCENARIOS.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {activeScenarioObj && (
              <div className="card-base" style={{ padding: '10px', fontSize: '0.75rem', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', color: '#a1a1aa', lineHeight: 1.4 }}>
                <span style={{ fontWeight: 600, color: '#ffffff', display: 'block', marginBottom: '2px' }}>Description:</span>
                {activeScenarioObj.description}
              </div>
            )}

            <button 
              className="btn btn-primary"
              style={{ width: '100%', height: '36px', fontWeight: 600 }}
              onClick={handleIngestScenario}
              disabled={isIngesting}
            >
              {isIngesting ? 'Ingesting stream...' : 'Inject Stressor Event'}
            </button>

            <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.04)', margin: '4px 0' }} />

            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>API Interruption Simulator</h4>
              <span className="caption-text">Degrade active connections to force failovers in the routing agent.</span>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>CONNECTOR</span>
                <select 
                  className="form-input"
                  style={{ padding: '6px', fontSize: '0.75rem', height: '32px', width: '100%' }}
                  value={degradeConnector}
                  onChange={(e) => setDegradeConnector(e.target.value)}
                >
                  <option value="github">GitHub</option>
                  <option value="slack">Slack</option>
                  <option value="jira">Jira</option>
                </select>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span className="section-text" style={{ fontSize: '0.55rem', color: '#71717a' }}>TARGET STATE</span>
                <select 
                  className="form-input"
                  style={{ padding: '6px', fontSize: '0.75rem', height: '32px', width: '100%' }}
                  value={degradeStatus}
                  onChange={(e) => setDegradeStatus(e.target.value)}
                >
                  <option value="degraded">Degraded</option>
                  <option value="healthy">Healthy</option>
                </select>
              </div>

              <button 
                className="btn btn-secondary"
                style={{ height: '32px', alignSelf: 'flex-end', fontWeight: 600, padding: '0 12px' }}
                onClick={handleDegradeHealth}
                disabled={isDegrading}
              >
                Apply
              </button>
            </div>

            {feedback && (
              <div style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'start',
                padding: '10px',
                borderRadius: '6px',
                fontSize: '0.75rem',
                backgroundColor: feedback.status === 'success' ? 'rgba(16, 185, 129, 0.04)' : 'rgba(239, 68, 68, 0.04)',
                border: `1px solid ${feedback.status === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)'}`,
                color: feedback.status === 'success' ? 'var(--color-success)' : 'var(--color-danger)',
                marginTop: '4px'
              }}>
                {feedback.status === 'success' ? <CheckCircle size={14} style={{ marginTop: '2px', flexShrink: 0 }} /> : <AlertOctagon size={14} style={{ marginTop: '2px', flexShrink: 0 }} />}
                <span>{feedback.message}</span>
              </div>
            )}

          </div>

          {/* Right: Live Evidence Feed */}
          <div className="card-base card-secondary" style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px' }}>
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>Real-time Evidence Stream</h4>
              <span className="caption-text">Live telemetry events received from the workspace integrations.</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '350px', overflowY: 'auto', paddingRight: '4px' }}>
              {workspaceSignals.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#71717a', fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                  <Activity size={24} style={{ color: '#3f3f46' }} />
                  <span>No telemetry signals ingested yet. Trigger simulated stressor on the left.</span>
                </div>
              ) : (
                workspaceSignals.slice().reverse().map(sig => (
                  <div key={sig.id} className="card-base" style={{ padding: '10px', fontSize: '0.75rem', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: '#ffffff' }}>
                        <span style={{ color: 'var(--primary)' }}>{getConnectorIcon(sig.evidence_source)}</span>
                        <span>{sig.title}</span>
                      </div>
                      <span className="mono-text" style={{ fontSize: '0.65rem', color: '#71717a' }}>
                        {new Date(sig.occurred_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p style={{ margin: 0, color: '#a1a1aa', lineHeight: 1.3 }}>{sig.description}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.65rem', color: '#71717a', borderTop: '1px solid rgba(255,255,255,0.02)', paddingTop: '6px', marginTop: '2px' }}>
                      <span>Actor: <strong style={{ color: '#ffffff' }}>{sig.actor}</strong></span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--color-success)' }}>
                        <ShieldCheck size={10} /> <span>VERIFIED</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Simulated OAuth Modal Portal Overlay */}
      {simulatingOAuthConnector && createPortal(
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(5, 5, 8, 0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div className="card-base card-primary" style={{
            width: '100%',
            maxWidth: '460px',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-color-hover)',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            animation: 'scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
          }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'rgba(92, 95, 255, 0.1)',
                border: '1px solid rgba(92, 95, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)'
              }}>
                <Cable size={18} />
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#ffffff', margin: 0 }}>DriftOS Connection Portal</h3>
                <span className="caption-text">Secure Integration Bridge</span>
              </div>
            </div>

            <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.04)' }} />

            {oauthStep === 'init' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  <div style={{ color: 'var(--primary)' }}>
                    {getConnectorIcon(simulatingOAuthConnector.id)}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff' }}>Authorize {simulatingOAuthConnector.name}</span>
                    <span style={{ fontSize: '0.7rem', color: '#71717a' }}>Version {simulatingOAuthConnector.version}</span>
                  </div>
                </div>

                <p style={{ fontSize: '0.75rem', color: '#a1a1aa', margin: 0, lineHeight: 1.4 }}>
                  Connect your workspace account to enable telemetry extraction. DriftOS will receive and parse webhook events to analyze process drift.
                </p>

                <div>
                  <span className="section-text" style={{ fontSize: '0.6rem', color: '#71717a', display: 'block', marginBottom: '6px' }}>REQUESTED OAUTH SCOPES:</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {simulatingOAuthConnector.required_scopes?.map(scope => (
                      <div key={scope} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.7rem', color: '#ffffff' }}>
                        <span style={{ color: 'var(--color-success)' }}>✓</span>
                        <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', backgroundColor: 'rgba(255,255,255,0.02)', padding: '2px 4px', borderRadius: '4px' }}>{scope}</code>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button 
                    className="btn btn-secondary" 
                    style={{ flex: 1, fontWeight: 600 }}
                    onClick={() => setSimulatingOAuthConnector(null)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn btn-primary" 
                    style={{ flex: 2, fontWeight: 600 }}
                    onClick={handleAuthorizeOAuth}
                  >
                    Grant Access & Connect
                  </button>
                </div>
              </>
            )}

            {oauthStep === 'loading' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 0', gap: '16px' }}>
                <Loader2 className="animate-spin" size={32} style={{ color: 'var(--primary)' }} />
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff', display: 'block' }}>Authorizing...</span>
                  <span style={{ fontSize: '0.7rem', color: '#71717a', marginTop: '4px', display: 'inline-block', maxWidth: '320px' }}>
                    {oauthProgressText}
                  </span>
                </div>
              </div>
            )}

            {oauthStep === 'success' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 0', gap: '16px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-success)',
                  animation: 'pulseGreen 1.5s infinite'
                }}>
                  <CheckCircle size={28} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff', display: 'block' }}>Authorization Successful!</span>
                  <span style={{ fontSize: '0.7rem', color: '#71717a', marginTop: '4px', display: 'inline-block' }}>
                    Successfully linked {simulatingOAuthConnector.name} to the active workspace.
                  </span>
                </div>
              </div>
            )}

          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
