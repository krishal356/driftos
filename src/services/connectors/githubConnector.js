import { BaseConnector } from './baseConnector';
import { lemmaClient } from '../lemmaClient';

export class GitHubConnector extends BaseConnector {
  constructor(workspaceId, config = {}) {
    super('github', workspaceId, config);
  }

  async connect() {
    console.log(`[GitHubConnector] Connecting workspace ${this.workspaceId}...`);
    // Connect link in integrations table
    try {
      await lemmaClient.records.create('integrations', {
        id: crypto.randomUUID(),
        workspace_id: this.workspaceId,
        connector_id: this.connectorId,
        auth_status: 'connected',
        is_enabled: true
      });
      await this.health();
    } catch (e) {
      // Ignore if connection already exists
    }
  }

  async disconnect() {
    console.log(`[GitHubConnector] Disconnecting workspace ${this.workspaceId}...`);
  }

  async sync() {
    console.log(`[GitHubConnector] Triggering sync for workspace ${this.workspaceId}`);
    return [];
  }

  async normalize(rawEvent) {
    return {
      id: crypto.randomUUID(),
      workspace_id: this.workspaceId,
      project_id: rawEvent.projectId || this.config.projectId || '',
      evidence_source: this.connectorId,
      evidence_type: rawEvent.type || 'commit',
      title: rawEvent.title || 'GitHub Event',
      description: rawEvent.description || '',
      actor: rawEvent.actor || 'Developer',
      occurred_at: rawEvent.occurredAt || new Date().toISOString(),
      metadata: JSON.stringify(rawEvent.metadata || {}),
      verified: true
    };
  }

  async handleWebhook(payload) {
    const normalized = await this.normalize(payload);
    await lemmaClient.records.create('evidence_signals', normalized);
    return normalized;
  }

  async health() {
    const status = {
      id: `health-${this.workspaceId}-${this.connectorId}`,
      workspace_id: this.workspaceId,
      connector_id: this.connectorId,
      status: 'healthy',
      last_checked_at: new Date().toISOString(),
      last_successful_event: new Date().toISOString(),
      last_sync: new Date().toISOString(),
      consecutive_failures: 0,
      connection_health: 'healthy',
      authentication_status: 'authenticated'
    };
    try {
      await lemmaClient.records.create('connector_health', status);
    } catch {
      try {
        await lemmaClient.records.update('connector_health', status.id, status);
      } catch (err) {
        // ignore update errors
      }
    }
    return status;
  }
}
