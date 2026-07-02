# Agent Workspace Guidelines & Skill Registry

Welcome! This workspace is configured with specialized agent skills to assist in development, architectural decisions, and testing.

## Skill Location
All specialized agent skills are stored under the **`.agents/skills/`** directory in the root of the workspace.

## How to Use These Skills
1. **Identify the Task**: When starting a task, identify which category or skill applies.
2. **Load the Skill**: Read the corresponding `.md` file in `.agents/skills/` using your file viewing tool before executing code or proposing architectures.
3. **Apply Best Practices**: Follow the guidelines, templates, and patterns defined in the skill files.

---

## Skill Catalog by Domain

### 1. Database & Backend
*   **[supabase-postgres-best-practices.md](file:///.agents/skills/supabase-postgres-best-practices.md)** — Core Supabase database rules (with full references in the `references/` subfolder).
*   **[supabase.md](file:///.agents/skills/supabase.md)** & **[supabase-automation.md](file:///.agents/skills/supabase-automation.md)** — Integration, schema management, and automated workflows with Supabase.
*   **[drizzle-orm-expert.md](file:///.agents/skills/drizzle-orm-expert.md)** — Type-safe database queries and migrations using Drizzle ORM.
*   **[neon-postgres.md](file:///.agents/skills/neon-postgres.md)** — Serverless Postgres scaling and connection management.
*   **[trpc-fullstack.md](file:///.agents/skills/trpc-fullstack.md)** — End-to-end type-safe API communication.
*   **[fastapi-templates.md](file:///.agents/skills/fastapi-templates.md)** — High-performance Python backend design.

### 2. Frontend & User Interface
*   **[react-flow-architect.md](file:///.agents/skills/react-flow-architect.md)** & **[react-flow-node-ts.md](file:///.agents/skills/react-flow-node-ts.md)** — Designing and building node-based canvas editors and graph architectures using React Flow.
*   **[react-state-management.md](file:///.agents/skills/react-state-management.md)** — State handling best practices (Zustand, React Context, etc.).
*   **[senior-frontend.md](file:///.agents/skills/senior-frontend.md)** — Modern frontend layouts, responsive designs, and performance optimizations.

### 3. Testing & Quality Assurance
*   **[playwright-skill.md](file:///.agents/skills/playwright-skill.md)** — End-to-end browser and visual testing.
*   **[jest-skill.md](file:///.agents/skills/jest-skill.md)** — Unit and integration testing with Jest.
*   **[browser-testing-with-devtools.md](file:///.agents/skills/browser-testing-with-devtools.md)** — Advanced UI verification using Chrome DevTools.
*   **[awt-e2e-testing.md](file:///.agents/skills/awt-e2e-testing.md)**, **[e2e-testing.md](file:///.agents/skills/e2e-testing.md)**, & **[test-automator.md](file:///.agents/skills/test-automator.md)** — Multi-platform automated testing strategies.

### 4. Agentic Workflows & MCP (Model Context Protocol)
*   **[mcp-tool-developer.md](file:///.agents/skills/mcp-tool-developer.md)** & **[mcp-builder-ms.md](file:///.agents/skills/mcp-builder-ms.md)** — Developing, debugging, and building MCP servers.
*   **[protect-mcp-governance.md](file:///.agents/skills/protect-mcp-governance.md)** — Secure MCP integration and access control rules.
*   **[agentic-actions-auditor.md](file:///.agents/skills/agentic-actions-auditor.md)** & **[brooks-harness.md](file:///.agents/skills/brooks-harness.md)** — Monitoring, auditing, and executing agentic tools safely.
*   **[skill-creator.md](file:///.agents/skills/skill-creator.md)** & **[manage-skills.md](file:///.agents/skills/manage-skills.md)** — Rules for designing new skills and curating the registry.

### 5. API & SDK Development
*   **[vercel-ai-sdk-expert.md](file:///.agents/skills/vercel-ai-sdk-expert.md)** — Constructing LLM streams, tools, and multi-agent systems using Vercel AI SDK.
*   **[api-sdk-generator.md](file:///.agents/skills/api-sdk-generator.md)** — Automated client SDK compilation.
*   **[api-documenter.md](file:///.agents/skills/api-documenter.md)** & **[api-integration.md](file:///.agents/skills/api-integration.md)** — Standards for OpenAPI documentation and third-party integrations.

### 6. Tooling, Environments & Infrastructure
*   **[mise-configurator.md](file:///.agents/skills/mise-configurator.md)** — Managing environment tools and runtimes.
*   **[monorepo-management.md](file:///.agents/skills/monorepo-management.md)** — Standardizing multi-package setups.
*   **[server-management.md](file:///.agents/skills/server-management.md)** & **[linux-shell-scripting.md](file:///.agents/skills/linux-shell-scripting.md)** — Shell utilities and deployment operations.
*   **[ai-native-cli.md](file:///.agents/skills/ai-native-cli.md)** & **[claude-code-guide.md](file:///.agents/skills/claude-code-guide.md)** — Command-line workflows.

### 7. Language & Development Standards
*   **[typescript-advanced-types.md](file:///.agents/skills/typescript-advanced-types.md)** & **[javascript-typescript-typescript-scaffold.md](file:///.agents/skills/javascript-typescript-typescript-scaffold.md)** — TypeScript engineering.
*   **[python-development.md](file:///.agents/skills/python-development.md)** & **[python-development-python-scaffold.md](file:///.agents/skills/python-development-python-scaffold.md)** — Python workspace setups.
*   **[sast-configuration.md](file:///.agents/skills/sast-configuration.md)** — Code linting, security scanning, and static analysis.
*   **[github-actions-advanced.md](file:///.agents/skills/github-actions-advanced.md)**, **[github-actions-templates.md](file:///.agents/skills/github-actions-templates.md)**, & **[ci-cd-and-automation.md](file:///.agents/skills/ci-cd-and-automation.md)** — Automating build and test pipelines.

### 8. Lemma SDK & Platform Development
*   **[lemma-builder.md](file:///.agents/skills/lemma-builder.md)** — Design, construct, import, and test complete Lemma pods (tables, files, functions, agents, workflows, schedules, connectors, surfaces, and apps).
*   **[lemma-user.md](file:///.agents/skills/lemma-user.md)** — Interact with and operate inside an existing Lemma pod workspace as a client or user agent.
*   **[lemma-browser.md](file:///.agents/skills/lemma-browser.md)** — Leverage browser-native agents and browser cores within Lemma workflows.
*   **[lemma-widget.md](file:///.agents/skills/lemma-widget.md)** — Build custom interactive widgets and surfaces inside Lemma apps.
*   **[lemma-liteparse-documents.md](file:///.agents/skills/lemma-liteparse-documents.md)** — Core parsing, indexing, and ingestion patterns for documents and file repositories.

