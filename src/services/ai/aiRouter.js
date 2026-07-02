import { GeminiProvider, GroqProvider, LocalMockProvider } from './providers';
import { dataStore } from '../dataStore';
import { lemmaClient } from '../lemmaClient';

export const AI_ROUTER_CONFIG = {
  models: {
    gemini: import.meta.env.VITE_GEMINI_MODEL || 'gemini-1.5-flash',
    groq: import.meta.env.VITE_GROQ_MODEL || 'llama-3.1-8b-instant',
  },
  timeoutMs: parseInt(import.meta.env.VITE_AI_TIMEOUT_MS) || 8000, 
  retryLimit: parseInt(import.meta.env.VITE_AI_RETRY_LIMIT) || 1, 
  backoffMs: parseInt(import.meta.env.VITE_AI_BACKOFF_MS) || 1000, 
  cooldownMs: parseInt(import.meta.env.VITE_AI_COOLDOWN_MS) || 30000, 
};

class AIRouter {
  constructor() {
    this.providers = {};
    this.providerHealth = {};
    this.telemetry = {
      totalRequests: 0,
      totalSuccesses: 0,
      totalFailures: 0,
      estimatedTokensUsed: 0,
    };

    // Register initial providers
    this.registerProvider('gemini', new GeminiProvider(import.meta.env.VITE_GEMINI_API_KEY, AI_ROUTER_CONFIG.models.gemini), {
      initialLatencyMs: 310,
      capabilities: ['reasoning', 'structured_json', 'long_context', 'simple_summarization'],
      costPerQuery: 0, // Gemini Flash is free-tier optimized
    });

    this.registerProvider('groq', new GroqProvider(import.meta.env.VITE_GROQ_API_KEY, AI_ROUTER_CONFIG.models.groq), {
      initialLatencyMs: 180,
      capabilities: ['reasoning', 'structured_json', 'fast_generation', 'simple_summarization'],
      costPerQuery: 0.0001, // Low cost but free Groq has limits
    });

    this.registerProvider('local_mock', new LocalMockProvider(), {
      initialLatencyMs: 10,
      capabilities: ['fast_generation', 'simple_summarization', 'reasoning', 'structured_json', 'long_context'],
      costPerQuery: 0, // Free fallback
    });

    // Default capabilities required by each feature
    this.featureRequirements = {
      drift_detection: ['reasoning', 'structured_json'],
      recommendations: ['reasoning', 'structured_json'],
      executive_reports: ['long_context', 'reasoning'],
      timeline_summary: ['fast_generation', 'simple_summarization'],
      connector_summary: ['simple_summarization'],
      notifications: ['simple_summarization'],
      daily_brief: ['reasoning', 'simple_summarization'],
      knowledge_extraction: ['reasoning', 'structured_json'],
      brainstorm_analysis: ['reasoning'],
      dashboard_summary: ['simple_summarization']
    };

    // Fallback preference chains
    this.featurePreferences = {
      dashboard_summary: ['groq', 'gemini', 'local_mock'],
      drift_detection: ['groq', 'gemini', 'local_mock'],
      recommendations: ['gemini', 'groq', 'local_mock'],
      executive_reports: ['gemini', 'groq', 'local_mock'],
      brainstorm_analysis: ['groq', 'gemini', 'local_mock'],
      evidence_summaries: ['gemini', 'groq', 'local_mock'],
      timeline_summary: ['groq', 'local_mock', 'gemini'],
      connector_summary: ['local_mock', 'groq', 'gemini'],
      notifications: ['local_mock', 'groq', 'gemini'],
      daily_brief: ['gemini', 'groq', 'local_mock'],
      knowledge_extraction: ['gemini', 'groq', 'local_mock']
    };
  }

  registerProvider(id, providerInstance, metadata = {}) {
    this.providers[id] = providerInstance;
    this.providerHealth[id] = {
      healthy: true,
      lastError: null,
      consecutiveFailures: 0,
      latencyMs: metadata.initialLatencyMs || 200,
      requestCount: 0,
      fallbackCount: 0,
      successCount: 0,
      unhealthyAt: null,
      averageLatencyMs: metadata.initialLatencyMs || 200,
      capabilities: metadata.capabilities || [],
      costPerQuery: metadata.costPerQuery || 0
    };
  }

  getTelemetry() {
    return {
      providers: this.providerHealth,
      telemetry: this.telemetry
    };
  }

  /**
   * Dynamically evaluate health suitability and preferences to select the best provider
   */
  evaluateProviderSuitability(providerId, feature, preference, options) {
    const health = this.providerHealth[providerId];
    if (!health) return -1000;

    // Cooldown / Auto-recovery check
    if (!health.healthy && providerId !== 'local_mock') {
      const unhealthyAt = health.unhealthyAt;
      if (unhealthyAt && Date.now() - unhealthyAt > AI_ROUTER_CONFIG.cooldownMs) {
        console.log(`[AIRouter] Cooldown elapsed for unhealthy provider: ${providerId}. Re-testing health...`);
        health.healthy = true;
        health.consecutiveFailures = 0;
        health.unhealthyAt = null;
      } else {
        // Still inside cooldown - massive penalty
        return -1000;
      }
    }

    // Base score based on provider quality tier
    let score = 0;
    if (providerId === 'gemini') score = 40;
    else if (providerId === 'groq') score = 30;
    else if (providerId === 'local_mock') score = 10;

    // Capability alignment
    const required = this.featureRequirements[feature] || [];
    const supported = health.capabilities || [];
    let matchCount = 0;
    for (const cap of required) {
      if (supported.includes(cap)) {
        matchCount++;
      } else {
        score -= 25; // Lacks a key required capability
      }
    }
    score += matchCount * 15;

    // Health / Failures penalty
    score -= (health.consecutiveFailures || 0) * 15;
    
    // Latency penalty (lower latency is better)
    score -= (health.averageLatencyMs || 200) / 15;

    // Success rate modifier
    if (health.requestCount > 0) {
      const successRate = (health.successCount || 0) / health.requestCount;
      score += successRate * 20;
    }

    // Routing preference modifier
    if (preference === 'highest_quality') {
      if (providerId === 'gemini') score += 50;
      else if (providerId === 'groq') score += 20;
    } else if (preference === 'lowest_latency') {
      if (providerId === 'groq') score += 50;
      else if (providerId === 'local_mock') score += 20;
    } else if (preference === 'prefer_free') {
      // Sort by cost: higher cost = lower score
      score -= (health.costPerQuery || 0) * 50000;
      if (providerId === 'local_mock') score += 50;
      if (providerId === 'gemini') score += 30; // Gemini Flash is free-tier optimized
    } else if (preference === 'balanced') {
      if (providerId === 'gemini') score += 20;
      if (providerId === 'groq') score += 20;
    }

    return score;
  }

  async generateJSON(prompt, options = {}, schema = null) {
    this.telemetry.totalRequests += 1;
    let triedList = [];

    const feature = options.feature || 'drift_detection';
    const workspaceId = options.workspaceId || 'default-workspace';
    const workflowId = options.workflowId || crypto.randomUUID();
    
    let config = null;
    try {
      config = dataStore.getAIRouterConfig(workspaceId);
    } catch (e) {}

    // Resolve routing preference
    const preference = config?.routingPreference || options.routingPreference || 'balanced';

    // 1. Check if there is an explicit per-feature provider list in workspace settings
    let routingOrder = [];
    if (config && config.featureRouting && config.featureRouting[feature]) {
      routingOrder = [...config.featureRouting[feature]];
    } else if (config && config.providerPriorities) {
      routingOrder = [...config.providerPriorities];
    } else {
      // Standard feature preferences
      routingOrder = [...(this.featurePreferences[feature] || ['gemini', 'groq', 'local_mock'])];
    }

    // 2. Dynamically rank all available providers based on capability, health, and preference
    const rankedProviders = Object.keys(this.providers)
      .map(pId => ({
        id: pId,
        score: this.evaluateProviderSuitability(pId, feature, preference, options)
      }))
      .sort((a, b) => b.score - a.score);

    // Filter out providers that are completely disabled (e.g. score <= -500 due to active cooldown)
    const healthyRankedIds = rankedProviders
      .filter(p => p.score > -500)
      .map(p => p.id);

    // We combine the configured preferences with our health/capability ranked list:
    // We order our final attempt sequence based on the ranked healthy list.
    const finalSequence = healthyRankedIds.length > 0 
      ? healthyRankedIds 
      : ['local_mock']; // always fall back to local_mock if everything is broken

    let result = null;
    let selectedProviderId = null;
    let retryCount = 0;
    let startTimestamp = Date.now();

    for (const providerId of finalSequence) {
      selectedProviderId = providerId;
      const health = this.providerHealth[providerId];
      const provider = this.providers[providerId];
      if (!provider) continue;

      let retriesLeft = AI_ROUTER_CONFIG.retryLimit;
      health.requestCount += 1;
      const callStartTime = Date.now();

      while (retriesLeft >= 0) {
        try {
          console.log(`[AIRouter] Routing ${feature} (Pref: ${preference}) to: ${providerId}`);
          
          result = await this.withTimeout(
            provider.generateJSON(prompt, schema),
            AI_ROUTER_CONFIG.timeoutMs
          );

          if (typeof result !== 'object' || result === null) {
            throw new Error('Returned response is not an object.');
          }

          // Validate metadata if not local mock
          if (providerId !== 'local_mock') {
            const hasRequiredFields = typeof result.issue === 'string' &&
                                       typeof result.impact === 'string' &&
                                       (typeof result.confidence === 'number' || typeof result.confidence === 'string') &&
                                       Array.isArray(result.recovery_suggestions);
            if (!hasRequiredFields && feature === 'drift_detection') {
              throw new Error('Structured output is missing required DriftOS metadata fields.');
            }
          }

          // Success metrics
          const currentLatency = Date.now() - callStartTime;
          health.latencyMs = currentLatency;
          health.averageLatencyMs = Math.round(0.8 * health.averageLatencyMs + 0.2 * currentLatency);
          health.healthy = true;
          health.consecutiveFailures = 0;
          health.unhealthyAt = null;
          health.successCount = (health.successCount || 0) + 1;

          this.telemetry.totalSuccesses += 1;
          const promptLength = prompt.length + JSON.stringify(result).length;
          this.telemetry.estimatedTokensUsed += Math.round(promptLength / 4);

          // Add metadata
          result.routing_log = triedList.length > 0 
            ? `Fallback executed: ${triedList.join(' -> ')} failed. Routed to ${providerId}.`
            : `AI Routing: ${providerId} (${AI_ROUTER_CONFIG.models[providerId] || 'local'})`;
          
          result.evidence_used = result.evidence_used || ['Direct Event'];

          // Explainability Log Object
          const requiredCaps = this.featureRequirements[feature] || [];
          const matchedCaps = (health.capabilities || []).filter(c => requiredCaps.includes(c));
          const reasonSelected = `Selected via ${preference} mode suitability ranking (score: ${Math.round(rankedProviders.find(p => p.id === providerId)?.score || 0)}). Matches required features: [${matchedCaps.join(', ')}].`;
          const routingDecision = `Routed feature '${feature}' to '${providerId}' using model '${AI_ROUTER_CONFIG.models[providerId] || 'local'}'. Fallbacks evaluated: [${finalSequence.filter(p => p !== providerId).join(', ')}].`;

          const logRecord = {
            id: crypto.randomUUID(),
            workspaceId: workspaceId,
            workspace_id: workspaceId, // duplicate for DB
            provider: providerId,
            model: AI_ROUTER_CONFIG.models[providerId] || 'local_mock',
            latency_ms: currentLatency,
            fallback_chain: triedList.join(' -> ') || 'None',
            retry_count: retryCount,
            reason_selected: reasonSelected,
            capabilities_matched: matchedCaps.join(', ') || 'none',
            routing_decision: routingDecision,
            workflow_id: workflowId,
            timestamp: new Date().toISOString()
          };

          // Save to local dataStore
          try {
            dataStore.saveAIRoutingLog(logRecord);
          } catch (e) {
            console.error('[AIRouter] Local datastore routing log write failed:', e);
          }

          // Asynchronously write to Lemma table
          lemmaClient.records.create('ai_routing_logs', logRecord).catch(e => {
            console.warn('[AIRouter] Async Lemma explainability write skipped (Local/Offline Mode):', e.message);
          });

          // Attach logRecord as non-enumerable or simple metadata property
          result._routingLogRecord = logRecord;
          return result;
        } catch (err) {
          console.error(`[AIRouter] Attempt failed with provider ${providerId}:`, err.message);
          retryCount++;

          const isRateLimit = err.message.includes('429') || err.message.toLowerCase().includes('rate limit');
          
          if (isRateLimit && retriesLeft > 0) {
            retriesLeft--;
            await new Promise(r => setTimeout(r, AI_ROUTER_CONFIG.backoffMs));
            continue;
          }

          health.lastError = err.message;
          health.consecutiveFailures += 1;
          if (health.consecutiveFailures >= 2) {
            health.healthy = false;
            health.unhealthyAt = Date.now();
          }
          health.fallbackCount += 1;
          this.telemetry.totalFailures += 1;
          triedList.push(`${providerId} (${err.message.slice(0, 20)})`);
          break; // Try next provider in ranked list
        }
      }
    }

    throw new Error('[AIRouter] All configured AI providers failed, including local fallbacks.');
  }

  withTimeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error('Request timeout')), ms))
    ]);
  }

  resetHealth() {
    Object.keys(this.providerHealth).forEach(k => {
      this.providerHealth[k].healthy = true;
      this.providerHealth[k].consecutiveFailures = 0;
      this.providerHealth[k].unhealthyAt = null;
      this.providerHealth[k].lastError = null;
    });
    console.log('[AIRouter] Provider health statuses reset.');
  }
}

export const aiRouter = new AIRouter();
export default aiRouter;
