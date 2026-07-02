/**
 * Automation Rules — Event-driven automation for DriftOS
 * 
 * Future Lemma SDK Integration Point:
 * These rules will be replaced by Lemma Workflows.
 */

import { eventBus, EVENTS } from '../eventBus';
import { dataStore } from '../dataStore';
import { detectDrifts, analyzeRisks, generateRecoveries, calculateHealthScore } from '../ai';

export function initializeAutomation() {
  // Task overdue → Deadline Drift
  eventBus.on(EVENTS.TASK_STATUS_CHANGED, ({ task, oldStatus, newStatus }) => {
    if (task && task.projectId) {
      const project = dataStore.getProject(task.projectId);
      if (project) {
        const tasks = dataStore.getTasks(task.projectId);
        const drifts = detectDrifts(project, tasks);
        drifts.forEach(d => dataStore.saveDrift(d));

        const risks = analyzeRisks(project, tasks, drifts);
        risks.forEach(r => dataStore.saveRisk(r));

        const health = calculateHealthScore(project, tasks, drifts);
        eventBus.emit(EVENTS.HEALTH_UPDATED, { projectId: task.projectId, health });
      }
    }
  });

  // Blocked dependency → Dependency Drift
  eventBus.on(EVENTS.DEPENDENCY_BLOCKED, ({ task }) => {
    if (task) {
      eventBus.emit(EVENTS.DRIFT_DETECTED, {
        type: 'dependency',
        taskId: task.id,
        projectId: task.projectId,
      });
    }
  });

  // Promise created → Monitor
  eventBus.on(EVENTS.PROMISE_CREATED, ({ promise }) => {
    dataStore.savePromise(promise);
  });

  // Promise broken → Promise Drift
  eventBus.on(EVENTS.PROMISE_BROKEN, ({ promise }) => {
    if (promise) {
      const drift = {
        id: `drift-promise-${promise.id}`,
        projectId: promise.projectId,
        type: 'promise',
        severity: 'high',
        title: `Broken Promise: ${promise.title}`,
        description: `${promise.owner} promised "${promise.title}" by ${new Date(promise.dueDate).toLocaleDateString()} but it was not delivered.`,
        cause: 'Commitment was not fulfilled',
        impact: 'Trust and execution confidence affected',
        detectedAt: new Date().toISOString(),
        status: 'active',
        suggestions: [
          'Reassign the commitment',
          'Adjust timeline expectations',
          'Break the promise into smaller deliverables'
        ]
      };
      dataStore.saveDrift(drift);
      eventBus.emit(EVENTS.DRIFT_DETECTED, drift);
    }
  });

  console.log('[DriftOS] Automation rules initialized');
}

export default initializeAutomation;
