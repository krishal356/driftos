/**
 * Reusable Mock payloads for DriftOS Demo Mode.
 * Fully isolates demo-specific structures from the core connector implementations.
 */

export const mockPayloads = {
  github: {
    blocker: {
      type: 'commit',
      title: 'GitHub Commit: CRITICAL dependency block on payment integration',
      description: 'Rahul Kumar merged PR #45: Added stripe client setup. WARNING: Stripe API call is blocked by invalid server response in Lemma sandbox connection.',
      actor: 'Rahul Kumar',
      metadata: { branch: 'main', pr_id: 45, commit_sha: 'e5f2a1b' }
    },
    clean: {
      type: 'commit',
      title: 'GitHub Commit: Update layout flexgrid configurations',
      description: 'Neha Singh modified app sidebar component responsive widths for mobile view.',
      actor: 'Neha Singh',
      metadata: { branch: 'layout-fixes', commit_sha: 'a2b3c4d' }
    }
  },
  slack: {
    blocker: {
      type: 'message',
      title: 'Slack Message: Aman Sharma - blocked on payment credential setup',
      description: 'Aman Sharma: payments module is stuck. We have no keys configuration settings available in local storage.',
      actor: 'Aman Sharma',
      metadata: { channel: '#dev-driftos' }
    },
    clean: {
      type: 'message',
      title: 'Slack Message: Priya Patel - analytics test passed',
      description: 'Priya Patel: Completed Google Analytics pixel validation tests. All green.',
      actor: 'Priya Patel',
      metadata: { channel: '#general' }
    }
  },
  jira: {
    blocker: {
      type: 'ticket_update',
      title: 'Jira Action: AI drift detection task status delay warning',
      description: 'Task "Develop AI Anomaly Detection Model" moved to In Progress. Time left to due date: 1 day.',
      actor: 'Aman Sharma',
      metadata: { ticket_id: 'DRIFT-102', status: 'In Progress', daysToDeadline: 1 }
    },
    clean: {
      type: 'ticket_update',
      title: 'Jira Action: DB scheme resolved',
      description: 'Task "Design database schemas" changed from In Progress to Resolved.',
      actor: 'Rahul Kumar',
      metadata: { ticket_id: 'DRIFT-08', status: 'Resolved' }
    }
  },
  gmail: {
    blocker: {
      type: 'email',
      title: 'Gmail Alert: Missing contract scope agreements',
      description: 'Subject: Scope Revision. From client: We will delay approving the final phase scope agreement until next week.',
      actor: 'Client Manager',
      metadata: { thread_id: 'g-992a', priority: 'high' }
    }
  },
  googleCalendar: {
    blocker: {
      type: 'meeting',
      title: 'Calendar Meeting: Project review rescheduled',
      description: 'The weekly alignment meeting was cancelled by organizers. Rescheduled to next Friday.',
      actor: 'Project Sponsor',
      metadata: { event_id: 'cal-887', duration: 60 }
    }
  }
};
