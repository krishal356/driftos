import { GitHubConnector } from './connectors/githubConnector';
import { GmailConnector } from './connectors/gmailConnector';
import { GoogleCalendarConnector } from './connectors/googleCalendarConnector';
import { GoogleDocsConnector } from './connectors/googleDocsConnector';
import { GoogleDriveConnector } from './connectors/googleDriveConnector';
import { JiraConnector } from './connectors/jiraConnector';
import { SlackConnector } from './connectors/slackConnector';
import { lemmaClient } from './lemmaClient';
import { eventProcessor } from './eventProcessor';

class IntegrationManager {
  constructor() {
    this.connectorClasses = {
      'github': GitHubConnector,
      'gmail': GmailConnector,
      'google-calendar': GoogleCalendarConnector,
      'google-docs': GoogleDocsConnector,
      'google-drive': GoogleDriveConnector,
      'jira': JiraConnector,
      'slack': SlackConnector
    };
    this.instances = {}; // Cache of active connector instances: { "workspaceId_connectorId": Instance }
  }

  /**
   * Resolves and returns a cached or new connector instance
   */
  getConnector(workspaceId, connectorId, config = {}) {
    const key = `${workspaceId}_${connectorId}`;
    if (!this.instances[key]) {
      const ConnectorClass = this.connectorClasses[connectorId];
      if (!ConnectorClass) {
        throw new Error(`Connector registry lookup failed for: ${connectorId}`);
      }
      this.instances[key] = new ConnectorClass(workspaceId, config);
    }
    return this.instances[key];
  }

  /**
   * Connects an integration for a workspace
   */
  async connect(workspaceId, connectorId, config = {}) {
    const connector = this.getConnector(workspaceId, connectorId, config);
    await connector.connect();
    
    // Log connection event
    await this.logEvent(workspaceId, connectorId, 'CONNECTION_ESTABLISHED', 'SUCCESS', {
      details: `Connected integration ${connectorId} to workspace ${workspaceId}.`
    });

    return connector;
  }

  /**
   * Disconnects an integration for a workspace
   */
  async disconnect(workspaceId, connectorId) {
    const connector = this.getConnector(workspaceId, connectorId);
    await connector.disconnect();
    
    // Update integration status in datastore
    const integrations = await lemmaClient.records.list('integrations');
    const matched = integrations?.find(
      i => i.workspace_id === workspaceId && i.connector_id === connectorId
    );
    if (matched) {
      await lemmaClient.records.delete('integrations', matched.id);
    }

    // Clear health records
    const healthId = `health-${workspaceId}-${connectorId}`;
    try {
      await lemmaClient.records.delete('connector_health', healthId);
    } catch (e) {}

    // Log disconnection event
    await this.logEvent(workspaceId, connectorId, 'CONNECTION_TERMINATED', 'SUCCESS', {
      details: `Disconnected integration ${connectorId} from workspace ${workspaceId}.`
    });

    const key = `${workspaceId}_${connectorId}`;
    delete this.instances[key];
  }

  async ingestEvent(workspaceId, connectorId, rawEvent) {
    const isMock = rawEvent.isMock || false;
    const toolCallCost = isMock ? 0 : 1; 

    // Route event through validation, classification, normalization, rule engine, and AI triggers
    const normalized = await eventProcessor.processEvent(workspaceId, connectorId, rawEvent);

    if (normalized) {
      // Track usage log
      await this.logEvent(workspaceId, connectorId, `EVENT_${rawEvent.type || 'SIGNAL'}_INGESTED`, 'SUCCESS', {
        payload_size: JSON.stringify(rawEvent).length,
        tool_calls_count: toolCallCost,
        details: `Normalized evidence: ${normalized.title}`
      });
    }

    return normalized;
  }

  /**
   * Writes telemetric audit records to integration_logs for Composio plan tracking
   */
  async logEvent(workspaceId, connectorId, eventType, status, options = {}) {
    const logId = crypto.randomUUID();
    const payloadSize = options.payload_size || 0;
    const toolCallsCount = options.tool_calls_count || 0;

    // Fetch previous logs to accumulate usage
    let todayCount = toolCallsCount;
    let monthCount = toolCallsCount;

    try {
      const logs = await lemmaClient.records.list('integration_logs');
      const workspaceLogs = logs?.filter(l => l.workspace_id === workspaceId) || [];
      
      const todayStr = new Date().toISOString().split('T')[0];
      const monthStr = new Date().toISOString().slice(0, 7);

      workspaceLogs.forEach(log => {
        const logDate = log.created_at || new Date().toISOString();
        if (logDate.startsWith(todayStr)) {
          todayCount += log.tool_calls_count || 0;
        }
        if (logDate.startsWith(monthStr)) {
          monthCount += log.tool_calls_count || 0;
        }
      });
    } catch (e) {}

    const remainingBudget = Math.max(0, 20000 - monthCount);

    await lemmaClient.records.create('integration_logs', {
      id: logId,
      workspace_id: workspaceId,
      connector_id: connectorId,
      event_type: eventType,
      status: status,
      payload_size: payloadSize,
      tool_calls_count: toolCallsCount,
      tool_calls_today: todayCount,
      tool_calls_this_month: monthCount,
      estimated_monthly_usage: monthCount,
      remaining_budget: remainingBudget,
      provider_used: 'composio',
      last_connector_activity: new Date().toISOString(),
      details: options.details || ''
    });
  }
}

export const integrationManager = new IntegrationManager();
export default integrationManager;
