/**
 * BaseConnector - Abstract base class defining the contract for all evidence connectors.
 * Every source (GitHub, Gmail, Slack, etc.) must extend this class and implement these methods.
 */
export class BaseConnector {
  constructor(connectorId, workspaceId, config = {}) {
    if (this.constructor === BaseConnector) {
      throw new TypeError('Cannot construct BaseConnector instances directly.');
    }
    this.connectorId = connectorId;
    this.workspaceId = workspaceId;
    this.config = config;
  }

  /**
   * Connect to the evidence provider (initiates auth, creates tokens, registers webhooks)
   */
  async connect() {
    throw new Error(`connect() is not implemented on connector: ${this.connectorId}`);
  }

  /**
   * Disconnect from the evidence provider (cleans up auth tokens, tears down webhooks)
   */
  async disconnect() {
    throw new Error(`disconnect() is not implemented on connector: ${this.connectorId}`);
  }

  /**
   * Triggers an incremental, batch, or full synchronization of recent provider events
   */
  async sync() {
    throw new Error(`sync() is not implemented on connector: ${this.connectorId}`);
  }

  /**
   * Normalizes a raw event from this provider into a standardized DriftOS Evidence Signal.
   */
  async normalize(rawEvent) {
    throw new Error(`normalize() is not implemented on connector: ${this.connectorId}`);
  }

  /**
   * Process incoming live webhook events from the provider
   */
  async handleWebhook(payload) {
    throw new Error(`handleWebhook() is not implemented on connector: ${this.connectorId}`);
  }

  /**
   * Performs a health check, returning latency, connection state, and auth credentials health
   */
  async health() {
    throw new Error(`health() is not implemented on connector: ${this.connectorId}`);
  }
}
