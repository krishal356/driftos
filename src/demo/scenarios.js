/**
 * Reusable Demo Scenarios Engine for DriftOS
 * 
 * Defines multiple realistic project failure & success stressors,
 * feeding events directly through the production connector and pipeline layers.
 */
import { mockPayloads } from './mockPayloads';
import { integrationManager } from '../services/integrationManager';

export const SCENARIOS = [
  {
    id: 'developer_behind',
    name: 'Developer Falls Behind',
    description: 'A critical Jira ticket is marked In Progress with only 1 day remaining, with no matching commits.',
    connectorId: 'jira',
    payload: mockPayloads.jira.blocker
  },
  {
    id: 'scope_creep',
    name: 'Scope Creep / Client Revision',
    description: 'An incoming email from client delays signing the scope agreement while tasks keep expanding.',
    connectorId: 'gmail',
    payload: mockPayloads.gmail.blocker
  },
  {
    id: 'blocked_pr',
    name: 'Blocked Pull Request / API Issue',
    description: 'GitHub commit report shows crucial Stripe backend connection blocked in sandboxed trials.',
    connectorId: 'github',
    payload: mockPayloads.github.blocker
  },
  {
    id: 'missed_commitment',
    name: 'Missed Calendar Meeting',
    description: 'A key synchronization meeting is cancelled/postponed, causing a dependency delay.',
    connectorId: 'google-calendar',
    payload: mockPayloads.googleCalendar.blocker
  },
  {
    id: 'dependency_blocked',
    name: 'Dependency Blocked Slack Message',
    description: 'A team member alerts on Slack that they are blocked on credentials setup.',
    connectorId: 'slack',
    payload: mockPayloads.slack.blocker
  },
  {
    id: 'recovery_successful',
    name: 'Recovery Successful',
    description: 'Healthy Github commit is pushed, demonstrating automated restoration and skip triggers.',
    connectorId: 'github',
    payload: mockPayloads.github.clean
  }
];

class ScenarioEngine {
  /**
   * Executes a predefined scenario by piping the payload into the production Integration Layer
   */
  async runScenario(workspaceId, projectId, scenarioId) {
    const scenario = SCENARIOS.find(s => s.id === scenarioId);
    if (!scenario) {
      throw new Error(`Scenario ${scenarioId} not found.`);
    }

    console.log(`[ScenarioEngine] Triggering scenario: "${scenario.name}"...`);

    // Build raw event from demo configuration
    const eventPayload = {
      ...scenario.payload,
      id: `${scenarioId}-event-${Date.now()}`,
      projectId: projectId || '',
      isMock: true // Set isMock flag to bypass billing tool calls
    };

    // Pipeline through production ingestion
    const normalized = await integrationManager.ingestEvent(workspaceId, scenario.connectorId, eventPayload);
    return normalized;
  }
}

export const scenarioEngine = new ScenarioEngine();
export default scenarioEngine;
