/**
 * Centralized Connected Enterprise Mock Data System for DriftOS
 * Populates 10 workspaces, 50 projects, and hundreds of interconnected items.
 */

const WORKSPACES = [
  { id: 'ws-healthpulse', name: 'HealthPulse AI', slug: 'healthpulse', owner: 'Aman Sharma', teamSize: 8, projectCount: 8, health: 94, activity: '5m ago', env: 'Production' },
  { id: 'ws-driftos', name: 'DriftOS Core', slug: 'driftos', owner: 'Jordan Rivera', teamSize: 12, projectCount: 5, health: 97, activity: 'Just now', env: 'Staging' },
  { id: 'ws-retail', name: 'Retail Analytics', slug: 'retail', owner: 'Sarah Wilson', teamSize: 6, projectCount: 4, health: 88, activity: '2h ago', env: 'Production' },
  { id: 'ws-fintech', name: 'FinTech Platform', slug: 'fintech', owner: 'Alex Chen', teamSize: 15, projectCount: 6, health: 91, activity: '10m ago', env: 'Production' },
  { id: 'ws-robotics', name: 'Autonomous Robotics', slug: 'robotics', owner: 'Tom Anderson', teamSize: 4, projectCount: 3, health: 79, activity: '1d ago', env: 'Development' },
  { id: 'ws-visionos', name: 'VisionOS Research', slug: 'visionos', owner: 'You', teamSize: 1, projectCount: 2, health: 100, activity: '3h ago', env: 'Sandbox' },
  { id: 'ws-factory', name: 'Smart Factory', slug: 'smart-factory', owner: 'Lisa Davis', teamSize: 9, projectCount: 4, health: 85, activity: '4h ago', env: 'Production' },
  { id: 'ws-medical', name: 'Medical AI', slug: 'medical-ai', owner: 'Priya Patel', teamSize: 11, projectCount: 5, health: 95, activity: '12m ago', env: 'Production' },
  { id: 'ws-climate', name: 'Climate Intelligence', slug: 'climate', owner: 'Sam Taylor', teamSize: 7, projectCount: 3, health: 82, activity: '3d ago', env: 'Staging' },
  { id: 'ws-document', name: 'Document AI', slug: 'document-ai', owner: 'Chris Park', teamSize: 5, projectCount: 4, health: 89, activity: '30m ago', env: 'Production' }
];

const PROJECTS_BY_WORKSPACE = {
  'ws-healthpulse': [
    { id: 'p-hp-dash', name: 'HealthPulse Dashboard', mode: 'hackathon', goal: 'Build an AI-powered health monitoring dashboard that tracks vitals, predicts health risks, and provides personalized recommendations.', health: 92, progress: 80, priority: 'critical', owner: 'Aman Sharma', risk: 'low', aiScore: 94 },
    { id: 'p-hp-vitals', name: 'Vitals Engine', mode: 'project', goal: 'Real-time telemetry stream processing engine for consumer medical wearables.', health: 95, progress: 70, priority: 'high', owner: 'Rahul Kumar', risk: 'medium', aiScore: 91 },
    { id: 'p-hp-pred', name: 'Prediction API', mode: 'project', goal: 'Deploy risk forecasting models with less than 20ms p99 latency.', health: 87, progress: 60, priority: 'high', owner: 'Aman Sharma', risk: 'medium', aiScore: 89 },
    { id: 'p-hp-mobile', name: 'Patient Mobile App', mode: 'project', goal: 'Develop cross-platform Flutter app for health notifications and alerts.', health: 74, progress: 45, priority: 'critical', owner: 'Priya Patel', risk: 'high', aiScore: 78 },
    { id: 'p-hp-analytics', name: 'Analytics Portal', mode: 'project', goal: 'Build clinical visualization dashboard for healthcare professionals.', health: 89, progress: 90, priority: 'medium', owner: 'Neha Singh', risk: 'low', aiScore: 92 },
    { id: 'p-hp-notif', name: 'Notification Service', mode: 'project', goal: 'Highly resilient SMS/Push alerting router with Twilio integration.', health: 65, progress: 50, priority: 'high', owner: 'Rahul Kumar', risk: 'high', aiScore: 68 },
    { id: 'p-hp-admin', name: 'Admin Console', mode: 'project', goal: 'Internal system health monitoring and role permission controls.', health: 98, progress: 95, priority: 'low', owner: 'Aman Sharma', risk: 'low', aiScore: 97 },
    { id: 'p-hp-ml', name: 'ML Pipeline', mode: 'project', goal: 'Continuous retraining loops for health anomaly patterns.', health: 82, progress: 30, priority: 'medium', owner: 'Rahul Kumar', risk: 'medium', aiScore: 84 }
  ],
  'ws-driftos': [
    { id: 'p-do-engine', name: 'Execution Engine', mode: 'startup', goal: 'Build a low-latency execution intelligence and state-tracking daemon.', health: 96, progress: 85, priority: 'critical', owner: 'Jordan Rivera', risk: 'low', aiScore: 97 },
    { id: 'p-do-telemetry', name: 'Telemetry Collector', mode: 'project', goal: 'Event ingest pipeline tracking Git commits, Jira updates, Slack telemetry.', health: 94, progress: 75, priority: 'high', owner: 'Sam Taylor', risk: 'low', aiScore: 95 },
    { id: 'p-do-dash', name: 'Web Dashboard', mode: 'startup', goal: 'Enterprise visual console mapping projects, anomalies, and recovery center.', health: 91, progress: 65, priority: 'critical', owner: 'Maya Johnson', risk: 'medium', aiScore: 92 },
    { id: 'p-do-agents', name: 'AI Agents', mode: 'project', goal: 'Autonomous failure recovery recommenders and code-patch synthesizers.', health: 88, progress: 40, priority: 'high', owner: 'Jordan Rivera', risk: 'high', aiScore: 90 },
    { id: 'p-do-cli', name: 'CLI Tool', mode: 'personal', goal: 'Build the lightweight drift CLI for local telemetry capture.', health: 100, progress: 90, priority: 'medium', owner: 'Chris Park', risk: 'low', aiScore: 99 }
  ]
};

// Auto-generate generic projects for other workspaces to make sure every workspace is fully populated
WORKSPACES.forEach(ws => {
  if (!PROJECTS_BY_WORKSPACE[ws.id]) {
    PROJECTS_BY_WORKSPACE[ws.id] = [
      { id: `p-${ws.slug}-main`, name: `${ws.name} Core`, mode: 'project', goal: `Primary deliverable for ${ws.name} systems.`, health: Math.floor(Math.random() * 25) + 75, progress: 40 + Math.floor(Math.random() * 50), priority: 'high', owner: ws.owner, risk: 'low', aiScore: 85 + Math.floor(Math.random() * 12) },
      { id: `p-${ws.slug}-sub`, name: `${ws.name} Analytics`, mode: 'project', goal: `Telemetry, logging and insight reports for ${ws.name}.`, health: Math.floor(Math.random() * 25) + 75, progress: 30 + Math.floor(Math.random() * 50), priority: 'medium', owner: ws.owner, risk: 'medium', aiScore: 80 + Math.floor(Math.random() * 15) }
    ];
  }
});

// Flat array of all projects
const ALL_PROJECTS = [];
Object.entries(PROJECTS_BY_WORKSPACE).forEach(([wsId, projs]) => {
  projs.forEach(p => {
    ALL_PROJECTS.push({
      ...p,
      workspaceId: wsId,
      description: `${p.name} - Enterprise project focused on execution quality and SLA fulfillment.`,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
      tags: ['Enterprise', 'AI', 'Lemma-powered'],
      team: [
        { id: 'aman', name: 'Aman Sharma', role: 'Full-Stack Lead', avatar: '🧑‍💻' },
        { id: 'priya', name: 'Priya Patel', role: 'Frontend Engineer', avatar: '👩‍💻' },
        { id: 'rahul', name: 'Rahul Kumar', role: 'Backend Engineer', avatar: '👨‍💻' },
        { id: 'neha', name: 'Neha Singh', role: 'UI/UX Designer', avatar: '🎨' }
      ]
    });
  });
});

// Generate Tasks (approx. 200 tasks total, fully connected)
const ALL_TASKS = [];
const ALL_PROMISES = [];
const ALL_DECISIONS = [];
const ALL_DRIFTS = [];
const ALL_RECOMMENDATIONS = [];
const ALL_FINDINGS = [];
const ALL_ACTIVITIES = [];

ALL_PROJECTS.forEach(proj => {
  const pId = proj.id;
  const wsId = proj.workspaceId;

  // 1. Tasks
  const taskTitles = [
    { title: 'Initialize database connection pool', status: 'done', priority: 'high', owner: 'Rahul Kumar' },
    { title: 'Draft system architecture specs', status: 'done', priority: 'high', owner: proj.owner },
    { title: 'Design user onboarding flow', status: 'done', priority: 'medium', owner: 'Neha Singh' },
    { title: 'Build telemetry collection daemon', status: 'in_progress', priority: 'critical', owner: 'Aman Sharma' },
    { title: 'Configure Redis cache clusters', status: 'in_progress', priority: 'high', owner: 'Rahul Kumar' },
    { title: 'Implement JWT session handling', status: 'review', priority: 'medium', owner: 'Rahul Kumar' },
    { title: 'Write unit tests for core controllers', status: 'todo', priority: 'medium', owner: 'Priya Patel' },
    { title: 'Set up CDN and static assets hosting', status: 'todo', priority: 'low', owner: 'Priya Patel' },
    { title: 'Configure deployment pipelines', status: 'blocked', priority: 'high', owner: 'Aman Sharma', blockedReason: 'OAuth app secrets not loaded in staging environment' }
  ];

  taskTitles.forEach((t, index) => {
    ALL_TASKS.push({
      id: `t-${pId}-${index}`,
      projectId: pId,
      workspaceId: wsId,
      title: t.title,
      status: t.status,
      priority: t.priority,
      owner: t.owner,
      dueDate: new Date(Date.now() + (5 + index) * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: t.status === 'done' ? new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() : null,
      blockedBy: t.status === 'blocked' ? `t-${pId}-3` : null,
      blockedReason: t.blockedReason || null,
      tags: ['v2', 'sprint-1']
    });
  });

  // 2. Promises (Interconnected)
  const promiseTitles = [
    { title: 'Complete database scaling docs by Friday', owner: 'Rahul Kumar', status: 'pending' },
    { title: 'Deploy live telemetry service MVP', owner: 'Aman Sharma', status: 'broken' },
    { title: 'Draft landing page design layouts', owner: 'Neha Singh', status: 'kept' }
  ];

  promiseTitles.forEach((p, index) => {
    ALL_PROMISES.push({
      id: `prom-${pId}-${index}`,
      projectId: pId,
      workspaceId: wsId,
      title: p.title,
      owner: p.owner,
      status: p.status,
      dueDate: new Date(Date.now() + (index === 1 ? -1 : 3) * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      context: `${p.owner} committed during team standup to keep sprint velocity.`,
      linkedTaskId: `t-${pId}-${index + 3}`
    });
  });

  // 3. Decisions
  const decisionTitles = [
    { title: 'Migrate core API to Rust for memory safety', category: 'architecture', reasoning: 'High-frequency logging requirements caused Node.js event-loop delays. Rust provides predictable latency.' },
    { title: 'Adopt TailwindCSS for rapid layout styling', category: 'technology', reasoning: 'Saves dev time during active prototyping cycles.' }
  ];

  decisionTitles.forEach((d, index) => {
    ALL_DECISIONS.push({
      id: `dec-${pId}-${index}`,
      projectId: pId,
      workspaceId: wsId,
      title: d.title,
      category: d.category,
      reasoning: d.reasoning,
      context: 'Sprint architectural review meeting.',
      madeBy: proj.owner,
      date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    });
  });

  // 4. Drifts
  const driftEngines = [
    { title: 'Deployment Pipeline Blockage', category: 'delivery', severity: 'high', explanation: 'Staging secrets are missing, blocking all automated preview deployments for the frontend.' },
    { title: 'API Sync Latency Increase', category: 'technical', severity: 'medium', explanation: 'Database index degradation is causing write delays on high-volume telemetry ingestion.' }
  ];

  driftEngines.forEach((dr, index) => {
    const driftId = `drift-${pId}-${index}`;
    ALL_DRIFTS.push({
      id: driftId,
      projectId: pId,
      workspaceId: wsId,
      title: dr.title,
      category: dr.category,
      severity: dr.severity,
      explanation: dr.explanation,
      confidence: 94,
      status: 'active',
      occurred_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      evidence: `Git commit failed auto-deploy check. Latency check reported >45ms write response.`
    });

    // 5. Connected Recommendations / Recovery plans
    ALL_RECOMMENDATIONS.push({
      id: `rec-${pId}-${index}`,
      projectId: pId,
      workspaceId: wsId,
      drift_id: driftId,
      title: index === 0 ? 'Inject Staging Secrets' : 'Rebuild DB Primary Indexes',
      action: index === 0 ? 'Authorize Secret Manager OAuth keys in Github Actions settings.' : 'Run migrations to rebuild composite indexes on the events table.',
      impact_estimate: index === 0 ? 'Unblocks preview deploy pipeline immediately.' : 'Reduces query write latency from 45ms to 8ms.',
      owner: index === 0 ? 'Aman Sharma' : 'Rahul Kumar',
      status: 'pending',
      created_at: new Date().toISOString()
    });
  });

  // 6. Activities (Commits, PRs, Meetings)
  const actItems = [
    { type: 'commit', title: 'feat: add telemetry logging core hooks', author: 'Aman Sharma', repo: 'driftos-core' },
    { type: 'pr', title: 'PR #12: Configure Redis Cache Policies', author: 'Rahul Kumar', status: 'merged' },
    { type: 'meeting', title: 'Weekly architecture sync & drift analysis', author: 'Team' }
  ];

  actItems.forEach((act, index) => {
    ALL_ACTIVITIES.push({
      id: `act-${pId}-${index}`,
      projectId: pId,
      workspaceId: wsId,
      evidence_source: act.type === 'commit' || act.type === 'pr' ? 'github' : 'slack',
      evidence_type: act.type,
      title: act.title,
      actor: act.author,
      occurred_at: new Date(Date.now() - index * 60 * 60 * 1000).toISOString(),
      metadata: JSON.stringify({
        repo: act.repo || null,
        status: act.status || null,
        duration: act.type === 'meeting' ? '45m' : null
      }),
      verified: true
    });
  });
});

export const richMockData = {
  workspaces: WORKSPACES,
  projects: ALL_PROJECTS,
  tasks: ALL_TASKS,
  promises: ALL_PROMISES,
  decisions: ALL_DECISIONS,
  drifts: ALL_DRIFTS,
  recommendations: ALL_RECOMMENDATIONS,
  activities: ALL_ACTIVITIES
};
