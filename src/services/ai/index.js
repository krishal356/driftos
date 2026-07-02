/**
 * AI Agents — Mock Intelligence Layer for DriftOS
 * 
 * Future Lemma SDK Integration Point:
 * Each agent function maps to a future Lemma Agent.
 * Replace mock logic with Lemma Agent calls when SDK is available.
 * 
 * Agents:
 * 1. Planning Agent → planProject()
 * 2. Drift Detection Agent → detectDrifts()
 * 3. Risk Analysis Agent → analyzeRisks()
 * 4. Recommendation Agent → generateRecoveries()
 * 5. Decision Memory Agent → queryDecisions()
 */

// ── Planning Agent ──
export function planProject(project) {
  const totalTasks = project.tasks?.length || 0;
  const doneTasks = project.tasks?.filter(t => t.status === 'done').length || 0;
  const blockedTasks = project.tasks?.filter(t => t.status === 'blocked').length || 0;
  const inProgress = project.tasks?.filter(t => t.status === 'in_progress').length || 0;
  
  const now = new Date();
  const deadline = project.deadline ? new Date(project.deadline) : new Date(now.getTime() + 1000*60*60*24*7);
  const created = project.createdAt ? new Date(project.createdAt) : new Date(now.getTime() - 1000*60*60*24);

  const isValidDeadline = !isNaN(deadline.getTime());
  const isValidCreated = !isNaN(created.getTime());

  const totalTime = isValidDeadline && isValidCreated ? (deadline - created) : 1000*60*60*24*7;
  const elapsed = isValidCreated ? (now - created) : 0;
  
  const timeProgress = totalTime > 0 ? Math.min(Math.max(elapsed / totalTime, 0), 1) : 0;
  const taskProgress = totalTasks > 0 ? doneTasks / totalTasks : 0;

  let estimatedCompletion = null;
  if (totalTasks > 0 && doneTasks > 0 && isValidCreated && !isNaN(totalTime)) {
    const estTime = created.getTime() + (totalTime * (totalTasks / doneTasks));
    if (!isNaN(estTime)) {
      estimatedCompletion = new Date(estTime).toISOString();
    }
  }

  return {
    totalTasks,
    doneTasks,
    blockedTasks,
    inProgress,
    timeProgress: isNaN(timeProgress) ? 0 : Math.round(timeProgress * 100),
    taskProgress: isNaN(taskProgress) ? 0 : Math.round(taskProgress * 100),
    velocity: totalTasks > 0 ? Math.round((doneTasks / Math.max(elapsed / (1000*60*60*24), 1)) * 10) / 10 : 0,
    isOnTrack: taskProgress >= (isNaN(timeProgress) ? 0 : timeProgress) * 0.8,
    estimatedCompletion,
  };
}

// ── Drift Detection Agent ──
export function detectDrifts(project, tasks) {
  const drifts = [];
  const now = new Date();
  const deadline = new Date(project.deadline);

  // Deadline Drift
  const plan = planProject({ ...project, tasks });
  if (plan.timeProgress > plan.taskProgress + 20) {
    drifts.push({
      id: `drift-deadline-${project.id}`,
      projectId: project.id,
      type: 'deadline',
      severity: plan.timeProgress - plan.taskProgress > 40 ? 'critical' : 'high',
      title: 'Deadline Drift Detected',
      description: `Time is ${plan.timeProgress}% elapsed but only ${plan.taskProgress}% of tasks are complete.`,
      cause: 'Task completion rate is behind schedule',
      impact: 'Project may miss its deadline',
      detectedAt: now.toISOString(),
      status: 'active',
      suggestions: [
        'Reduce scope by removing low-priority tasks',
        'Reassign blocked tasks to available team members',
        'Focus on critical path items only'
      ]
    });
  }

  // Dependency Drift  
  const blockedTasks = tasks.filter(t => t.status === 'blocked');
  blockedTasks.forEach(task => {
    drifts.push({
      id: `drift-dep-${task.id}`,
      projectId: project.id,
      type: 'dependency',
      severity: task.priority === 'critical' ? 'critical' : 'medium',
      title: `Dependency Blocking: ${task.title}`,
      description: `"${task.title}" is blocked${task.blockedBy ? ` by "${task.blockedBy}"` : ''}.`,
      cause: task.blockedReason || 'Upstream dependency not completed',
      impact: `Downstream tasks dependent on this will also be delayed`,
      detectedAt: now.toISOString(),
      status: 'active',
      taskId: task.id,
      suggestions: [
        'Find alternative implementation path',
        'Remove or replace the blocking dependency',
        'Split task into independent subtasks'
      ]
    });
  });

  // Overdue Tasks → Execution Drift
  tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done').forEach(task => {
    const daysOverdue = Math.ceil((now - new Date(task.dueDate)) / (1000*60*60*24));
    drifts.push({
      id: `drift-overdue-${task.id}`,
      projectId: project.id,
      type: 'execution',
      severity: daysOverdue > 3 ? 'critical' : daysOverdue > 1 ? 'high' : 'medium',
      title: `Task Overdue: ${task.title}`,
      description: `"${task.title}" is ${daysOverdue} day${daysOverdue > 1 ? 's' : ''} overdue.`,
      cause: 'Task was not completed by its due date',
      impact: 'Cascading delays to dependent tasks and milestones',
      detectedAt: now.toISOString(),
      status: 'active',
      taskId: task.id,
      suggestions: [
        `Reassign to another team member`,
        'Break into smaller deliverables',
        'Negotiate deadline extension'
      ]
    });
  });

  // Scope Drift
  const originalScope = project.originalTaskCount || tasks.length;
  if (tasks.length > originalScope * 1.3) {
    drifts.push({
      id: `drift-scope-${project.id}`,
      projectId: project.id,
      type: 'scope',
      severity: 'high',
      title: 'Scope Drift Detected',
      description: `Project started with ${originalScope} tasks but now has ${tasks.length}. Scope has expanded by ${Math.round(((tasks.length - originalScope) / originalScope) * 100)}%.`,
      cause: 'New tasks added without adjusting timeline or resources',
      impact: 'Original deadline may no longer be achievable',
      detectedAt: now.toISOString(),
      status: 'active',
      suggestions: [
        'Review and prioritize — remove non-essential tasks',
        'Extend deadline proportionally',
        'Add resources to handle expanded scope'
      ]
    });
  }

  return drifts;
}

// ── Risk Analysis Agent ──
export function analyzeRisks(project, tasks, drifts) {
  const risks = [];
  const now = new Date();
  const deadline = new Date(project.deadline);
  const hoursLeft = Math.max(0, (deadline - now) / (1000*60*60));
  
  // Time Risk
  const plan = planProject({ ...project, tasks });
  if (hoursLeft < 24 && plan.taskProgress < 80) {
    risks.push({
      id: `risk-time-${project.id}`,
      projectId: project.id,
      category: 'time',
      title: 'Critical Time Risk',
      description: `Only ${Math.round(hoursLeft)} hours remaining with ${plan.taskProgress}% completion.`,
      severity: hoursLeft < 12 ? 'critical' : 'high',
      probability: 0.85,
      impact: 'Project deadline will likely be missed',
      mitigation: 'Immediately cut scope to essential features only',
    });
  }

  // Resource Risk 
  const memberWorkload = {};
  tasks.filter(t => t.status !== 'done').forEach(t => {
    const owner = t.owner || 'Unassigned';
    memberWorkload[owner] = (memberWorkload[owner] || 0) + 1;
  });
  Object.entries(memberWorkload).forEach(([member, count]) => {
    if (count > 5) {
      risks.push({
        id: `risk-resource-${member}`,
        projectId: project.id,
        category: 'resource',
        title: `Overloaded: ${member}`,
        description: `${member} has ${count} active tasks — potential bottleneck.`,
        severity: count > 8 ? 'critical' : 'medium',
        probability: 0.7,
        impact: `${member}'s tasks may be delayed`,
        mitigation: `Redistribute tasks from ${member} to other team members`,
      });
    }
  });

  // Dependency Risk
  const blockedCount = tasks.filter(t => t.status === 'blocked').length;
  if (blockedCount > 2) {
    risks.push({
      id: `risk-dep-${project.id}`,
      projectId: project.id,
      category: 'dependency',
      title: 'Multiple Blocked Dependencies',
      description: `${blockedCount} tasks are currently blocked. This creates a cascading risk.`,
      severity: blockedCount > 4 ? 'critical' : 'high',
      probability: 0.8,
      impact: 'Multiple downstream tasks will be delayed',
      mitigation: 'Resolve blockers immediately or find workarounds',
    });
  }

  // Drift Accumulation Risk
  const activeDrifts = drifts.filter(d => d.status === 'active');
  if (activeDrifts.length > 3) {
    risks.push({
      id: `risk-drift-${project.id}`,
      projectId: project.id,
      category: 'execution',
      title: 'Drift Accumulation',
      description: `${activeDrifts.length} active drifts detected. Execution is significantly off-track.`,
      severity: 'critical',
      probability: 0.9,
      impact: 'Project is likely to fail without immediate intervention',
      mitigation: 'Stop and recalibrate — address root cause of primary drifts',
    });
  }

  return risks;
}

// ── Recommendation Agent ──
export function generateRecoveries(project, tasks, drifts, risks) {
  const recoveries = [];
  const now = new Date();

  drifts.filter(d => d.status === 'active').forEach(drift => {
    const baseRecovery = {
      id: `recovery-${drift.id}`,
      projectId: project.id,
      driftId: drift.id,
      createdAt: now.toISOString(),
      status: 'suggested',
    };

    switch (drift.type) {
      case 'deadline':
        recoveries.push({
          ...baseRecovery,
          action: 'Reduce Scope',
          description: 'Remove non-critical tasks to meet the deadline with reduced feature set.',
          expectedOutcome: 'Meet deadline with core features delivered',
          timeSaved: '30-50% of remaining work',
          confidence: 0.85,
          effort: 'low',
        });
        recoveries.push({
          ...baseRecovery,
          id: `recovery-${drift.id}-2`,
          action: 'Extend Deadline',
          description: 'Negotiate a 48-hour deadline extension to complete remaining work.',
          expectedOutcome: 'Complete full scope with extended timeline',
          timeSaved: 'N/A — trades time for completeness',
          confidence: 0.70,
          effort: 'low',
        });
        break;

      case 'dependency':
        recoveries.push({
          ...baseRecovery,
          action: 'Find Alternative Path',
          description: `Implement a workaround that bypasses the blocked dependency.`,
          expectedOutcome: 'Unblock task without waiting for dependency',
          timeSaved: '1-2 days',
          confidence: 0.75,
          effort: 'medium',
        });
        recoveries.push({
          ...baseRecovery,
          id: `recovery-${drift.id}-2`,
          action: 'Remove Dependency',
          description: 'Redesign the task to not require the blocking dependency.',
          expectedOutcome: 'Task becomes independently completable',
          timeSaved: '2-3 days',
          confidence: 0.65,
          effort: 'high',
        });
        break;

      case 'execution':
        recoveries.push({
          ...baseRecovery,
          action: 'Reassign Task',
          description: 'Move the overdue task to a team member with more availability.',
          expectedOutcome: 'Task completed within 24 hours',
          timeSaved: '1-2 days',
          confidence: 0.80,
          effort: 'low',
        });
        recoveries.push({
          ...baseRecovery,
          id: `recovery-${drift.id}-2`,
          action: 'Split Into Subtasks',
          description: 'Break the overdue task into smaller, parallel subtasks.',
          expectedOutcome: 'Multiple team members can work simultaneously',
          timeSaved: '50% of task duration',
          confidence: 0.75,
          effort: 'medium',
        });
        break;

      case 'scope':
        recoveries.push({
          ...baseRecovery,
          action: 'MVP Audit',
          description: 'Review all tasks and remove anything not essential for MVP.',
          expectedOutcome: 'Reduce scope to achievable level within timeline',
          timeSaved: '40-60% of remaining work',
          confidence: 0.90,
          effort: 'medium',
        });
        break;

      default:
        recoveries.push({
          ...baseRecovery,
          action: 'Investigate Root Cause',
          description: 'Analyze the root cause of this drift and create a targeted fix.',
          expectedOutcome: 'Drift resolved and execution back on track',
          timeSaved: 'Varies',
          confidence: 0.60,
          effort: 'medium',
        });
    }
  });

  return recoveries;
}

// ── Health Score Calculator ──
export function calculateHealthScore(project, tasks, drifts) {
  let score = 100;
  const plan = planProject({ ...project, tasks });

  // Deduct for drift gap
  const driftGap = Math.max(0, plan.timeProgress - plan.taskProgress);
  score -= driftGap * 0.5;

  // Deduct for active drifts
  const activeDrifts = drifts.filter(d => d.status === 'active');
  activeDrifts.forEach(d => {
    switch (d.severity) {
      case 'critical': score -= 15; break;
      case 'high': score -= 10; break;
      case 'medium': score -= 5; break;
      default: score -= 2;
    }
  });

  // Deduct for blocked tasks
  const blockedRatio = tasks.length > 0 
    ? tasks.filter(t => t.status === 'blocked').length / tasks.length 
    : 0;
  score -= blockedRatio * 30;

  // Boost for progress
  score += plan.taskProgress * 0.1;

  return Math.max(0, Math.min(100, Math.round(score)));
}

// ── Execution Confidence ──
export function calculateConfidence(project, tasks, drifts, risks) {
  let confidence = 100;
  const plan = planProject({ ...project, tasks });

  if (plan.timeProgress > 50 && plan.taskProgress < 30) confidence -= 30;
  else if (plan.timeProgress > plan.taskProgress + 15) confidence -= 15;

  const criticalDrifts = drifts.filter(d => d.status === 'active' && d.severity === 'critical');
  confidence -= criticalDrifts.length * 12;

  const criticalRisks = risks.filter(r => r.severity === 'critical');
  confidence -= criticalRisks.length * 8;

  const blockedTasks = tasks.filter(t => t.status === 'blocked');
  confidence -= blockedTasks.length * 4;

  confidence += plan.taskProgress * 0.15;

  return Math.max(0, Math.min(100, Math.round(confidence)));
}

// ── Decision Memory Agent ──
export function queryDecisions(decisions, query) {
  // Mock: simple keyword match. Future: Lemma Decision Memory Agent
  const keywords = query.toLowerCase().split(' ');
  return decisions.filter(d => {
    const text = `${d.title} ${d.context} ${d.reasoning}`.toLowerCase();
    return keywords.some(k => text.includes(k));
  });
}

// ── Failure Simulation ──
export function simulateFailures(project, tasks) {
  const now = new Date();
  const deadline = new Date(project.deadline);
  const hoursLeft = Math.max(0, (deadline - now) / (1000*60*60));
  const remainingTasks = tasks.filter(t => t.status !== 'done').length;
  const plan = planProject({ ...project, tasks });

  return [
    {
      id: 'sim-time',
      category: 'time',
      title: 'What if we lose 24 hours?',
      scenario: 'An unexpected issue causes a full day of lost productivity.',
      probability: 0.4,
      impact: hoursLeft < 48 ? 'critical' : 'high',
      result: hoursLeft < 48 
        ? `With only ${Math.round(hoursLeft)}h remaining, losing 24h would leave ${Math.max(0, Math.round(hoursLeft - 24))}h for ${remainingTasks} tasks. Project would almost certainly fail.`
        : `Would reduce remaining time to ${Math.round(hoursLeft - 24)}h. Scope reduction needed.`,
      prevention: 'Build time buffers into estimates. Have backup plans for critical tasks.',
    },
    {
      id: 'sim-member',
      category: 'resource',
      title: 'What if a key team member drops out?',
      scenario: 'The team member with the most assigned tasks becomes unavailable.',
      probability: 0.2,
      impact: 'critical',
      result: `${remainingTasks} tasks would need to be redistributed. Critical path would likely extend by 40-60%.`,
      prevention: 'Ensure knowledge sharing. No single points of failure in task assignments.',
    },
    {
      id: 'sim-scope',
      category: 'scope',
      title: 'What if a critical feature is more complex than estimated?',
      scenario: 'A core feature takes 3x longer than planned.',
      probability: 0.5,
      impact: 'high',
      result: `Would consume ${Math.round(hoursLeft * 0.3)}h of remaining time. Other tasks would need to be cut.`,
      prevention: 'Start with spikes for uncertain features. Have fallback implementations ready.',
    },
    {
      id: 'sim-dep',
      category: 'dependency',
      title: 'What if an external dependency fails?',
      scenario: 'A third-party API or service becomes unavailable.',
      probability: 0.3,
      impact: 'high',
      result: 'All dependent features would be blocked. Mock data fallbacks would be needed.',
      prevention: 'Design with fallbacks. Use mock services for all external dependencies.',
    },
    {
      id: 'sim-quality',
      category: 'scope',
      title: 'What if we skip testing to meet the deadline?',
      scenario: 'The team decides to skip all testing to ship on time.',
      probability: 0.6,
      impact: 'medium',
      result: 'Short-term: deadline met. Long-term: 60% chance of critical bugs in demo.',
      prevention: 'Test critical paths only. Automate smoke tests for core flows.',
    },
  ];
}

// ── Daily Mission Brief ──
export function generateMissionBrief(project, tasks, drifts, risks) {
  const plan = planProject({ ...project, tasks });
  const activeDrifts = drifts.filter(d => d.status === 'active');
  const criticalRisks = risks.filter(r => r.severity === 'critical');
  const blockedTasks = tasks.filter(t => t.status === 'blocked');
  const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done');
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress');

  const now = new Date();
  const deadline = project.deadline ? new Date(project.deadline) : new Date(now.getTime() + 1000*60*60*24*7);
  const isValidDeadline = !isNaN(deadline.getTime());
  const hoursLeft = isValidDeadline ? Math.max(0, (deadline - now) / (1000*60*60)) : 168;

  const actions = [];
  
  if (blockedTasks.length > 0) {
    actions.push({ priority: 'critical', action: `Unblock ${blockedTasks.length} blocked task${blockedTasks.length > 1 ? 's' : ''} immediately`, icon: '🚫' });
  }
  if (overdueTasks.length > 0) {
    actions.push({ priority: 'critical', action: `Address ${overdueTasks.length} overdue task${overdueTasks.length > 1 ? 's' : ''}`, icon: '⏰' });
  }
  if (activeDrifts.length > 0) {
    actions.push({ priority: 'high', action: `Review ${activeDrifts.length} active drift${activeDrifts.length > 1 ? 's' : ''} in Drift Center`, icon: '📡' });
  }
  if (criticalRisks.length > 0) {
    actions.push({ priority: 'high', action: `Mitigate ${criticalRisks.length} critical risk${criticalRisks.length > 1 ? 's' : ''}`, icon: '⚠️' });
  }
  if (inProgressTasks.length > 0) {
    actions.push({ priority: 'medium', action: `Continue ${inProgressTasks.length} in-progress task${inProgressTasks.length > 1 ? 's' : ''}`, icon: '🔄' });
  }
  if (actions.length === 0) {
    actions.push({ priority: 'low', action: 'All clear — review backlog for next tasks', icon: '✅' });
  }

  return {
    greeting: getTimeGreeting(),
    projectName: project.name,
    hoursLeft: Math.round(hoursLeft),
    healthScore: calculateHealthScore(project, tasks, drifts),
    progress: plan,
    summary: {
      totalTasks: tasks.length,
      completed: plan.doneTasks,
      inProgress: inProgressTasks.length,
      blocked: blockedTasks.length,
      overdue: overdueTasks.length,
    },
    activeDrifts: activeDrifts.length,
    criticalRisks: criticalRisks.length,
    actions,
    executionStatus: plan.taskProgress >= plan.timeProgress 
      ? 'on_track' 
      : plan.timeProgress - plan.taskProgress > 30 
        ? 'critical' 
        : 'at_risk',
  };
}

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
