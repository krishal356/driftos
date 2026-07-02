import { lemmaClient } from './lemmaClient';
import { aiRouter } from './ai/aiRouter';
import { dataStore } from './dataStore';

class EventProcessor {
  constructor() {
    this.processedEventIds = new Set(); // Deduplication cache
  }

  /**
   * Primary entry point for any incoming raw event from connector layers
   */
  async processEvent(workspaceId, connectorId, rawEvent) {
    console.log(`[EventProcessor] Processing event from ${connectorId}...`);

    // 1. Event Validation
    if (!workspaceId || !connectorId || !rawEvent) {
      throw new Error('[EventProcessor] Validation failed: missing core properties.');
    }

    // 2. Event Deduplication
    const eventId = rawEvent.id || `${connectorId}_${Date.now()}_${Math.random()}`;
    if (this.processedEventIds.has(eventId)) {
      console.log(`[EventProcessor] Deduplicated duplicate event ID: ${eventId}`);
      return null;
    }
    this.processedEventIds.add(eventId);

    // Keep cache bounded
    if (this.processedEventIds.size > 1000) {
      const firstKey = this.processedEventIds.values().next().value;
      this.processedEventIds.delete(firstKey);
    }

    // 3. Event Classification & Normalization (Evidence Signal)
    const projectId = rawEvent.projectId || dataStore.getCurrentProject()?.id || '';
    const normalized = {
      id: crypto.randomUUID(),
      workspace_id: workspaceId,
      project_id: projectId,
      evidence_source: connectorId,
      evidence_type: rawEvent.type || 'generic_event',
      title: rawEvent.title || `Incoming Event from ${connectorId}`,
      description: rawEvent.description || '',
      actor: rawEvent.actor || 'unknown',
      occurred_at: rawEvent.occurredAt || new Date().toISOString(),
      metadata: JSON.stringify(rawEvent.metadata || {}),
      verified: true
    };

    // Save Evidence Signal locally
    dataStore.saveActivity({
      id: normalized.id,
      projectId: normalized.project_id,
      type: normalized.evidence_type,
      title: normalized.title,
      author: normalized.actor,
      timestamp: normalized.occurred_at,
      ...rawEvent.metadata
    });

    const activePodId = typeof window !== 'undefined' ? localStorage.getItem('lemma_pod_id') : null;
    if (activePodId) {
      try {
        await lemmaClient.records.create('evidence_signals', normalized);
      } catch (err) {
        console.error('[EventProcessor] Failed to create evidence signal in Lemma:', err);
      }
    }
    console.log(`[EventProcessor] Ingested evidence: "${normalized.title}"`);

    // 4. Deterministic Fact Extraction
    const factId = crypto.randomUUID();
    const fact = {
      id: factId,
      workspace_id: workspaceId,
      project_id: projectId,
      title: `Fact: ${normalized.title}`,
      content: normalized.description || `Event received from ${connectorId} of type ${normalized.evidence_type}`,
      source: connectorId,
      severity: normalized.evidence_type === 'critical_failure' || normalized.title.toLowerCase().includes('block') ? 'high' : 'medium',
      occurred_at: normalized.occurred_at
    };

    // Save Fact locally
    dataStore.saveFact({
      id: fact.id,
      projectId: fact.project_id,
      title: fact.title,
      content: fact.content,
      source: fact.source,
      severity: fact.severity,
      timestamp: fact.occurred_at
    });

    if (activePodId) {
      try {
        await lemmaClient.records.create('facts', fact);
      } catch (err) {
        console.error('[EventProcessor] Failed to save fact to Lemma:', err);
      }
    }
    console.log(`[EventProcessor] Extracted fact: "${fact.title}"`);

    // 5. Synthesize Findings (Interpreted Observations before AI)
    const synthesizedFindings = [];
    const textToScan = `${fact.title} ${fact.content}`.toLowerCase();

    // Heuristics mapping
    if (textToScan.includes('block') || textToScan.includes('delay') || textToScan.includes('stuck') || textToScan.includes('issue')) {
      synthesizedFindings.push({
        title: `Delivery Impediment Warning`,
        content: `A potential execution blocker or delay was identified: "${fact.content}".`,
        category: 'delivery',
        confidence: 90
      });
    }

    if (textToScan.includes('meeting') || textToScan.includes('calendar') || textToScan.includes('overhead')) {
      synthesizedFindings.push({
        title: `Developer Overhead Signal`,
        content: `Observed meetings or focus fragmentation context.`,
        category: 'process',
        confidence: 80
      });
    }

    if (textToScan.includes('broken') || textToScan.includes('promise') || textToScan.includes('missed') || textToScan.includes('fail')) {
      synthesizedFindings.push({
        title: `Commitment Compliance Variance`,
        content: `A delivery promise or milestone deadline was missed, creating variance.`,
        category: 'governance',
        confidence: 95
      });
    }

    // Default observation if no heuristic matches
    if (synthesizedFindings.length === 0) {
      synthesizedFindings.push({
        title: `Observed Activity Pattern`,
        content: `Identified new execution pattern: ${fact.content}`,
        category: 'process',
        confidence: 70
      });
    }

    // Save synthesized findings
    const savedFindings = [];
    for (const f of synthesizedFindings) {
      const finding = {
        id: crypto.randomUUID(),
        workspace_id: workspaceId,
        project_id: projectId,
        title: f.title,
        content: f.content,
        category: f.category,
        confidence: f.confidence,
        occurred_at: new Date().toISOString()
      };

      dataStore.saveFinding({
        id: finding.id,
        projectId: finding.project_id,
        title: finding.title,
        content: finding.content,
        category: finding.category,
        confidence: finding.confidence,
        timestamp: finding.occurred_at
      });

      if (activePodId) {
        try {
          await lemmaClient.records.create('findings', finding);
        } catch (err) {
          console.error('[EventProcessor] Failed to save finding to Lemma:', err);
        }
      }
      savedFindings.push(finding);
    }
    console.log(`[EventProcessor] Synthesized ${savedFindings.length} findings.`);

    // 6. Rule Engine check on Findings (Rules Before AI)
    const anomalyDetected = this.evaluateRules(savedFindings);
    if (!anomalyDetected) {
      console.log('[Rule Engine] No execution anomalies detected in findings. Stopping pipeline. No AI agent invoked.');
      return normalized;
    }

    console.log('[Rule Engine] Anomaly detected in Findings! Triggering AI routing engine...');

    // If active pod is set, match task & block it inside Lemma
    if (activePodId) {
      try {
        const tasksRes = await lemmaClient.records.list('tasks');
        const allTasks = tasksRes?.items || tasksRes || [];
        const workspaceTasks = allTasks.filter(t => t.workspace_id === workspaceId);
        
        let matchedTask = null;
        const textToMatch = `${normalized.title} ${normalized.description}`.toLowerCase();
        
        if (textToMatch.includes('stripe') || textToMatch.includes('payment') || textToMatch.includes('subscription')) {
          matchedTask = workspaceTasks.find(t => t.title.toLowerCase().includes('payment'));
        } else if (textToMatch.includes('scope') || textToMatch.includes('agreement') || textToMatch.includes('client')) {
          matchedTask = workspaceTasks.find(t => t.title.toLowerCase().includes('landing') || t.title.toLowerCase().includes('analytics'));
        } else if (textToMatch.includes('meeting') || textToMatch.includes('calendar')) {
          matchedTask = workspaceTasks.find(t => t.title.toLowerCase().includes('database') || t.title.toLowerCase().includes('schema'));
        } else if (textToMatch.includes('slack') || textToMatch.includes('credentials')) {
          matchedTask = workspaceTasks.find(t => t.title.toLowerCase().includes('design') || t.title.toLowerCase().includes('token'));
        }

        if (!matchedTask && workspaceTasks.length > 0) {
          matchedTask = workspaceTasks.find(t => t.status !== 'done') || workspaceTasks[0];
        }

        if (matchedTask) {
          console.log(`[Rule Engine] Setting task "${matchedTask.title}" (${matchedTask.id}) to blocked inside Lemma.`);
          await lemmaClient.records.update('tasks', matchedTask.id, { status: 'blocked' });
        }
      } catch (err) {
        console.error('[Rule Engine] Failed to query/update tasks in Lemma:', err);
      }
    }

    // Trigger AI Execution to perform drift analysis and recovery suggestions
    await this.triggerAIExecution(workspaceId, projectId, [fact], savedFindings, activePodId, normalized, connectorId);

    return normalized;
  }

  /**
   * Evaluates rules on the synthesized findings
   */
  evaluateRules(findings) {
    return findings.some(f => f.confidence >= 80 || f.category === 'delivery');
  }

  /**
   * Invokes specialized AI Routing Engine to generate drift analysis & recommendations
   */
  async triggerAIExecution(workspaceId, projectId, facts, findings, activePodId, evidenceSignal, connectorId) {
    console.log(`[AI Engine] Invoking specialized Agent for workspace ${workspaceId}...`);
    try {
      const prompt = `
        You are the DriftOS Lead Execution Intelligence Agent. An execution anomaly was flagged.
        
        FACTS:
        ${JSON.stringify(facts.map(f => ({ title: f.title, content: f.content, severity: f.severity })), null, 2)}
        
        FINDINGS:
        ${JSON.stringify(findings.map(fd => ({ title: fd.title, content: fd.content, category: fd.category, confidence: fd.confidence })), null, 2)}
        
        Analyze this execution drift. Output a strictly valid JSON object matching the following structure:
        {
          "issue": "Detailed description of the execution drift cause",
          "impact": "What is the cascading impact on project milestones and timelines",
          "confidence": 90,
          "evidence_used": ["List of sources that confirmed this drift, e.g. Slack, GitHub, Jira"],
          "recovery_suggestions": [
            "Specific, actionable remediation step 1",
            "Specific, actionable remediation step 2",
            "Specific, actionable remediation step 3"
          ]
        }
      `;

      // Call AI Router with options to prioritize drift_detection config and workspace preferences
      const analysis = await aiRouter.generateJSON(prompt, { feature: 'drift_detection', workspaceId });
      const routingLogRecord = analysis._routingLogRecord || {};

      // Save Drift record
      const driftId = `drift-${crypto.randomUUID().slice(0, 8)}`;
      
      const evidenceIds = evidenceSignal ? evidenceSignal.id : '';
      const factIds = facts.map(f => f.id).join(',');
      const findingIds = findings.map(fd => fd.id).join(',');

      // Look up any related promises or decisions
      const relatedPromises = dataStore.data.promises ? dataStore.data.promises.filter(p => p.projectId === projectId || p.project_id === projectId) : [];
      const promiseIds = relatedPromises.map(p => p.id).join(',');

      const relatedDecisions = dataStore.data.decisions ? dataStore.data.decisions.filter(d => d.projectId === projectId || d.project_id === projectId) : [];
      const decisionIds = relatedDecisions.map(d => d.id).join(',');

      const driftRecord = {
        id: driftId,
        workspace_id: workspaceId,
        project_id: projectId || '',
        drift_type: findings.some(f => f.category === 'delivery') ? 'dependency' : 'deadline',
        severity: 'high',
        actual_state: 'blocked',
        expected_state: 'on_track',
        detected_at: new Date().toISOString(),
        resolved: false,
        task_id: projectId ? `task-${projectId}` : '',
        description: JSON.stringify(analysis),
        workflow_run_id: routingLogRecord.workflow_id || '',
        evidence_ids: evidenceIds,
        fact_ids: factIds,
        finding_ids: findingIds,
        promise_ids: promiseIds,
        decision_ids: decisionIds,
        connector_source: connectorId || 'event_bus',
        rule_ids: 'rule-anomaly-delivery-confidence',
        ai_provider: routingLogRecord.provider || 'local_mock',
        ai_model: routingLogRecord.model || 'local_mock',
        latency: routingLogRecord.latency_ms || 0,
        retry_count: routingLogRecord.retry_count || 0,
        fallback_chain: routingLogRecord.fallback_chain || 'None',
        capability_match: routingLogRecord.capabilities_matched || 'none',
        routing_decision: routingLogRecord.routing_decision || '',
        prompt_version: 'v1.2-lead-eto'
      };

      // Save local drift
      dataStore.saveDrift({
        id: driftRecord.id,
        projectId: driftRecord.project_id,
        type: driftRecord.drift_type,
        severity: driftRecord.severity,
        detectedAt: driftRecord.detected_at,
        title: analysis.issue ? analysis.issue.split('.')[0] : 'Execution Drift',
        description: analysis.issue,
        cause: 'Task blocked',
        impact: analysis.impact,
        confidence: analysis.confidence,
        suggestions: analysis.recovery_suggestions,
        evidenceUsed: analysis.evidence_used,
        routingLog: analysis.routing_log || '',
        status: 'active',
        // Trace details
        workflowRunId: driftRecord.workflow_run_id,
        evidenceIds: driftRecord.evidence_ids,
        factIds: driftRecord.fact_ids,
        findingIds: driftRecord.finding_ids,
        promiseIds: driftRecord.promise_ids,
        decisionIds: driftRecord.decision_ids,
        connectorSource: driftRecord.connector_source,
        ruleIds: driftRecord.rule_ids,
        aiProvider: driftRecord.ai_provider,
        aiModel: driftRecord.ai_model,
        latency: driftRecord.latency,
        retryCount: driftRecord.retry_count,
        fallbackChain: driftRecord.fallback_chain,
        capabilityMatch: driftRecord.capability_match,
        routingDecision: driftRecord.routing_decision,
        promptVersion: driftRecord.prompt_version
      });

      if (activePodId) {
        try {
          await lemmaClient.records.create('drifts', driftRecord);
        } catch (err) {
          console.error('[AI Engine] Failed to save drift to Lemma:', err);
        }
      }

      // Write Recommendations to Recommendations Datastore/Table
      if (analysis.recovery_suggestions && analysis.recovery_suggestions.length > 0) {
        const assignees = ['Rahul Kumar', 'Priya Patel', 'Neha Singh', 'Aman Sharma'];
        for (let idx = 0; idx < analysis.recovery_suggestions.length; idx++) {
          const sug = analysis.recovery_suggestions[idx];
          const recId = `rec-${crypto.randomUUID().slice(0, 8)}`;
          const recRecord = {
            id: recId,
            workspace_id: workspaceId,
            project_id: projectId || '',
            drift_id: driftId,
            title: `Actionable Intervention #${idx + 1}`,
            action: sug,
            impact_estimate: idx === 0 ? 'High efficiency recovery (saves ~3 days)' : 'Moderate risk reduction',
            owner: assignees[idx % assignees.length],
            status: 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };

          // Save to local dataStore
          dataStore.saveRecommendation(recRecord);

          // Save to Lemma table
          if (activePodId) {
            try {
              await lemmaClient.records.create('recommendations', recRecord);
            } catch (err) {
              console.error('[AI Engine] Failed to save recommendation to Lemma:', err);
            }
          }
        }
      }

      // Write Notification entry
      const notificationRecord = {
        id: crypto.randomUUID(),
        workspace_id: workspaceId,
        title: `Drift Alert: Anomaly Detected`,
        message: analysis.issue,
        channel: 'in_app',
        status: 'unread'
      };

      if (activePodId) {
        try {
          await lemmaClient.records.create('notifications', notificationRecord);
        } catch (err) {}
      }

      // Write Audit Log entry
      const auditRecord = {
        id: crypto.randomUUID(),
        workspace_id: workspaceId,
        action: 'DRIFT_DETECTED',
        details: `Auto-ingested drift: ${analysis.issue}. Confidence: ${analysis.confidence}%.`,
        timestamp: new Date().toISOString()
      };

      if (activePodId) {
        try {
          await lemmaClient.records.create('audit_logs', auditRecord);
        } catch (err) {}
      }

      console.log(`[AI Engine] Successfully analyzed & logged Drift: ${driftId}`);
    } catch (err) {
      console.error('[AI Engine] Failed to log drift:', err.message);
    }
  }
}

export const eventProcessor = new EventProcessor();
export default eventProcessor;
