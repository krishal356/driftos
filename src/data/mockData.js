/**
 * Mock Data Generator for DriftOS Demo
 * 
 * Generates realistic project data for each mode.
 * The Hackathon mode is the primary demo showcase.
 */

const TEAM_MEMBERS = {
  hackathon: [
    { id: 'aman', name: 'Aman Sharma', role: 'Full-Stack Lead', avatar: '🧑‍💻' },
    { id: 'priya', name: 'Priya Patel', role: 'Frontend Engineer', avatar: '👩‍💻' },
    { id: 'rahul', name: 'Rahul Kumar', role: 'Backend Engineer', avatar: '👨‍💻' },
    { id: 'neha', name: 'Neha Singh', role: 'UI/UX Designer', avatar: '🎨' },
  ],
  startup: [
    { id: 'alex', name: 'Alex Chen', role: 'CEO / Product', avatar: '🚀' },
    { id: 'jordan', name: 'Jordan Rivera', role: 'CTO', avatar: '⚡' },
    { id: 'sam', name: 'Sam Taylor', role: 'Engineering Lead', avatar: '🛠️' },
    { id: 'maya', name: 'Maya Johnson', role: 'Design Lead', avatar: '🎨' },
    { id: 'chris', name: 'Chris Park', role: 'Growth', avatar: '📈' },
  ],
  project: [
    { id: 'dev1', name: 'Sarah Wilson', role: 'Senior Developer', avatar: '👩‍💻' },
    { id: 'dev2', name: 'Mike Brown', role: 'Developer', avatar: '👨‍💻' },
    { id: 'pm', name: 'Lisa Davis', role: 'Project Manager', avatar: '📋' },
    { id: 'qa', name: 'Tom Anderson', role: 'QA Engineer', avatar: '🔍' },
  ],
  personal: [
    { id: 'me', name: 'You', role: 'Builder', avatar: '💪' },
  ],
};

function hoursFromNow(h) {
  return new Date(Date.now() + h * 60 * 60 * 1000).toISOString();
}

function hoursAgo(h) {
  return new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
}

function daysFromNow(d) {
  return new Date(Date.now() + d * 24 * 60 * 60 * 1000).toISOString();
}

function daysAgo(d) {
  return new Date(Date.now() - d * 24 * 60 * 60 * 1000).toISOString();
}

export function generateHackathonProject() {
  const projectId = 'proj-hackathon-demo';
  
  const project = {
    id: projectId,
    name: 'HealthPulse AI',
    mode: 'hackathon',
    goal: 'Build an AI-powered health monitoring dashboard that tracks vitals, predicts health risks, and provides personalized recommendations.',
    description: 'A real-time health monitoring platform using AI to detect anomalies in vital signs and provide early warnings. Built for the Google Health AI Hackathon.',
    deadline: hoursFromNow(22),
    createdAt: hoursAgo(26),
    team: TEAM_MEMBERS.hackathon,
    originalTaskCount: 16,
    tags: ['AI', 'Health', 'Dashboard', 'PWA'],
  };

  const tasks = [
    // Done
    { id: 't1', projectId, title: 'Project setup & repo initialization', status: 'done', priority: 'high', owner: 'Aman Sharma', dueDate: hoursAgo(24), createdAt: hoursAgo(26), completedAt: hoursAgo(24), tags: ['setup'] },
    { id: 't2', projectId, title: 'Design system & color palette', status: 'done', priority: 'high', owner: 'Neha Singh', dueDate: hoursAgo(22), createdAt: hoursAgo(26), completedAt: hoursAgo(21), tags: ['design'] },
    { id: 't3', projectId, title: 'Database schema design', status: 'done', priority: 'high', owner: 'Rahul Kumar', dueDate: hoursAgo(22), createdAt: hoursAgo(26), completedAt: hoursAgo(22), tags: ['backend'] },
    { id: 't4', projectId, title: 'API endpoint structure', status: 'done', priority: 'high', owner: 'Rahul Kumar', dueDate: hoursAgo(20), createdAt: hoursAgo(24), completedAt: hoursAgo(19), tags: ['backend'] },
    { id: 't5', projectId, title: 'Landing page & onboarding flow', status: 'done', priority: 'medium', owner: 'Priya Patel', dueDate: hoursAgo(18), createdAt: hoursAgo(24), completedAt: hoursAgo(17), tags: ['frontend'] },

    // In Progress
    { id: 't6', projectId, title: 'Real-time vitals dashboard', status: 'in_progress', priority: 'critical', owner: 'Priya Patel', dueDate: hoursFromNow(4), createdAt: hoursAgo(18), tags: ['frontend', 'core'] },
    { id: 't7', projectId, title: 'AI anomaly detection engine', status: 'in_progress', priority: 'critical', owner: 'Aman Sharma', dueDate: hoursFromNow(6), createdAt: hoursAgo(16), tags: ['ai', 'core'] },
    { id: 't8', projectId, title: 'Health risk prediction model', status: 'in_progress', priority: 'high', owner: 'Aman Sharma', dueDate: hoursFromNow(10), createdAt: hoursAgo(12), tags: ['ai'] },

    // Review
    { id: 't9', projectId, title: 'User authentication flow', status: 'review', priority: 'medium', owner: 'Rahul Kumar', dueDate: hoursAgo(2), createdAt: hoursAgo(14), tags: ['backend', 'auth'] },

    // Blocked
    { id: 't10', projectId, title: 'Push notification system', status: 'blocked', priority: 'high', owner: 'Rahul Kumar', dueDate: hoursFromNow(8), createdAt: hoursAgo(10), blockedBy: 'AI anomaly detection engine', blockedReason: 'Requires anomaly detection output format to be finalized', tags: ['backend', 'notifications'] },
    { id: 't11', projectId, title: 'Health report PDF export', status: 'blocked', priority: 'medium', owner: 'Priya Patel', dueDate: hoursFromNow(14), createdAt: hoursAgo(8), blockedBy: 'Health risk prediction model', blockedReason: 'Needs prediction model output to generate reports', tags: ['frontend', 'export'] },

    // Todo
    { id: 't12', projectId, title: 'Responsive mobile layout', status: 'todo', priority: 'high', owner: 'Neha Singh', dueDate: hoursFromNow(12), createdAt: hoursAgo(6), tags: ['design', 'mobile'] },
    { id: 't13', projectId, title: 'Demo video recording', status: 'todo', priority: 'critical', owner: 'Aman Sharma', dueDate: hoursFromNow(20), createdAt: hoursAgo(4), tags: ['demo'] },
    { id: 't14', projectId, title: 'Performance optimization', status: 'todo', priority: 'medium', owner: 'Priya Patel', dueDate: hoursFromNow(16), createdAt: hoursAgo(4), tags: ['performance'] },

    // Backlog
    { id: 't15', projectId, title: 'Wearable device integration', status: 'backlog', priority: 'low', owner: 'Rahul Kumar', dueDate: hoursFromNow(20), createdAt: hoursAgo(2), tags: ['integration'] },
    { id: 't16', projectId, title: 'Social sharing features', status: 'backlog', priority: 'low', owner: 'Neha Singh', dueDate: hoursFromNow(20), createdAt: hoursAgo(1), tags: ['social'] },

    // Extra tasks (scope creep)
    { id: 't17', projectId, title: 'Dark mode toggle', status: 'todo', priority: 'low', owner: 'Priya Patel', dueDate: hoursFromNow(18), createdAt: hoursAgo(3), tags: ['frontend'] },
    { id: 't18', projectId, title: 'Multi-language support', status: 'backlog', priority: 'low', owner: 'Neha Singh', dueDate: hoursFromNow(20), createdAt: hoursAgo(1), tags: ['i18n'] },
  ];

  const promises = [
    { id: 'prom1', projectId, title: 'Complete vitals dashboard with charts', owner: 'Priya Patel', dueDate: hoursFromNow(4), createdAt: hoursAgo(12), status: 'pending', context: 'Team standup — Priya committed to finishing the real-time charts by EOD' },
    { id: 'prom2', projectId, title: 'Finalize AI model output format', owner: 'Aman Sharma', dueDate: hoursAgo(2), createdAt: hoursAgo(14), status: 'broken', context: 'Aman promised to have the anomaly detection output schema ready — still in progress' },
    { id: 'prom3', projectId, title: 'API documentation complete', owner: 'Rahul Kumar', dueDate: hoursAgo(6), createdAt: hoursAgo(18), status: 'kept', context: 'Rahul delivered API docs ahead of schedule' },
    { id: 'prom4', projectId, title: 'Design handoff for mobile layouts', owner: 'Neha Singh', dueDate: hoursFromNow(6), createdAt: hoursAgo(8), status: 'pending', context: 'Neha agreed to provide mobile mockups before the frontend sprint' },
    { id: 'prom5', projectId, title: 'Set up CI/CD pipeline', owner: 'Aman Sharma', dueDate: hoursAgo(10), createdAt: hoursAgo(20), status: 'broken', context: 'Aman said he would configure GitHub Actions — deprioritized in favor of AI work' },
  ];

  const decisions = [
    { id: 'dec1', projectId, title: 'Use React instead of Vue', context: 'Framework selection for frontend', reasoning: 'Team has more React experience. React ecosystem has better health dashboard libraries. Faster prototyping for hackathon timeline.', date: hoursAgo(26), madeBy: 'Aman Sharma', category: 'technology' },
    { id: 'dec2', projectId, title: 'Mock AI models instead of training real ones', context: 'AI implementation approach', reasoning: 'Training real ML models requires too much time and data. Mock models with realistic outputs let us focus on UX and demo flow.', date: hoursAgo(24), madeBy: 'Aman Sharma', category: 'architecture' },
    { id: 'dec3', projectId, title: 'Skip wearable integration for MVP', context: 'Scope management', reasoning: 'Wearable APIs require hardware. Demo will use simulated data. Can show integration points without actual hardware.', date: hoursAgo(20), madeBy: 'Team', category: 'scope' },
    { id: 'dec4', projectId, title: 'Use dark theme as primary', context: 'Design direction', reasoning: 'Health dashboards look more professional in dark mode. Reduces eye strain for monitoring. Aligns with modern health app aesthetics.', date: hoursAgo(22), madeBy: 'Neha Singh', category: 'design' },
    { id: 'dec5', projectId, title: 'Firebase for auth, Supabase for data', context: 'Backend services', reasoning: 'Firebase has the best auth UX for hackathons. Supabase gives us real-time subscriptions for vitals dashboard. Both have generous free tiers.', date: hoursAgo(24), madeBy: 'Rahul Kumar', category: 'technology' },
  ];

  const activities = [
    { id: 'act1', projectId, type: 'commit', title: 'feat: initial project setup', author: 'Aman Sharma', timestamp: hoursAgo(24), repo: 'healthpulse-ai', branch: 'main', files: 12 },
    { id: 'act2', projectId, type: 'commit', title: 'feat: design system tokens', author: 'Neha Singh', timestamp: hoursAgo(22), repo: 'healthpulse-ai', branch: 'feat/design-system', files: 8 },
    { id: 'act3', projectId, type: 'pr', title: 'PR #1: Database schema', author: 'Rahul Kumar', timestamp: hoursAgo(20), repo: 'healthpulse-ai', branch: 'feat/db-schema', status: 'merged', reviewers: ['Aman Sharma'] },
    { id: 'act4', projectId, type: 'commit', title: 'feat: API routes and controllers', author: 'Rahul Kumar', timestamp: hoursAgo(18), repo: 'healthpulse-ai', branch: 'feat/api', files: 15 },
    { id: 'act5', projectId, type: 'pr', title: 'PR #2: Landing page', author: 'Priya Patel', timestamp: hoursAgo(16), repo: 'healthpulse-ai', branch: 'feat/landing', status: 'merged', reviewers: ['Neha Singh'] },
    { id: 'act6', projectId, type: 'commit', title: 'feat: vitals chart components', author: 'Priya Patel', timestamp: hoursAgo(8), repo: 'healthpulse-ai', branch: 'feat/dashboard', files: 6 },
    { id: 'act7', projectId, type: 'commit', title: 'wip: anomaly detection service', author: 'Aman Sharma', timestamp: hoursAgo(4), repo: 'healthpulse-ai', branch: 'feat/ai-engine', files: 4 },
    { id: 'act8', projectId, type: 'issue', title: 'Bug: Chart rendering lag on mobile', author: 'Neha Singh', timestamp: hoursAgo(3), repo: 'healthpulse-ai', status: 'open' },
    { id: 'act9', projectId, type: 'pr', title: 'PR #3: Auth flow', author: 'Rahul Kumar', timestamp: hoursAgo(2), repo: 'healthpulse-ai', branch: 'feat/auth', status: 'review', reviewers: ['Aman Sharma'] },
    { id: 'act10', projectId, type: 'deploy', title: 'Preview deployment', author: 'Aman Sharma', timestamp: hoursAgo(6), environment: 'preview', status: 'success' },
  ];

  return { project, tasks, promises, decisions, activities };
}

export function generateStartupProject() {
  const projectId = 'proj-startup-demo';
  
  const project = {
    id: projectId,
    name: 'Nexus Launch',
    mode: 'startup',
    goal: 'Launch the Nexus platform MVP, close seed round, and onboard first 100 users within 90 days.',
    description: 'B2B SaaS platform for team collaboration. Targeting Series A within 12 months.',
    deadline: daysFromNow(45),
    createdAt: daysAgo(45),
    team: TEAM_MEMBERS.startup,
    originalTaskCount: 12,
    tags: ['SaaS', 'B2B', 'Launch'],
  };

  const tasks = [
    { id: 'st1', projectId, title: 'Core platform architecture', status: 'done', priority: 'critical', owner: 'Jordan Rivera', dueDate: daysAgo(30), createdAt: daysAgo(45), completedAt: daysAgo(28), tags: ['engineering'] },
    { id: 'st2', projectId, title: 'User authentication & onboarding', status: 'done', priority: 'high', owner: 'Sam Taylor', dueDate: daysAgo(20), createdAt: daysAgo(40), completedAt: daysAgo(18), tags: ['engineering'] },
    { id: 'st3', projectId, title: 'Investor pitch deck v3', status: 'done', priority: 'critical', owner: 'Alex Chen', dueDate: daysAgo(15), createdAt: daysAgo(35), completedAt: daysAgo(14), tags: ['fundraising'] },
    { id: 'st4', projectId, title: 'Landing page & marketing site', status: 'done', priority: 'high', owner: 'Maya Johnson', dueDate: daysAgo(10), createdAt: daysAgo(30), completedAt: daysAgo(9), tags: ['marketing'] },
    { id: 'st5', projectId, title: 'Real-time collaboration engine', status: 'in_progress', priority: 'critical', owner: 'Jordan Rivera', dueDate: daysFromNow(5), createdAt: daysAgo(25), tags: ['engineering', 'core'] },
    { id: 'st6', projectId, title: 'Payment & subscription system', status: 'in_progress', priority: 'high', owner: 'Sam Taylor', dueDate: daysFromNow(10), createdAt: daysAgo(20), tags: ['engineering', 'billing'] },
    { id: 'st7', projectId, title: 'Seed round investor meetings', status: 'in_progress', priority: 'critical', owner: 'Alex Chen', dueDate: daysFromNow(15), createdAt: daysAgo(25), tags: ['fundraising'] },
    { id: 'st8', projectId, title: 'Beta user acquisition campaign', status: 'todo', priority: 'high', owner: 'Chris Park', dueDate: daysFromNow(20), createdAt: daysAgo(10), tags: ['growth'] },
    { id: 'st9', projectId, title: 'SOC 2 compliance preparation', status: 'blocked', priority: 'high', owner: 'Jordan Rivera', dueDate: daysFromNow(25), createdAt: daysAgo(15), blockedBy: 'Payment system', blockedReason: 'Need finalized data handling before compliance audit', tags: ['compliance'] },
    { id: 'st10', projectId, title: 'API documentation & SDK', status: 'todo', priority: 'medium', owner: 'Sam Taylor', dueDate: daysFromNow(30), createdAt: daysAgo(5), tags: ['engineering', 'docs'] },
    { id: 'st11', projectId, title: 'Customer support system', status: 'backlog', priority: 'medium', owner: 'Maya Johnson', dueDate: daysFromNow(35), createdAt: daysAgo(3), tags: ['operations'] },
    { id: 'st12', projectId, title: 'Analytics & metrics dashboard', status: 'backlog', priority: 'medium', owner: 'Chris Park', dueDate: daysFromNow(40), createdAt: daysAgo(2), tags: ['growth', 'analytics'] },
  ];

  const promises = [
    { id: 'sp1', projectId, title: 'Close 3 investor meetings this week', owner: 'Alex Chen', dueDate: daysFromNow(5), createdAt: daysAgo(3), status: 'pending', context: 'Board meeting commitment' },
    { id: 'sp2', projectId, title: 'Ship collaboration engine beta', owner: 'Jordan Rivera', dueDate: daysAgo(2), createdAt: daysAgo(10), status: 'broken', context: 'Engineering sprint commitment — complexity underestimated' },
  ];

  const decisions = [
    { id: 'sd1', projectId, title: 'Target SMB market first', context: 'Go-to-market strategy', reasoning: 'Faster sales cycle, easier onboarding, builds social proof for enterprise later.', date: daysAgo(40), madeBy: 'Alex Chen', category: 'strategy' },
    { id: 'sd2', projectId, title: 'Use Stripe for payments', context: 'Payment infrastructure', reasoning: 'Best developer experience, handles global payments, strong subscription support.', date: daysAgo(25), madeBy: 'Jordan Rivera', category: 'technology' },
  ];

  const activities = [
    { id: 'sa1', projectId, type: 'commit', title: 'feat: collab engine v0.1', author: 'Jordan Rivera', timestamp: daysAgo(1), repo: 'nexus-platform', branch: 'feat/collab', files: 22 },
    { id: 'sa2', projectId, type: 'pr', title: 'PR #45: Stripe integration', author: 'Sam Taylor', timestamp: daysAgo(2), repo: 'nexus-platform', branch: 'feat/billing', status: 'review' },
    { id: 'sa3', projectId, type: 'deploy', title: 'Staging deployment v0.8', author: 'Jordan Rivera', timestamp: daysAgo(1), environment: 'staging', status: 'success' },
  ];

  return { project, tasks, promises, decisions, activities };
}

export function generateProjectMode() {
  const projectId = 'proj-project-demo';
  
  const project = {
    id: projectId,
    name: 'CloudSync v2.0',
    mode: 'project',
    goal: 'Deliver CloudSync v2.0 with real-time sync, offline mode, and team workspaces.',
    description: 'Major version upgrade with 15 new features. Cross-platform support required.',
    deadline: daysFromNow(21),
    createdAt: daysAgo(14),
    team: TEAM_MEMBERS.project,
    originalTaskCount: 10,
    tags: ['Cloud', 'Sync', 'Desktop'],
  };

  const tasks = [
    { id: 'pt1', projectId, title: 'Sync engine refactor', status: 'done', priority: 'critical', owner: 'Sarah Wilson', dueDate: daysAgo(7), createdAt: daysAgo(14), completedAt: daysAgo(6), tags: ['core'] },
    { id: 'pt2', projectId, title: 'Offline mode implementation', status: 'in_progress', priority: 'critical', owner: 'Sarah Wilson', dueDate: daysFromNow(3), createdAt: daysAgo(10), tags: ['core'] },
    { id: 'pt3', projectId, title: 'Team workspace UI', status: 'in_progress', priority: 'high', owner: 'Mike Brown', dueDate: daysFromNow(5), createdAt: daysAgo(8), tags: ['frontend'] },
    { id: 'pt4', projectId, title: 'End-to-end testing', status: 'blocked', priority: 'high', owner: 'Tom Anderson', dueDate: daysFromNow(10), createdAt: daysAgo(5), blockedBy: 'Offline mode', blockedReason: 'Cannot test until offline sync is complete', tags: ['qa'] },
    { id: 'pt5', projectId, title: 'Security audit', status: 'todo', priority: 'high', owner: 'Lisa Davis', dueDate: daysFromNow(14), createdAt: daysAgo(3), tags: ['security'] },
    { id: 'pt6', projectId, title: 'Release notes & documentation', status: 'todo', priority: 'medium', owner: 'Lisa Davis', dueDate: daysFromNow(18), createdAt: daysAgo(2), tags: ['docs'] },
  ];

  const promises = [];
  const decisions = [
    { id: 'pd1', projectId, title: 'Use CRDTs for conflict resolution', context: 'Sync architecture', reasoning: 'CRDTs provide automatic conflict resolution without user intervention. Better UX than manual merge.', date: daysAgo(14), madeBy: 'Sarah Wilson', category: 'architecture' },
  ];
  const activities = [];

  return { project, tasks, promises, decisions, activities };
}

export function generatePersonalProject() {
  const projectId = 'proj-personal-demo';
  
  const project = {
    id: projectId,
    name: 'Learn Rust in 30 Days',
    mode: 'personal',
    goal: 'Complete the Rust programming language fundamentals and build a CLI tool.',
    description: 'Self-paced learning challenge with daily goals.',
    deadline: daysFromNow(16),
    createdAt: daysAgo(14),
    team: TEAM_MEMBERS.personal,
    originalTaskCount: 8,
    tags: ['Learning', 'Rust', 'Programming'],
  };

  const tasks = [
    { id: 'gt1', projectId, title: 'Complete Rust Book chapters 1-5', status: 'done', priority: 'high', owner: 'You', dueDate: daysAgo(10), createdAt: daysAgo(14), completedAt: daysAgo(9), tags: ['learning'] },
    { id: 'gt2', projectId, title: 'Complete Rust Book chapters 6-10', status: 'done', priority: 'high', owner: 'You', dueDate: daysAgo(5), createdAt: daysAgo(10), completedAt: daysAgo(4), tags: ['learning'] },
    { id: 'gt3', projectId, title: 'Build a basic CLI calculator', status: 'done', priority: 'medium', owner: 'You', dueDate: daysAgo(3), createdAt: daysAgo(7), completedAt: daysAgo(3), tags: ['project'] },
    { id: 'gt4', projectId, title: 'Complete Rust Book chapters 11-15', status: 'in_progress', priority: 'high', owner: 'You', dueDate: daysFromNow(2), createdAt: daysAgo(5), tags: ['learning'] },
    { id: 'gt5', projectId, title: 'Build a file organizer CLI tool', status: 'todo', priority: 'high', owner: 'You', dueDate: daysFromNow(8), createdAt: daysAgo(3), tags: ['project'] },
    { id: 'gt6', projectId, title: 'Learn async Rust', status: 'todo', priority: 'medium', owner: 'You', dueDate: daysFromNow(12), createdAt: daysAgo(2), tags: ['learning'] },
    { id: 'gt7', projectId, title: 'Contribute to an open source Rust project', status: 'backlog', priority: 'low', owner: 'You', dueDate: daysFromNow(16), createdAt: daysAgo(1), tags: ['open-source'] },
    { id: 'gt8', projectId, title: 'Write a blog post about the journey', status: 'backlog', priority: 'low', owner: 'You', dueDate: daysFromNow(16), createdAt: daysAgo(1), tags: ['writing'] },
  ];

  const promises = [];
  const decisions = [];
  const activities = [];

  return { project, tasks, promises, decisions, activities };
}

export function getGeneratorForMode(mode) {
  switch (mode) {
    case 'hackathon': return generateHackathonProject;
    case 'startup': return generateStartupProject;
    case 'project': return generateProjectMode;
    case 'personal': return generatePersonalProject;
    default: return generateHackathonProject;
  }
}

export const PROJECT_MODES = [
  { id: 'hackathon', name: 'Hackathon Mode', icon: '🏆', description: 'Track hackathon execution with time-pressure intelligence', color: '#f59e0b' },
  { id: 'startup', name: 'Startup Mode', icon: '🚀', description: 'Monitor launches, funding milestones, and founder commitments', color: '#8b5cf6' },
  { id: 'project', name: 'Project Mode', icon: '💻', description: 'Track tasks, dependencies, releases, and deliverables', color: '#3b82f6' },
  { id: 'personal', name: 'Personal Goal Mode', icon: '🎯', description: 'Track learning goals, side projects, and habits', color: '#10b981' },
];
