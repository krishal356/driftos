import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { dataStore } from '../services/dataStore';
import { eventBus, EVENTS } from '../services/eventBus';
import { 
  detectDrifts, analyzeRisks, generateRecoveries, 
  calculateHealthScore, calculateConfidence, planProject,
  generateMissionBrief, simulateFailures 
} from '../services/ai';
import { getGeneratorForMode } from '../data/mockData';
import { useLiveRecords } from 'lemma-sdk/react';
import { useWorkspace } from './WorkspaceContext';
import { lemmaClient } from '../services/lemmaClient';

const ProjectContext = createContext(null);

export function ProjectProvider({ children }) {
  const { activeWorkspaceId, activePodId } = useWorkspace();
  const [projects, setProjects] = useState(() => dataStore.getProjects());
  const [currentProjectId, setCurrentProjectId] = useState(() => dataStore.data.currentProjectId);
  const [tasks, setTasks] = useState([]);
  const [drifts, setDrifts] = useState([]);
  const [risks, setRisks] = useState([]);
  const [recoveries, setRecoveries] = useState([]);
  const [promises, setPromises] = useState([]);
  const [decisions, setDecisions] = useState([]);
  const [activities, setActivities] = useState([]);
  const [facts, setFacts] = useState([]);
  const [findings, setFindings] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [outcomes, setOutcomes] = useState([]);
  const [aiRouterConfig, setAiRouterConfig] = useState(null);
  const [aiRoutingLogs, setAiRoutingLogs] = useState([]);
  const [healthScore, setHealthScore] = useState(100);
  const [confidence, setConfidence] = useState(100);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [demoState, setDemoState] = useState('idle'); // 'idle', 'playing', 'paused'
  const [demoMode, setDemoMode] = useState(() => localStorage.getItem('driftos_demo_mode') === 'true');

  const refresh = useCallback(() => {
    setRefreshKey(k => k + 1);
    setProjects(dataStore.getProjects());
    setAiRoutingLogs(dataStore.getAIRoutingLogs(activeWorkspaceId));
  }, [activeWorkspaceId]);

  // Filter projects by active workspace
  const workspaceProjects = useMemo(() => {
    return projects.filter(p => p.workspaceId === activeWorkspaceId);
  }, [projects, activeWorkspaceId]);

  const currentProject = useMemo(() => {
    return workspaceProjects.find(p => p.id === currentProjectId) || workspaceProjects[0] || null;
  }, [workspaceProjects, currentProjectId]);

  // Automatically select first project when active workspace changes
  useEffect(() => {
    if (activeWorkspaceId && workspaceProjects.length > 0) {
      const exists = workspaceProjects.some(p => p.id === currentProjectId);
      if (!exists) {
        const firstProjId = workspaceProjects[0].id;
        setCurrentProjectId(firstProjId);
        dataStore.setCurrentProject(firstProjId);
      }
    }
  }, [activeWorkspaceId, workspaceProjects, currentProjectId]);

  // Live connection lifecycle simulation and status tracking
  const [lemmaConnectionStatus, setLemmaConnectionStatus] = useState('Connecting');
  const [lemmaLatency, setLemmaLatency] = useState(12);
  const [syncRate, setSyncRate] = useState('Live Sync');
  const [heartbeatActive, setHeartbeatActive] = useState(true);

  useEffect(() => {
    let t1, t2;
    if (activeWorkspaceId) {
      setLemmaConnectionStatus('Connecting');
      t1 = setTimeout(() => {
        setLemmaConnectionStatus('Authenticating');
        t2 = setTimeout(() => {
          setLemmaConnectionStatus('Connected');
          setLemmaLatency(10 + Math.floor(Math.random() * 6)); // 10-16ms
          setSyncRate('Live Sync');
        }, 800);
      }, 600);
    } else {
      setLemmaConnectionStatus('Offline');
    }
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [activeWorkspaceId]);

  // Live Tasks query from Lemma datastore
  const { records: lemmaTasks, liveStatus: tasksLiveStatus } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'tasks',
    enabled: !!activePodId,
  });

  // Live Drifts query from Lemma datastore
  const { records: lemmaDrifts, liveStatus: driftsLiveStatus } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'drifts',
    enabled: !!activePodId,
  });

  // Live Promises query from Lemma datastore
  const { records: lemmaPromises } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'promises',
    enabled: !!activePodId,
  });

  // Live Decisions query from Lemma datastore
  const { records: lemmaDecisions } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'decisions',
    enabled: !!activePodId,
  });

  // Live Activities (evidence_signals) query from Lemma datastore
  const { records: lemmaActivities } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'evidence_signals',
    enabled: !!activePodId,
  });

  // Live Facts query from Lemma datastore
  const { records: lemmaFacts } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'facts',
    enabled: !!activePodId,
  });

  // Live Findings query from Lemma datastore
  const { records: lemmaFindings } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'findings',
    enabled: !!activePodId,
  });

  // Live Recommendations query from Lemma datastore
  const { records: lemmaRecommendations } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'recommendations',
    enabled: !!activePodId,
  });

  // Live Outcomes query from Lemma datastore
  const { records: lemmaOutcomes } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'outcomes',
    enabled: !!activePodId,
  });

  // Live AI Router Config query from Lemma datastore
  const { records: lemmaAIRouterConfigs } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'ai_router_config',
    enabled: !!activePodId,
  });

  // Live AI Routing Logs query from Lemma datastore
  const { records: lemmaAiRoutingLogs } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'ai_routing_logs',
    enabled: !!activePodId,
  });

  // Filter tasks & drifts belonging to active workspace
  const workspaceTasks = lemmaTasks ? lemmaTasks.filter(t => t.workspace_id === activeWorkspaceId) : [];
  const workspaceDrifts = lemmaDrifts ? lemmaDrifts.filter(d => d.workspace_id === activeWorkspaceId) : [];
  const workspacePromises = lemmaPromises ? lemmaPromises.filter(p => p.workspace_id === activeWorkspaceId) : [];
  const workspaceDecisions = lemmaDecisions ? lemmaDecisions.filter(d => d.workspace_id === activeWorkspaceId) : [];
  const workspaceActivities = lemmaActivities ? lemmaActivities.filter(a => a.workspace_id === activeWorkspaceId) : [];
  const workspaceFacts = lemmaFacts ? lemmaFacts.filter(f => f.workspace_id === activeWorkspaceId) : [];
  const workspaceFindings = lemmaFindings ? lemmaFindings.filter(fd => fd.workspace_id === activeWorkspaceId) : [];
  const workspaceRecommendations = lemmaRecommendations ? lemmaRecommendations.filter(r => r.workspace_id === activeWorkspaceId) : [];
  const workspaceOutcomes = lemmaOutcomes ? lemmaOutcomes.filter(o => o.workspace_id === activeWorkspaceId) : [];
  const workspaceAIRouterConfigs = lemmaAIRouterConfigs ? lemmaAIRouterConfigs.filter(c => c.workspace_id === activeWorkspaceId) : [];
  const workspaceAiRoutingLogs = lemmaAiRoutingLogs ? lemmaAiRoutingLogs.filter(l => l.workspace_id === activeWorkspaceId || l.workspaceId === activeWorkspaceId) : [];

  const serializedWorkspaceTasks = JSON.stringify(workspaceTasks);
  const serializedWorkspaceDrifts = JSON.stringify(workspaceDrifts);
  const serializedWorkspacePromises = JSON.stringify(workspacePromises);
  const serializedWorkspaceDecisions = JSON.stringify(workspaceDecisions);
  const serializedWorkspaceActivities = JSON.stringify(workspaceActivities);
  const serializedWorkspaceFacts = JSON.stringify(workspaceFacts);
  const serializedWorkspaceFindings = JSON.stringify(workspaceFindings);
  const serializedWorkspaceRecommendations = JSON.stringify(workspaceRecommendations);
  const serializedWorkspaceOutcomes = JSON.stringify(workspaceOutcomes);

  // Map Lemma tasks back to standard DriftOS model
  const displayedTasks = React.useMemo(() => {
    return workspaceTasks.length > 0
      ? workspaceTasks.map(t => ({
          id: t.id,
          projectId: currentProjectId,
          title: t.title,
          description: t.description || '',
          status: t.status,
          dueDate: t.due_date,
          expectedCompletionDate: t.expected_completion_date,
          owner: t.owner || '',
          progress: t.progress || 0,
          priority: t.priority || 'medium'
        }))
      : tasks;
  }, [serializedWorkspaceTasks, currentProjectId, tasks]);

  // Map Lemma drifts back to standard DriftOS model
  const displayedDrifts = React.useMemo(() => {
    return workspaceDrifts.length > 0
      ? workspaceDrifts.map(d => {
          let issue = d.description || '';
          let impact = d.severity === 'critical' ? 'High Risk of Milestone Failure' : 'Medium execution risk';
          let confidence = 90;
          let suggestions = [];
          let evidenceUsed = [];
          let routingLog = '';
          try {
            const parsed = JSON.parse(d.description);
            if (parsed && typeof parsed === 'object') {
              issue = parsed.issue || parsed.description || issue;
              impact = parsed.impact || impact;
              confidence = parsed.confidence || confidence;
              suggestions = parsed.recovery_suggestions || [];
              evidenceUsed = parsed.evidence_used || [];
              routingLog = parsed.routing_log || '';
            }
          } catch (e) {
            if (d.description && d.description.includes('Suggested Recovery Actions:')) {
              const parts = d.description.split('Suggested Recovery Actions:');
              issue = parts[0].trim();
              suggestions = parts[1].split('\n').map(l => l.replace(/^-\s*/, '').trim()).filter(Boolean);
            }
          }

          return {
            id: d.id,
            taskId: d.task_id,
            type: d.drift_type,
            severity: d.severity,
            detectedAt: d.detected_at,
            title: issue ? issue.split('.')[0] : 'Execution Drift',
            description: issue,
            cause: d.actual_state === 'blocked' ? 'Task blocked' : 'Deadline deviation',
            impact: impact,
            confidence: confidence,
            suggestions: suggestions,
            evidenceUsed: evidenceUsed,
            routingLog: routingLog,
            status: d.resolved ? 'resolved' : 'active',
            // Tracing & Explainability columns
            workflowRunId: d.workflow_run_id,
            evidenceIds: d.evidence_ids,
            factIds: d.fact_ids,
            findingIds: d.finding_ids,
            promiseIds: d.promise_ids,
            decisionIds: d.decision_ids,
            connectorSource: d.connector_source,
            ruleIds: d.rule_ids,
            aiProvider: d.ai_provider,
            aiModel: d.ai_model,
            latency: d.latency,
            retryCount: d.retry_count,
            fallbackChain: d.fallback_chain,
            capabilityMatch: d.capability_match,
            routingDecision: d.routing_decision,
            promptVersion: d.prompt_version
          };
        })
      : drifts.map(d => ({
          ...d,
          confidence: d.confidence || 85,
          suggestions: d.suggestions || []
        }));
  }, [serializedWorkspaceDrifts, drifts]);

  // Map Lemma promises back to standard DriftOS model
  const displayedPromises = React.useMemo(() => {
    return workspacePromises.length > 0
      ? workspacePromises.map(p => ({
          id: p.id,
          projectId: currentProjectId,
          title: p.title,
          owner: p.owner || '',
          dueDate: p.due_date,
          status: p.status,
          createdAt: p.created_at,
        }))
      : promises;
  }, [serializedWorkspacePromises, currentProjectId, promises]);

  // Map Lemma decisions back to standard DriftOS model
  const displayedDecisions = React.useMemo(() => {
    return workspaceDecisions.length > 0
      ? workspaceDecisions.map(d => ({
          id: d.id,
          projectId: currentProjectId,
          title: d.title,
          owner: d.owner || '',
          date: d.date,
          context: d.context || '',
        }))
      : decisions;
  }, [serializedWorkspaceDecisions, currentProjectId, decisions]);

  // Map Lemma activities back to standard DriftOS model
  const displayedActivities = React.useMemo(() => {
    return workspaceActivities.length > 0
      ? workspaceActivities.map(a => {
          let meta = {};
          try {
            meta = JSON.parse(a.metadata || '{}');
          } catch (e) {}
          return {
            id: a.id,
            projectId: currentProjectId,
            type: a.evidence_type,
            title: a.title,
            author: a.actor || 'System',
            timestamp: a.occurred_at,
            repo: meta.repo || null,
            branch: meta.branch || null,
            status: meta.status || null,
          };
        })
      : activities;
  }, [serializedWorkspaceActivities, currentProjectId, activities]);

  // Map Lemma facts back to standard model
  const displayedFacts = React.useMemo(() => {
    return workspaceFacts.length > 0
      ? workspaceFacts.map(f => ({
          id: f.id,
          projectId: f.project_id || currentProjectId,
          title: f.title,
          content: f.content,
          source: f.source,
          severity: f.severity,
          timestamp: f.occurred_at || new Date().toISOString()
        }))
      : facts;
  }, [serializedWorkspaceFacts, currentProjectId, facts]);

  // Map Lemma findings back to standard model
  const displayedFindings = React.useMemo(() => {
    return workspaceFindings.length > 0
      ? workspaceFindings.map(fd => ({
          id: fd.id,
          projectId: fd.project_id || currentProjectId,
          title: fd.title,
          content: fd.content,
          category: fd.category,
          confidence: fd.confidence,
          timestamp: fd.occurred_at || new Date().toISOString()
        }))
      : findings;
  }, [serializedWorkspaceFindings, currentProjectId, findings]);

  const displayedRecommendations = React.useMemo(() => {
    return workspaceRecommendations.length > 0
      ? workspaceRecommendations.map(r => ({
          id: r.id,
          projectId: r.project_id || currentProjectId,
          driftId: r.drift_id,
          title: r.title,
          action: r.action,
          impactEstimate: r.impact_estimate,
          owner: r.owner,
          status: r.status,
          createdAt: r.created_at || new Date().toISOString()
        }))
      : recommendations;
  }, [serializedWorkspaceRecommendations, currentProjectId, recommendations]);

  const displayedOutcomes = React.useMemo(() => {
    return workspaceOutcomes.length > 0
      ? workspaceOutcomes.map(o => ({
          id: o.id,
          projectId: o.project_id || currentProjectId,
          recommendationId: o.recommendation_id,
          status: o.status,
          approvedBy: o.approved_by,
          rejectedBy: o.rejected_by,
          effectiveness: o.effectiveness,
          resolutionSummary: o.resolution_summary,
          lessonsLearned: o.lessons_learned,
          createdAt: o.created_at || new Date().toISOString(),
          updatedAt: o.updated_at || new Date().toISOString()
        }))
      : outcomes;
  }, [serializedWorkspaceOutcomes, currentProjectId, outcomes]);

  const serializedWorkspaceAIRouterConfigs = JSON.stringify(workspaceAIRouterConfigs);
  const displayedAIRouterConfig = React.useMemo(() => {
    const dbConfig = workspaceAIRouterConfigs.length > 0 ? workspaceAIRouterConfigs[0] : null;
    if (dbConfig) {
      try {
        return {
          id: dbConfig.id,
          workspaceId: dbConfig.workspace_id,
          routingPreference: dbConfig.routing_preference,
          featureRouting: dbConfig.feature_routing_json ? JSON.parse(dbConfig.feature_routing_json) : null,
          providerPriorities: dbConfig.provider_priorities_json ? JSON.parse(dbConfig.provider_priorities_json) : null
        };
      } catch (e) {
        console.error('[ProjectContext] Failed to parse AI router config from Lemma:', e);
      }
    }
    return aiRouterConfig;
  }, [serializedWorkspaceAIRouterConfigs, aiRouterConfig]);

  const serializedWorkspaceAiRoutingLogs = JSON.stringify(workspaceAiRoutingLogs);
  const displayedAiRoutingLogs = React.useMemo(() => {
    return workspaceAiRoutingLogs.length > 0
      ? workspaceAiRoutingLogs.map(l => ({
          id: l.id,
          workspaceId: l.workspaceId || l.workspace_id,
          provider: l.provider,
          model: l.model,
          latencyMs: l.latency_ms || l.latencyMs,
          fallbackChain: l.fallback_chain || l.fallbackChain,
          retryCount: l.retry_count || l.retryCount,
          reasonSelected: l.reason_selected || l.reasonSelected,
          capabilitiesMatched: l.capabilities_matched || l.capabilitiesMatched,
          routingDecision: l.routing_decision || l.routingDecision,
          workflowId: l.workflow_id || l.workflowId,
          timestamp: l.timestamp
        }))
      : aiRoutingLogs;
  }, [serializedWorkspaceAiRoutingLogs, aiRoutingLogs]);

  // Sync existing tasks, promises, decisions, and activities from localStorage to Lemma on selection
  useEffect(() => {
    if (activePodId && currentProjectId) {
      const syncEntities = async () => {
        let changed = false;

        // 1. Sync tasks
        if (tasks.length > 0) {
          for (const task of tasks) {
            const finalId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(task.id)
              ? task.id
              : crypto.randomUUID();
            
            if (finalId !== task.id) {
              dataStore.deleteTask(task.id);
              task.id = finalId;
              dataStore.saveTask(task);
              changed = true;
            }

            try {
              await lemmaClient.records.get('tasks', finalId);
            } catch {
              try {
                await lemmaClient.records.create('tasks', {
                  id: finalId,
                  title: task.title,
                  description: task.description || '',
                  status: task.status,
                  owner: task.owner || '',
                  workspace_id: activeWorkspaceId,
                  project_id: currentProjectId
                });
              } catch (err) {}
            }
          }
        }

        // 2. Sync promises
        if (promises.length > 0) {
          for (const promise of promises) {
            const finalId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(promise.id)
              ? promise.id
              : crypto.randomUUID();
            
            if (finalId !== promise.id) {
              promise.id = finalId;
              dataStore.savePromise(promise);
              changed = true;
            }

            try {
              await lemmaClient.records.get('promises', finalId);
            } catch {
              try {
                await lemmaClient.records.create('promises', {
                  id: finalId,
                  workspace_id: activeWorkspaceId,
                  project_id: currentProjectId,
                  title: promise.title,
                  owner: promise.owner || '',
                  due_date: promise.dueDate || null,
                  status: promise.status
                });
              } catch (err) {}
            }
          }
        }

        // 3. Sync decisions
        if (decisions.length > 0) {
          for (const decision of decisions) {
            const finalId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(decision.id)
              ? decision.id
              : crypto.randomUUID();
            
            if (finalId !== decision.id) {
              decision.id = finalId;
              dataStore.saveDecision(decision);
              changed = true;
            }

            try {
              await lemmaClient.records.get('decisions', finalId);
            } catch {
              try {
                await lemmaClient.records.create('decisions', {
                  id: finalId,
                  workspace_id: activeWorkspaceId,
                  project_id: currentProjectId,
                  title: decision.title,
                  owner: decision.owner || decision.madeBy || '',
                  date: decision.date,
                  context: decision.context || ''
                });
              } catch (err) {}
            }
          }
        }

        // 4. Sync activities
        if (activities.length > 0) {
          for (const act of activities) {
            const finalId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(act.id)
              ? act.id
              : crypto.randomUUID();
            
            if (finalId !== act.id) {
              act.id = finalId;
              changed = true;
            }

            try {
              await lemmaClient.records.get('evidence_signals', finalId);
            } catch {
              try {
                await lemmaClient.records.create('evidence_signals', {
                  id: finalId,
                  workspace_id: activeWorkspaceId,
                  project_id: currentProjectId,
                  evidence_source: 'github',
                  evidence_type: act.type,
                  title: act.title,
                  actor: act.author || '',
                  occurred_at: act.timestamp,
                  metadata: JSON.stringify({
                    repo: act.repo || null,
                    branch: act.branch || null,
                    status: act.status || null,
                  }),
                  verified: true
                });
              } catch (err) {}
            }
          }
        }

        // 5. Sync facts
        if (facts.length > 0) {
          for (const fact of facts) {
            const finalId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(fact.id)
              ? fact.id
              : crypto.randomUUID();
            
            if (finalId !== fact.id) {
              fact.id = finalId;
              dataStore.saveFact(fact);
              changed = true;
            }

            try {
              await lemmaClient.records.get('facts', finalId);
            } catch {
              try {
                await lemmaClient.records.create('facts', {
                  id: finalId,
                  workspace_id: activeWorkspaceId,
                  project_id: currentProjectId,
                  title: fact.title,
                  content: fact.content || '',
                  source: fact.source || '',
                  severity: fact.severity || 'medium',
                  occurred_at: fact.timestamp || new Date().toISOString()
                });
              } catch (err) {}
            }
          }
        }

        // 6. Sync findings
        if (findings.length > 0) {
          for (const finding of findings) {
            const finalId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(finding.id)
              ? finding.id
              : crypto.randomUUID();
            
            if (finalId !== finding.id) {
              finding.id = finalId;
              dataStore.saveFinding(finding);
              changed = true;
            }

            try {
              await lemmaClient.records.get('findings', finalId);
            } catch {
              try {
                await lemmaClient.records.create('findings', {
                  id: finalId,
                  workspace_id: activeWorkspaceId,
                  project_id: currentProjectId,
                  title: finding.title,
                  content: finding.content || '',
                  category: finding.category || 'process',
                  confidence: finding.confidence || 85,
                  occurred_at: finding.timestamp || new Date().toISOString()
                });
              } catch (err) {}
            }
          }
        }

        if (changed) {
          refresh();
        }
      };
      syncEntities();
    }
  }, [activePodId, currentProjectId, tasks.length, promises.length, decisions.length, activities.length, facts.length, findings.length]);

  // Load project data when current project changes
  useEffect(() => {
    if (currentProjectId) {
      const t = dataStore.getTasks(currentProjectId);
      const p = dataStore.getPromises(currentProjectId);
      const d = dataStore.getDecisions(currentProjectId);
      const a = dataStore.getActivities(currentProjectId);
      const f = dataStore.getFacts(currentProjectId);
      const fd = dataStore.getFindings(currentProjectId);
      const rec = dataStore.getRecommendations(currentProjectId);
      const out = dataStore.getOutcomes(currentProjectId);
      const cfg = dataStore.getAIRouterConfig(activeWorkspaceId);
      const logs = dataStore.getAIRoutingLogs(activeWorkspaceId);
      setTasks(t);
      setPromises(p);
      setDecisions(d);
      setActivities(a);
      setFacts(f);
      setFindings(fd);
      setRecommendations(rec);
      setOutcomes(out);
      setAiRoutingLogs(logs);
      setAiRouterConfig(cfg || {
        id: crypto.randomUUID(),
        workspaceId: activeWorkspaceId,
        routingPreference: 'balanced',
        featureRouting: {
          dashboard_summary: ['groq', 'gemini', 'local_mock'],
          drift_detection: ['groq', 'gemini', 'local_mock'],
          recommendations: ['gemini', 'groq', 'local_mock'],
          executive_reports: ['gemini', 'groq', 'local_mock'],
          brainstorm_analysis: ['groq', 'gemini', 'local_mock'],
          evidence_summaries: ['gemini', 'groq', 'local_mock'],
        },
        providerPriorities: ['gemini', 'groq', 'local_mock']
      });

      // Only run client-side drift detection if NOT in Lemma mode
      if (currentProject && !activePodId) {
        const detectedDrifts = detectDrifts(currentProject, t);
        detectedDrifts.forEach(drift => dataStore.saveDrift(drift));
        setDrifts(detectedDrifts);
      }
    } else {
      setTasks([]);
      setDrifts([]);
      setPromises([]);
      setDecisions([]);
      setActivities([]);
      setFacts([]);
      setFindings([]);
      setRecommendations([]);
      setOutcomes([]);
      setAiRouterConfig(null);
    }
  }, [currentProjectId, refreshKey, activePodId, activeWorkspaceId]);

  // Recalculate AI analysis dynamically based on displayedTasks and displayedDrifts
  useEffect(() => {
    if (currentProject && displayedTasks.length > 0) {
      const analyzedRisks = analyzeRisks(currentProject, displayedTasks, displayedDrifts);
      analyzedRisks.forEach(risk => dataStore.saveRisk(risk));
      setRisks(analyzedRisks);

      const recs = generateRecoveries(currentProject, displayedTasks, displayedDrifts, analyzedRisks);
      setRecoveries(recs);

      setHealthScore(calculateHealthScore(currentProject, displayedTasks, displayedDrifts));
      setConfidence(calculateConfidence(currentProject, displayedTasks, displayedDrifts, analyzedRisks));
    } else {
      setRisks([]);
      setRecoveries([]);
      setHealthScore(100);
      setConfidence(100);
    }
  }, [currentProject, displayedTasks, displayedDrifts]);


  const selectProject = useCallback((id) => {
    setCurrentProjectId(id);
    dataStore.setCurrentProject(id);
  }, []);

  const createProject = useCallback((projectData) => {
    const generator = getGeneratorForMode(projectData.mode);
    const { project, tasks: mockTasks, promises: mockPromises, decisions: mockDecisions, activities: mockActivities } = generator();

    // Override with user input
    const newProject = {
      ...project,
      id: `proj-${Date.now()}`,
      workspaceId: activeWorkspaceId,
      name: projectData.name || project.name,
      goal: projectData.goal || project.goal,
      description: projectData.description || project.description,
      deadline: projectData.deadline || project.deadline,
      mode: projectData.mode,
      team: projectData.team?.length ? projectData.team : project.team,
      createdAt: new Date().toISOString(),
    };

    dataStore.saveProject(newProject);

    // Save tasks with updated projectId and generated UUIDs
    mockTasks.forEach(t => {
      dataStore.saveTask({ ...t, id: crypto.randomUUID(), projectId: newProject.id });
    });
    mockPromises.forEach(p => {
      dataStore.savePromise({ ...p, projectId: newProject.id });
    });
    mockDecisions.forEach(d => {
      dataStore.saveDecision({ ...d, projectId: newProject.id });
    });
    mockActivities.forEach(a => {
      dataStore.saveActivity({ ...a, projectId: newProject.id });
    });

    // Seed mock facts
    const mockFacts = [
      { id: `fact-1-${newProject.id}`, title: "Critical Task Blocked Status", content: "Task 'Push notification system' is currently marked as BLOCKED.", source: "Jira Update", severity: "high", projectId: newProject.id },
      { id: `fact-2-${newProject.id}`, title: "Git Commit Velocity Decrease", content: "Daily commit frequency on main branch dropped from 8 to 2 commits/day.", source: "GitHub Webhook", severity: "medium", projectId: newProject.id },
      { id: `fact-3-${newProject.id}`, title: "Meeting Load Spike", content: "Total calendar meeting time exceeded 4.5 hours on 2026-06-28.", source: "Google Calendar API", severity: "low", projectId: newProject.id }
    ];
    mockFacts.forEach(f => {
      dataStore.saveFact(f);
    });

    // Seed mock findings
    const mockFindings = [
      { id: `finding-1-${newProject.id}`, title: "Dependency Block Warning", content: "Push notification system backend blocked by anomaly detection engine output finalizing delay.", category: "delivery", confidence: 95, projectId: newProject.id },
      { id: `finding-2-${newProject.id}`, title: "Developer Burnout / Velocity Drop", content: "Aman Sharma has high meeting overhead (4.5h) leading to delayed commits on AI prediction modules.", category: "process", confidence: 85, projectId: newProject.id }
    ];
    mockFindings.forEach(f => {
      dataStore.saveFinding(f);
    });

    // Seed mock recommendations
    const mockRecs = [
      {
        id: `rec-1-${newProject.id}`,
        projectId: newProject.id,
        driftId: `drift-1-${newProject.id}`,
        title: "Reassign Notification Pipeline",
        action: "Temporarily delegate push notifications to Rahul Kumar to unblock Priya Patel.",
        impactEstimate: "Reduces dependency path by 2 days.",
        owner: "Rahul Kumar",
        status: "pending",
        createdAt: new Date().toISOString()
      },
      {
        id: `rec-2-${newProject.id}`,
        projectId: newProject.id,
        driftId: `drift-2-${newProject.id}`,
        title: "Cancel Daily Vitals Sync Sync",
        action: "Reduce daily meeting duration by 30 mins to restore developer focus time.",
        impactEstimate: "Saves 2.5 focus hours per developer weekly.",
        owner: "Team Lead",
        status: "accepted",
        createdAt: new Date().toISOString()
      }
    ];
    mockRecs.forEach(r => {
      dataStore.saveRecommendation(r);
    });

    // Seed mock outcomes
    const mockOutcomes = [
      {
        id: `out-1-${newProject.id}`,
        projectId: newProject.id,
        recommendationId: `rec-2-${newProject.id}`,
        status: "accepted",
        approvedBy: "Team Lead",
        rejectedBy: "",
        effectiveness: "high",
        resolutionSummary: "Meetings reduced successfully; developer commit frequency recovered to normal levels (7 commits/day).",
        lessonsLearned: "Keep daily status syncs under 15 minutes to preserve focus time.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    mockOutcomes.forEach(o => {
      dataStore.saveOutcome(o);
    });

    setProjects(dataStore.getProjects());
    selectProject(newProject.id);
    eventBus.emit(EVENTS.PROJECT_CREATED, { project: newProject });

    return newProject;
  }, [selectProject, activeWorkspaceId]);

  const deleteProject = useCallback((id) => {
    dataStore.deleteProject(id);
    setProjects(dataStore.getProjects());
    if (currentProjectId === id) {
      const remaining = dataStore.getProjects();
      selectProject(remaining.length > 0 ? remaining[0].id : null);
    }
  }, [currentProjectId, selectProject]);

  const logBoardActivity = useCallback(async (actionType, details, metadata = {}) => {
    const activityId = crypto.randomUUID();
    const signal = {
      id: activityId,
      workspace_id: activeWorkspaceId,
      project_id: currentProjectId || '',
      evidence_source: 'execution_board',
      evidence_type: 'board_activity',
      title: `BOARD_ACTION: ${actionType}`,
      description: details,
      actor: 'User',
      occurred_at: new Date().toISOString(),
      metadata: JSON.stringify(metadata),
      verified: true
    };

    try {
      await lemmaClient.records.create('evidence_signals', signal);
      await lemmaClient.records.create('audit_logs', {
        id: crypto.randomUUID(),
        workspace_id: activeWorkspaceId,
        action: actionType,
        details: details,
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      console.warn('Failed to write board activity to Lemma:', e);
    }
  }, [activeWorkspaceId, currentProjectId]);

  const updateTaskStatus = useCallback(async (taskId, newStatus) => {
    const task = dataStore.getTask(taskId);
    if (task) {
      const oldStatus = task.status;
      task.status = newStatus;
      task.updatedAt = new Date().toISOString();
      if (newStatus === 'done') task.completedAt = new Date().toISOString();
      dataStore.saveTask(task);
      eventBus.emit(EVENTS.TASK_STATUS_CHANGED, { task, oldStatus, newStatus });

      // Log board activity as evidence
      await logBoardActivity(
        'STATUS_CHANGED',
        `Task "${task.title}" status changed from ${oldStatus.toUpperCase()} to ${newStatus.toUpperCase()}.`,
        { taskId, oldStatus, newStatus }
      );

      if (activePodId) {
        if (newStatus === 'blocked') {
          // Set analyzing state
          setIsAnalyzing(true);
          setTimeout(() => {
            setIsAnalyzing(false);
          }, 2500);

          try {
            try {
              await lemmaClient.records.get('tasks', taskId);
              await lemmaClient.records.update('tasks', taskId, { status: 'blocked' });
            } catch {
              await lemmaClient.records.create('tasks', {
                id: taskId,
                title: task.title,
                description: task.description || '',
                status: 'blocked',
                owner: task.owner || '',
                workspace_id: activeWorkspaceId,
                project_id: currentProjectId
              });
            }
          } catch (err) {
            console.error('Failed to sync blocked task to Lemma:', err);
          }
        } else {
          // Sync general status change to Lemma
          try {
            await lemmaClient.records.update('tasks', taskId, { status: newStatus });
          } catch (e) {
            try {
              await lemmaClient.records.create('tasks', {
                id: taskId,
                title: task.title,
                description: task.description || '',
                status: newStatus,
                owner: task.owner || '',
                workspace_id: activeWorkspaceId,
                project_id: currentProjectId
              });
            } catch (createErr) {
              console.error('Failed to sync general task status to Lemma:', createErr);
            }
          }
        }
      } else {
        // Mock mode: trigger isAnalyzing
        if (newStatus === 'blocked') {
          setIsAnalyzing(true);
          setTimeout(() => {
            setIsAnalyzing(false);
          }, 2000);
        }
      }

      refresh();
    }
  }, [activePodId, refresh, logBoardActivity, activeWorkspaceId, currentProjectId]);

  const addTask = useCallback(async (taskData) => {
    const task = {
      id: crypto.randomUUID(),
      projectId: currentProjectId,
      createdAt: new Date().toISOString(),
      status: 'backlog',
      priority: 'medium',
      ...taskData,
    };
    dataStore.saveTask(task);

    // Log board activity
    await logBoardActivity(
      'CARD_CREATED',
      `New task card "${task.title}" was created on the execution board.`,
      { taskId: task.id, title: task.title }
    );

    // Sync new task to Lemma
    if (activePodId) {
      try {
        await lemmaClient.records.create('tasks', {
          id: task.id,
          title: task.title,
          description: task.description || '',
          status: task.status,
          owner: task.owner || '',
          workspace_id: activeWorkspaceId,
          project_id: currentProjectId
        });
      } catch (e) {
        console.error('Failed to sync new task to Lemma:', e);
      }
    }

    eventBus.emit(EVENTS.TASK_CREATED, { task });
    refresh();
    return task;
  }, [currentProjectId, activePodId, refresh, logBoardActivity, activeWorkspaceId]);

  const addPromise = useCallback(async (promiseData) => {
    const promise = {
      id: crypto.randomUUID(),
      projectId: currentProjectId,
      createdAt: new Date().toISOString(),
      status: 'pending',
      ...promiseData,
    };
    dataStore.savePromise(promise);

    if (activePodId) {
      try {
        await lemmaClient.records.create('promises', {
          id: promise.id,
          workspace_id: activeWorkspaceId,
          project_id: currentProjectId,
          title: promise.title,
          owner: promise.owner || '',
          due_date: promise.dueDate || null,
          status: promise.status
        });
      } catch (e) {
        console.error('Failed to sync new promise to Lemma:', e);
      }
    }

    eventBus.emit(EVENTS.PROMISE_CREATED, { promise });
    refresh();
    return promise;
  }, [currentProjectId, activePodId, activeWorkspaceId, refresh]);

  const addDecision = useCallback(async (decisionData) => {
    const decision = {
      id: crypto.randomUUID(),
      projectId: currentProjectId,
      date: new Date().toISOString(),
      ...decisionData,
    };
    dataStore.saveDecision(decision);

    if (activePodId) {
      try {
        await lemmaClient.records.create('decisions', {
          id: decision.id,
          workspace_id: activeWorkspaceId,
          project_id: currentProjectId,
          title: decision.title,
          owner: decision.owner || decision.madeBy || '',
          date: decision.date,
          context: decision.context || ''
        });
      } catch (e) {
        console.error('Failed to sync new decision to Lemma:', e);
      }
    }

    eventBus.emit(EVENTS.DECISION_RECORDED, { decision });
    refresh();
    return decision;
  }, [currentProjectId, activePodId, activeWorkspaceId, refresh]);

  const addFact = useCallback(async (factData) => {
    const fact = {
      id: crypto.randomUUID(),
      projectId: currentProjectId,
      timestamp: new Date().toISOString(),
      ...factData
    };
    dataStore.saveFact(fact);
    refresh();
    return fact;
  }, [currentProjectId, refresh]);

  const addFinding = useCallback(async (findingData) => {
    const finding = {
      id: crypto.randomUUID(),
      projectId: currentProjectId,
      timestamp: new Date().toISOString(),
      ...findingData
    };
    dataStore.saveFinding(finding);
    refresh();
    return finding;
  }, [currentProjectId, refresh]);

  const getMissionBrief = useCallback(() => {
    if (!currentProject) return null;
    return generateMissionBrief(currentProject, tasks, drifts, risks);
  }, [currentProject, tasks, drifts, risks]);

  const getFailureSimulations = useCallback(() => {
    if (!currentProject) return [];
    return simulateFailures(currentProject, tasks);
  }, [currentProject, tasks]);

  const getPlan = useCallback(() => {
    if (!currentProject) return null;
    return planProject({ ...currentProject, tasks });
  }, [currentProject, tasks]);

  const applyRecovery = useCallback(async (recovery) => {
    // 1. Find corresponding drift
    const targetDrift = displayedDrifts.find(d => d.id === recovery.driftId);
    if (!targetDrift) return;

    if (activePodId) {
      try {
        // Resolve the drift on the real Lemma datastore
        await lemmaClient.records.update('drifts', targetDrift.id, { resolved: true });

        if (targetDrift.taskId) {
          const task = displayedTasks.find(t => t.id === targetDrift.taskId);
          const taskTitle = task ? task.title : 'Task';

          if (recovery.action.includes('Split') || recovery.action.includes('subtasks')) {
            // 1. Resolve parent task
            await lemmaClient.records.update('tasks', targetDrift.taskId, { 
              status: 'done',
              progress: 100
            });
            // 2. Spawn Subtask 1
            await lemmaClient.records.create('tasks', {
              id: crypto.randomUUID(),
              title: `${taskTitle} (Core API & Backend)`,
              status: 'in_progress',
              owner: 'Rahul Kumar',
              priority: 'high',
              progress: 20
            });
            // 3. Spawn Subtask 2
            await lemmaClient.records.create('tasks', {
              id: crypto.randomUUID(),
              title: `${taskTitle} (UI & Frontend Integration)`,
              status: 'todo',
              owner: 'Priya Patel',
              priority: 'medium',
              progress: 0
            });
          } else if (recovery.action.includes('Reassign')) {
            await lemmaClient.records.update('tasks', targetDrift.taskId, {
              owner: 'Aman Sharma',
              priority: 'high'
            });
          } else {
            await lemmaClient.records.update('tasks', targetDrift.taskId, {
              status: 'in_progress'
            });
          }
        }
      } catch (err) {
        console.error('Failed to apply recovery to Lemma:', err);
      }
    } else {
      // Local/mock fallback
      targetDrift.status = 'resolved';
      targetDrift.resolvedAt = new Date().toISOString();
      targetDrift.resolutionApplied = recovery.action;
      dataStore.saveDrift(targetDrift);

      if (targetDrift.taskId) {
        const task = dataStore.getTask(targetDrift.taskId);
        if (task) {
          if (recovery.action.includes('Reassign')) {
            task.owner = 'Aman Sharma';
            task.priority = 'high';
          } else {
            task.status = 'in_progress';
          }
          dataStore.saveTask(task);
        }
      }
    }

    // Emit events
    eventBus.emit(EVENTS.DRIFT_RESOLVED, { drift: targetDrift, resolution: recovery.action });
    eventBus.emit(EVENTS.RECOVERY_APPLIED, { recovery });
    refresh();
  }, [activePodId, displayedDrifts, displayedTasks, refresh]);

  const dismissDrift = useCallback(async (driftId, reason = 'Manually dismissed by user') => {
    const targetDrift = displayedDrifts.find(d => d.id === driftId);
    if (!targetDrift) return;

    if (activePodId) {
      try {
        await lemmaClient.records.update('drifts', driftId, { resolved: true });
      } catch (err) {
        console.error('Failed to resolve drift on Lemma:', err);
      }
    } else {
      // Local fallback
      targetDrift.status = 'resolved';
      targetDrift.resolvedAt = new Date().toISOString();
      targetDrift.resolutionApplied = reason;
      dataStore.saveDrift(targetDrift);
    }

    if (logBoardActivity) {
      await logBoardActivity('DRIFT_DISMISSED', `User dismissed execution drift "${targetDrift.title || 'General Drift'}" (Reason: ${reason}).`, { driftId });
    }

    eventBus.emit(EVENTS.DRIFT_RESOLVED, { drift: targetDrift, resolution: reason });
    refresh();
  }, [activePodId, displayedDrifts, refresh, logBoardActivity]);

  const updateRecommendationStatus = useCallback(async (recId, status, details = {}) => {
    let updatedRec = null;
    if (activePodId) {
      try {
        const r = await lemmaClient.records.get('recommendations', recId);
        if (r) {
          updatedRec = { ...r, status };
          await lemmaClient.records.update('recommendations', recId, { status });
        }
      } catch (err) {
        console.error('[ProjectContext] Failed to update recommendation status in Lemma:', err);
      }
    }

    const localRec = dataStore.data.recommendations.find(r => r.id === recId);
    if (localRec) {
      localRec.status = status;
      dataStore.saveRecommendation(localRec);
      updatedRec = localRec;
    }

    if (updatedRec) {
      const outcomeId = crypto.randomUUID();
      const outcomeRecord = {
        id: outcomeId,
        workspace_id: activeWorkspaceId,
        project_id: currentProjectId || '',
        recommendation_id: recId,
        status: status,
        approved_by: status === 'accepted' || status === 'completed' ? (details.actor || 'Team Lead') : '',
        rejected_by: status === 'rejected' ? (details.actor || 'Team Lead') : '',
        effectiveness: details.effectiveness || 'high',
        resolution_summary: details.resolutionSummary || `Recommendation status updated to ${status}.`,
        lessons_learned: details.lessonsLearned || 'Continuous delivery alignment.',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      dataStore.saveOutcome(outcomeRecord);
      if (activePodId) {
        try {
          await lemmaClient.records.create('outcomes', outcomeRecord);
        } catch (err) {
          console.error('[ProjectContext] Failed to create outcome in Lemma:', err);
        }
      }

      if (status === 'completed' || status === 'accepted') {
        const driftId = updatedRec.driftId || updatedRec.drift_id;
        if (driftId) {
          if (activePodId) {
            try {
              await lemmaClient.records.update('drifts', driftId, { resolved: true, actual_state: 'on_track' });
            } catch (err) {}
          }
          const localDrift = dataStore.data.drifts.find(d => d.id === driftId);
          if (localDrift) {
            localDrift.resolved = true;
            localDrift.status = 'resolved';
            dataStore.saveDrift(localDrift);
          }
        }
      }
    }

    refresh();
  }, [activePodId, activeWorkspaceId, currentProjectId, refresh]);

  const saveAIRouterConfig = useCallback(async (cfg) => {
    const dbRecord = {
      id: cfg.id || crypto.randomUUID(),
      workspace_id: activeWorkspaceId,
      routing_preference: cfg.routingPreference,
      feature_routing_json: JSON.stringify(cfg.featureRouting),
      provider_priorities_json: JSON.stringify(cfg.providerPriorities),
      updated_at: new Date().toISOString()
    };

    dataStore.saveAIRouterConfig({
      id: dbRecord.id,
      workspaceId: dbRecord.workspace_id,
      routingPreference: dbRecord.routing_preference,
      featureRouting: cfg.featureRouting,
      providerPriorities: cfg.providerPriorities
    });

    if (activePodId) {
      try {
        await lemmaClient.records.get('ai_router_config', dbRecord.id);
        await lemmaClient.records.update('ai_router_config', dbRecord.id, dbRecord);
      } catch {
        try {
          await lemmaClient.records.create('ai_router_config', dbRecord);
        } catch (err) {
          console.error('[ProjectContext] Failed to save AI router config to Lemma:', err);
        }
      }
    }

    setAiRouterConfig({
      id: dbRecord.id,
      workspaceId: dbRecord.workspace_id,
      routingPreference: dbRecord.routing_preference,
      featureRouting: cfg.featureRouting,
      providerPriorities: cfg.providerPriorities
    });

    refresh();
  }, [activePodId, activeWorkspaceId, refresh]);

  const revertAIRouterConfig = useCallback(() => {
    const lastSaved = dataStore.getAIRouterConfig(activeWorkspaceId);
    if (lastSaved) {
      setAiRouterConfig(lastSaved);
    } else {
      setAiRouterConfig({
        id: crypto.randomUUID(),
        workspaceId: activeWorkspaceId,
        routingPreference: 'balanced',
        featureRouting: {
          dashboard_summary: ['groq', 'gemini', 'local_mock'],
          drift_detection: ['groq', 'gemini', 'local_mock'],
          recommendations: ['gemini', 'groq', 'local_mock'],
          executive_reports: ['gemini', 'groq', 'local_mock'],
          brainstorm_analysis: ['groq', 'gemini', 'local_mock'],
          evidence_summaries: ['gemini', 'groq', 'local_mock'],
        },
        providerPriorities: ['gemini', 'groq', 'local_mock']
      });
    }
  }, [activeWorkspaceId]);

  const resetDemoData = useCallback(async () => {
    console.log('[DriftOS] Resetting demo data...');
    dataStore.reset();
    
    const defaultData = {
      name: 'HealthPulse AI',
      mode: 'hackathon',
      goal: 'Build an AI-powered health monitoring dashboard that tracks vitals, predicts health risks, and provides personalized recommendations.',
      description: 'A real-time health monitoring platform using AI to detect anomalies in vital signs and provide early warnings. Built for the Google Health AI Hackathon.',
    };
    const newProj = createProject(defaultData);

    if (activePodId) {
      try {
        const tablesToClear = ['tasks', 'drifts', 'promises', 'decisions', 'evidence_signals', 'facts', 'findings', 'recommendations', 'outcomes', 'ai_router_config'];
        for (const tableName of tablesToClear) {
          try {
            const res = await lemmaClient.records.list({ podId: activePodId, tableName });
            const items = res?.items || res || [];
            for (const item of items) {
              await lemmaClient.records.delete(tableName, item.id);
            }
          } catch (err) {
            console.error(`[DriftOS] Failed to clear Lemma table ${tableName}:`, err);
          }
        }
      } catch (err) {
        console.error('[DriftOS] Failed to clear Lemma database during reset:', err);
      }
    }

    setProjects(dataStore.getProjects());
    if (newProj) {
      selectProject(newProj.id);
    }
    setDemoState('idle');
    refresh();
  }, [activePodId, selectProject, refresh, createProject]);

  const startDemoData = useCallback(async () => {
    console.log('[DriftOS] Starting demo: Seeding healthy state...');
    await resetDemoData();

    if (activePodId) {
      try {
        const demoTasks = [
          { id: 't1', title: 'Setup landing page analytics', status: 'done', owner: 'Priya Patel' },
          { id: 't2', title: 'Design system & token architecture', status: 'done', owner: 'Neha Singh' },
          { id: 't3', title: 'Database schema design', status: 'done', owner: 'Rahul Kumar' },
          { id: 't4', title: 'Payment & subscription system', status: 'in_progress', owner: 'Rahul Kumar' },
          { id: 't5', title: 'AI anomaly detection model', status: 'todo', owner: 'Aman Sharma' }
        ];

        for (const t of demoTasks) {
          await lemmaClient.records.create('tasks', {
            id: t.id,
            title: t.title,
            description: 'Demo task for live presentation',
            status: t.status,
            owner: t.owner,
            workspace_id: activeWorkspaceId,
            project_id: currentProjectId
          });
        }

        const demoPromises = [
          { id: 'p1', title: 'Complete vitals dashboard with charts', owner: 'Priya Patel', status: 'pending' },
          { id: 'p2', title: 'Finalize AI model output format', owner: 'Aman Sharma', status: 'pending' },
          { id: 'p3', title: 'API documentation complete', owner: 'Rahul Kumar', status: 'kept' }
        ];

        for (const p of demoPromises) {
          await lemmaClient.records.create('promises', {
            id: p.id,
            workspace_id: activeWorkspaceId,
            project_id: currentProjectId,
            title: p.title,
            owner: p.owner,
            status: p.status
          });
        }

        const demoDecisions = [
          { id: 'd1', title: 'Use React instead of Vue', owner: 'Aman Sharma', context: 'Framework selection for frontend' },
          { id: 'd2', title: 'Use dark theme as primary', owner: 'Neha Singh', context: 'Design direction' }
        ];

        for (const d of demoDecisions) {
          await lemmaClient.records.create('decisions', {
            id: d.id,
            workspace_id: activeWorkspaceId,
            project_id: currentProjectId,
            title: d.title,
            owner: d.owner,
            date: new Date().toISOString(),
            context: d.context
          });
        }

        const demoActivities = [
          { id: 'a1', type: 'commit', title: 'feat: initial project setup', author: 'Aman Sharma', repo: 'healthpulse-ai', branch: 'main' },
          { id: 'a2', type: 'commit', title: 'feat: design system tokens', author: 'Neha Singh', repo: 'healthpulse-ai', branch: 'feat/design-system' },
          { id: 'a3', type: 'pr', title: 'PR #1: Database schema', author: 'Rahul Kumar', repo: 'healthpulse-ai', branch: 'feat/db-schema', status: 'merged' }
        ];

        for (const act of demoActivities) {
          await lemmaClient.records.create('evidence_signals', {
            id: act.id,
            workspace_id: activeWorkspaceId,
            project_id: currentProjectId,
            evidence_source: 'github',
            evidence_type: act.type,
            title: act.title,
            actor: act.author,
            occurred_at: new Date().toISOString(),
            metadata: JSON.stringify({
              repo: act.repo || null,
              branch: act.branch || null,
              status: act.status || null,
            }),
            verified: true
          });
        }

        // Seed live facts
        const demoFacts = [
          { id: 'f1', title: 'Critical Task Blocked Status', content: "Task 'Push notification system' is currently marked as BLOCKED.", source: 'Jira Update', severity: 'high' },
          { id: 'f2', title: 'Git Commit Velocity Decrease', content: 'Daily commit frequency on main branch dropped from 8 to 2 commits/day.', source: 'GitHub Webhook', severity: 'medium' }
        ];

        for (const fact of demoFacts) {
          await lemmaClient.records.create('facts', {
            id: fact.id,
            workspace_id: activeWorkspaceId,
            project_id: currentProjectId,
            title: fact.title,
            content: fact.content,
            source: fact.source,
            severity: fact.severity,
            occurred_at: new Date().toISOString()
          });
        }

        // Seed live findings
        const demoFindings = [
          { id: 'fd1', title: 'Dependency Block Warning', content: 'Push notification system backend blocked by anomaly detection engine output finalizing delay.', category: 'delivery', confidence: 95 }
        ];

        for (const finding of demoFindings) {
          await lemmaClient.records.create('findings', {
            id: finding.id,
            workspace_id: activeWorkspaceId,
            project_id: currentProjectId,
            title: finding.title,
            content: finding.content,
            category: finding.category,
            confidence: finding.confidence,
            occurred_at: new Date().toISOString()
          });
        }

        // Seed live recommendations
        const demoRecs = [
          {
            id: 'r1',
            workspace_id: activeWorkspaceId,
            project_id: currentProjectId,
            drift_id: 'fd1',
            title: 'Reassign Notification Pipeline',
            action: 'Temporarily delegate push notifications to Rahul Kumar to unblock Priya Patel.',
            impact_estimate: 'Reduces dependency path by 2 days.',
            owner: 'Rahul Kumar',
            status: 'pending',
            created_at: new Date().toISOString()
          }
        ];

        for (const r of demoRecs) {
          await lemmaClient.records.create('recommendations', r);
        }
      } catch (err) {
        console.error('[DriftOS] Failed to seed Lemma database for demo:', err);
      }
    }

    setDemoState('playing');
    refresh();
  }, [activePodId, resetDemoData, refresh, activeWorkspaceId, currentProjectId]);

  const value = {
    projects: workspaceProjects,
    currentProject,
    currentProjectId,
    tasks: displayedTasks,
    drifts: displayedDrifts,
    risks,
    recoveries,
    promises: displayedPromises,
    decisions: displayedDecisions,
    activities: displayedActivities,
    facts: displayedFacts,
    findings: displayedFindings,
    recommendations: displayedRecommendations,
    outcomes: displayedOutcomes,
    aiRouterConfig: displayedAIRouterConfig,
    aiRoutingLogs: displayedAiRoutingLogs,
    updateRecommendationStatus,
    saveAIRouterConfig,
    revertAIRouterConfig,
    healthScore,
    confidence,
    isAnalyzing,
    demoState,
    setDemoState,
    selectProject,
    createProject,
    deleteProject,
    updateTaskStatus,
    addTask,
    addPromise,
    addDecision,
    addFact,
    addFinding,
    getMissionBrief,
    getFailureSimulations,
    getPlan,
    refresh,
    applyRecovery,
    resetDemoData,
    startDemoData,
    tasksLiveStatus,
    driftsLiveStatus,
    lemmaConnectionStatus,
    lemmaLatency,
    syncRate,
    heartbeatActive,
    logBoardActivity,
    dismissDrift,
    demoMode,
    setDemoMode,
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) throw new Error('useProject must be used within ProjectProvider');
  return context;
}

export default ProjectContext;
