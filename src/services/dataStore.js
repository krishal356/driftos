/**
 * DataStore — Local-first persistence layer for DriftOS
 */
import { richMockData } from '../data/richMockData';

const STORAGE_KEY = 'driftos_data';

class DataStore {
  constructor() {
    this.data = this._load();
    // Force seeding if existing state is empty or has very few projects
    if (!this.data.projects || this.data.projects.length < 5) {
      console.log('[DriftOS] Seeding rich enterprise dataset into local datastore...');
      this.data = this._getDefaultState();
      this._save();
    }
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : this._getDefaultState();
    } catch {
      return this._getDefaultState();
    }
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('DataStore save error:', e);
    }
  }

  _getDefaultState() {
    return {
      projects: richMockData.projects,
      tasks: richMockData.tasks,
      drifts: richMockData.drifts,
      risks: [],
      promises: richMockData.promises,
      decisions: richMockData.decisions,
      activities: richMockData.activities,
      recoveries: richMockData.recommendations,
      facts: [],
      findings: [],
      recommendations: richMockData.recommendations,
      outcomes: [],
      aiRouterConfigs: [],
      aiRoutingLogs: [],
      currentProjectId: 'p-hp-dash',
    };
  }

  // Projects
  getProjects() { return this.data.projects; }
  
  getProject(id) { return this.data.projects.find(p => p.id === id); }
  
  getCurrentProject() { 
    return this.data.projects.find(p => p.id === this.data.currentProjectId); 
  }
  
  setCurrentProject(id) { 
    this.data.currentProjectId = id; 
    this._save(); 
  }
  
  saveProject(project) {
    const idx = this.data.projects.findIndex(p => p.id === project.id);
    if (idx >= 0) this.data.projects[idx] = project;
    else this.data.projects.push(project);
    this._save();
    return project;
  }

  deleteProject(id) {
    this.data.projects = this.data.projects.filter(p => p.id !== id);
    this.data.tasks = this.data.tasks.filter(t => t.projectId !== id);
    this.data.drifts = this.data.drifts.filter(d => d.projectId !== id);
    this.data.risks = this.data.risks.filter(r => r.projectId !== id);
    this.data.promises = this.data.promises.filter(p => p.projectId !== id);
    this.data.decisions = this.data.decisions.filter(d => d.projectId !== id);
    this.data.activities = this.data.activities.filter(a => a.projectId !== id);
    this.data.recoveries = this.data.recoveries.filter(r => r.projectId !== id);
    if (this.data.currentProjectId === id) this.data.currentProjectId = null;
    this._save();
  }

  // Tasks
  getTasks(projectId) { 
    return this.data.tasks.filter(t => t.projectId === projectId); 
  }
  
  getTask(id) { return this.data.tasks.find(t => t.id === id); }
  
  saveTask(task) {
    const idx = this.data.tasks.findIndex(t => t.id === task.id);
    if (idx >= 0) this.data.tasks[idx] = task;
    else this.data.tasks.push(task);
    this._save();
    return task;
  }

  updateTaskStatus(taskId, status) {
    const task = this.data.tasks.find(t => t.id === taskId);
    if (task) {
      task.status = status;
      task.updatedAt = new Date().toISOString();
      this._save();
    }
    return task;
  }

  // Drifts
  getDrifts(projectId) { 
    return this.data.drifts.filter(d => d.projectId === projectId); 
  }
  
  saveDrift(drift) {
    const idx = this.data.drifts.findIndex(d => d.id === drift.id);
    if (idx >= 0) this.data.drifts[idx] = drift;
    else this.data.drifts.push(drift);
    this._save();
    return drift;
  }

  // Risks
  getRisks(projectId) { 
    return this.data.risks.filter(r => r.projectId === projectId); 
  }

  saveRisk(risk) {
    const idx = this.data.risks.findIndex(r => r.id === risk.id);
    if (idx >= 0) this.data.risks[idx] = risk;
    else this.data.risks.push(risk);
    this._save();
    return risk;
  }

  // Promises
  getPromises(projectId) { 
    return this.data.promises.filter(p => p.projectId === projectId); 
  }

  savePromise(promise) {
    const idx = this.data.promises.findIndex(p => p.id === promise.id);
    if (idx >= 0) this.data.promises[idx] = promise;
    else this.data.promises.push(promise);
    this._save();
    return promise;
  }

  // Decisions
  getDecisions(projectId) { 
    return this.data.decisions.filter(d => d.projectId === projectId); 
  }

  saveDecision(decision) {
    const idx = this.data.decisions.findIndex(d => d.id === decision.id);
    if (idx >= 0) this.data.decisions[idx] = decision;
    else this.data.decisions.push(decision);
    this._save();
    return decision;
  }

  // Activities
  getActivities(projectId) { 
    return this.data.activities.filter(a => a.projectId === projectId); 
  }

  saveActivity(activity) {
    this.data.activities.push(activity);
    if (this.data.activities.length > 1000) {
      this.data.activities = this.data.activities.slice(-500);
    }
    this._save();
    return activity;
  }

  // Recoveries
  getRecoveries(projectId) {
    return this.data.recoveries.filter(r => r.projectId === projectId);
  }

  saveRecovery(recovery) {
    const idx = this.data.recoveries.findIndex(r => r.id === recovery.id);
    if (idx >= 0) this.data.recoveries[idx] = recovery;
    else this.data.recoveries.push(recovery);
    this._save();
    return recovery;
  }

  // Facts
  getFacts(projectId) {
    return this.data.facts.filter(f => f.projectId === projectId);
  }

  saveFact(fact) {
    const idx = this.data.facts.findIndex(f => f.id === fact.id);
    if (idx >= 0) this.data.facts[idx] = fact;
    else this.data.facts.push(fact);
    this._save();
    return fact;
  }

  // Findings
  getFindings(projectId) {
    return this.data.findings.filter(f => f.projectId === projectId);
  }

  saveFinding(finding) {
    const idx = this.data.findings.findIndex(f => f.id === finding.id);
    if (idx >= 0) this.data.findings[idx] = finding;
    else this.data.findings.push(finding);
    this._save();
    return finding;
  }

  // Recommendations
  getRecommendations(projectId) {
    return this.data.recommendations.filter(r => r.projectId === projectId);
  }

  saveRecommendation(rec) {
    const idx = this.data.recommendations.findIndex(r => r.id === rec.id);
    if (idx >= 0) this.data.recommendations[idx] = rec;
    else this.data.recommendations.push(rec);
    this._save();
    return rec;
  }

  // Outcomes
  getOutcomes(projectId) {
    return this.data.outcomes.filter(o => o.projectId === projectId);
  }

  saveOutcome(outcome) {
    const idx = this.data.outcomes.findIndex(o => o.id === outcome.id);
    if (idx >= 0) this.data.outcomes[idx] = outcome;
    else this.data.outcomes.push(outcome);
    this._save();
    return outcome;
  }

  // AI Router Config
  getAIRouterConfig(workspaceId) {
    if (!this.data.aiRouterConfigs) this.data.aiRouterConfigs = [];
    return this.data.aiRouterConfigs.find(c => c.workspaceId === workspaceId) || null;
  }

  saveAIRouterConfig(config) {
    if (!this.data.aiRouterConfigs) this.data.aiRouterConfigs = [];
    const idx = this.data.aiRouterConfigs.findIndex(c => c.workspaceId === config.workspaceId);
    if (idx >= 0) this.data.aiRouterConfigs[idx] = config;
    else this.data.aiRouterConfigs.push(config);
    this._save();
    return config;
  }

  // AI Routing Logs
  getAIRoutingLogs(workspaceId) {
    if (!this.data.aiRoutingLogs) return [];
    return this.data.aiRoutingLogs.filter(l => l.workspaceId === workspaceId);
  }

  saveAIRoutingLog(log) {
    if (!this.data.aiRoutingLogs) this.data.aiRoutingLogs = [];
    this.data.aiRoutingLogs.push(log);
    this._save();
    return log;
  }

  clearAll() {
    this.data = this._getDefaultState();
    this._save();
  }

  reset() {
    this.clearAll();
  }
}

export const dataStore = new DataStore();
export default dataStore;
