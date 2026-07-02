/**
 * Concrete AI Providers for DriftOS
 * 
 * Implements actual HTTP REST connections for Google Gemini Developer API and
 * Groq Cloud completions API using the configured free-tier models.
 */

export class AIProvider {
  async generateJSON(prompt, schema) {
    throw new Error('generateJSON() not implemented');
  }
}

/**
 * 🤖 Gemini Developer API Provider (Free-tier compatible)
 */
export class GeminiProvider extends AIProvider {
  constructor(apiKey, model) {
    super();
    this.apiKey = apiKey || '';
    this.model = model || 'gemini-1.5-flash';
  }

  async generateJSON(prompt, schema) {
    if (!this.apiKey) {
      throw new Error('Gemini API Key is not configured.');
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API Error (HTTP ${response.status}): ${errorText || response.statusText}`);
    }

    const data = await response.json();
    const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textContent) {
      throw new Error('Empty response returned from Gemini.');
    }

    try {
      return JSON.parse(textContent.trim());
    } catch (e) {
      console.warn('[GeminiProvider] Failed to parse JSON response. Raw output:', textContent);
      throw new Error('Invalid JSON returned by Gemini Model.');
    }
  }
}

/**
 * 🤖 Groq Cloud API Provider (Free-tier compatible)
 */
export class GroqProvider extends AIProvider {
  constructor(apiKey, model) {
    super();
    this.apiKey = apiKey || '';
    this.model = model || 'llama-3.1-8b-instant';
  }

  async generateJSON(prompt, schema) {
    if (!this.apiKey) {
      throw new Error('Groq API Key is not configured.');
    }

    const url = 'https://api.groq.com/openai/v1/chat/completions';
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'You are a DriftOS Execution Intelligence agent. Analyze evidence signals and return strictly valid JSON objects matching requested schemas.'
          },
          { role: 'user', content: prompt }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.1
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq API Error (HTTP ${response.status}): ${errorText || response.statusText}`);
    }

    const data = await response.json();
    const textContent = data.choices?.[0]?.message?.content;
    if (!textContent) {
      throw new Error('Empty response returned from Groq.');
    }

    try {
      return JSON.parse(textContent.trim());
    } catch (e) {
      console.warn('[GroqProvider] Failed to parse JSON response. Raw output:', textContent);
      throw new Error('Invalid JSON returned by Groq Model.');
    }
  }
}

/**
 * 🤖 Local Mock Provider (Instant fallback for rate-limits or offline presentations)
 */
export class LocalMockProvider extends AIProvider {
  async generateJSON(prompt, schema) {
    console.log('[LocalMockProvider] Generating local fallback response...');
    
    const promptLower = prompt.toLowerCase();
    
    let issue = 'An unexpected delay in milestone delivery was detected.';
    let impact = 'Downstream tasks and client integrations may experience cascading schedule shifts.';
    let suggestions = [
      'Split task into independent, parallel deliverables',
      'Reassign key modules to active team members',
      'Renegotiate current milestone deadlines with stakeholders'
    ];

    if (promptLower.includes('github') || promptLower.includes('api blocker') || promptLower.includes('lemma')) {
      issue = 'Database connection validation errors blocking landing page analytics API tests.';
      impact = 'Prevents completion of frontend telemetry reporting integration.';
      suggestions = [
        'Establish mock database connection fallbacks in client service controllers',
        'Verify schema synchronization parameters in Lemma client config',
        'Temporarily bypass real database validation checks during local tests'
      ];
    } else if (promptLower.includes('slack') || promptLower.includes('payment')) {
      issue = 'Blocked progress on payments and subscriptions integration due to missing vendor credentials.';
      impact = 'Pushes payment portal release timeline past the immediate target milestone.';
      suggestions = [
        'Configure local mock merchant profiles for verification',
        'Reallocate developer resources to unblocked UI items',
        'Escalate configuration settings credentials access request to administrators'
      ];
    } else if (promptLower.includes('jira') || promptLower.includes('anomalies')) {
      issue = 'Critical path delay: AI anomaly detection model task remains In Progress 1 day before deadline.';
      impact = 'Risk of deploying dashboard screens without functional execution intelligence alerts.';
      suggestions = [
        'Shift target completion dates by 24 hours',
        'Integrate local rule-based warning mocks for frontend demo presentations',
        'Focus resources exclusively on unblocking prompt schema parsers'
      ];
    }

    return {
      issue,
      impact,
      confidence: 90,
      recovery_suggestions: suggestions
    };
  }
}
