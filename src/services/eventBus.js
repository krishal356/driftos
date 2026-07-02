/**
 * EventBus — Central event system for DriftOS
 * 
 * Future Lemma SDK Integration Point:
 * This event bus will be replaced by Lemma Workflows.
 * Events will trigger Lemma Agents instead of local handlers.
 */

class EventBus {
  constructor() {
    this.listeners = new Map();
    this.history = [];
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
    return () => this.off(event, callback);
  }

  off(event, callback) {
    const cbs = this.listeners.get(event);
    if (cbs) {
      this.listeners.set(event, cbs.filter(cb => cb !== callback));
    }
  }

  emit(event, data) {
    const entry = {
      event,
      data,
      timestamp: new Date().toISOString(),
      id: crypto.randomUUID()
    };
    this.history.push(entry);
    if (this.history.length > 500) this.history.shift();

    const cbs = this.listeners.get(event) || [];
    cbs.forEach(cb => {
      try { cb(data, entry); } catch (e) { console.error(`EventBus error [${event}]:`, e); }
    });

    // Wildcard listeners
    const wildcards = this.listeners.get('*') || [];
    wildcards.forEach(cb => {
      try { cb(data, entry); } catch (e) { console.error(`EventBus wildcard error:`, e); }
    });
  }

  getHistory(event) {
    if (event) return this.history.filter(e => e.event === event);
    return [...this.history];
  }
}

// Event Types
export const EVENTS = {
  TASK_CREATED: 'task:created',
  TASK_UPDATED: 'task:updated',
  TASK_STATUS_CHANGED: 'task:status_changed',
  TASK_OVERDUE: 'task:overdue',
  
  DRIFT_DETECTED: 'drift:detected',
  DRIFT_RESOLVED: 'drift:resolved',
  
  RISK_CREATED: 'risk:created',
  RISK_UPDATED: 'risk:updated',
  
  PROMISE_CREATED: 'promise:created',
  PROMISE_BROKEN: 'promise:broken',
  PROMISE_KEPT: 'promise:kept',
  
  DECISION_RECORDED: 'decision:recorded',
  
  DEPENDENCY_BLOCKED: 'dependency:blocked',
  DEPENDENCY_RESOLVED: 'dependency:resolved',
  
  HEALTH_UPDATED: 'health:updated',
  
  PROJECT_CREATED: 'project:created',
  PROJECT_UPDATED: 'project:updated',
  
  RECOVERY_SUGGESTED: 'recovery:suggested',
  RECOVERY_APPLIED: 'recovery:applied',
  
  ACTIVITY_DETECTED: 'activity:detected',
  NO_ACTIVITY: 'activity:none',
};

export const eventBus = new EventBus();
export default eventBus;
