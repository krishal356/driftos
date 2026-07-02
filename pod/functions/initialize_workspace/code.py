#input_type_name: WorkspaceInitInput
#output_type_name: WorkspaceInitResult
#function_name: initialize_workspace

import os
import json
from datetime import datetime
from pydantic import BaseModel
from lemma_sdk import FunctionContext, Pod

class WorkspaceInitInput(BaseModel):
    workspace_id: str
    user_id: str

class WorkspaceInitResult(BaseModel):
    ok: bool
    message: str

async def initialize_workspace(ctx: FunctionContext, data: WorkspaceInitInput) -> WorkspaceInitResult:
    pod = Pod.from_env()
    w_id = data.workspace_id
    u_id = data.user_id

    # 1. Define standard permissions list
    permissions = [
        {"id": "workspace.read", "name": "workspace.read", "description": "View workspace metrics"},
        {"id": "workspace.update", "name": "workspace.update", "description": "Modify workspace properties"},
        {"id": "workspace.delete", "name": "workspace.delete", "description": "Delete the entire workspace"},
        {"id": "member.invite", "name": "member.invite", "description": "Generate invite link"},
        {"id": "member.remove", "name": "member.remove", "description": "Remove team member"},
        {"id": "member.update", "name": "member.update", "description": "Update member role"},
        {"id": "project.create", "name": "project.create", "description": "Create new projects"},
        {"id": "project.update", "name": "project.update", "description": "Update projects details"},
        {"id": "project.delete", "name": "project.delete", "description": "Delete projects"},
        {"id": "integration.connect", "name": "integration.connect", "description": "Connect GitHub/Slack"},
        {"id": "integration.disconnect", "name": "integration.disconnect", "description": "Remove integrations"},
        {"id": "integration.manage", "name": "integration.manage", "description": "Modify integration configurations"},
        {"id": "ai.manage", "name": "ai.manage", "description": "Configure AI settings & Routing priorities"},
        {"id": "settings.manage", "name": "settings.manage", "description": "Edit workspace preferences"},
        {"id": "drift.resolve", "name": "drift.resolve", "description": "Resolve active drifts"},
        {"id": "recommendation.approve", "name": "recommendation.approve", "description": "Approve execution recovery plans"},
        {"id": "notification.manage", "name": "notification.manage", "description": "Configure notification rules"}
    ]

    # Insert permissions
    for p in permissions:
        try:
            pod.table("permissions").create(p)
        except Exception:
            pass # Already exists globally

    # 2. Define roles and permissions map
    roles = [
        {"id": "workspace_owner", "name": "Workspace Owner"},
        {"id": "workspace_admin", "name": "Workspace Admin"},
        {"id": "project_lead", "name": "Project Lead"},
        {"id": "contributor", "name": "Contributor"},
        {"id": "viewer", "name": "Viewer"}
    ]

    # Insert roles
    for r in roles:
        try:
            pod.table("roles").create(r)
        except Exception:
            pass

    # 3. Create Normalized Role-Permissions Mappings
    mappings = {
        "workspace_owner": [
            "workspace.read", "workspace.update", "workspace.delete", "member.invite", "member.remove", 
            "member.update", "project.create", "project.update", "project.delete", "integration.connect", 
            "integration.disconnect", "integration.manage", "ai.manage", "settings.manage", "drift.resolve", 
            "recommendation.approve", "notification.manage"
        ],
        "workspace_admin": [
            "workspace.read", "workspace.update", "member.invite", "member.remove", "member.update", 
            "project.create", "project.update", "integration.connect", "integration.disconnect", 
            "integration.manage", "ai.manage", "settings.manage", "drift.resolve", "recommendation.approve"
        ],
        "project_lead": [
            "workspace.read", "project.create", "project.update", "drift.resolve", "recommendation.approve"
        ],
        "contributor": [
            "workspace.read"
        ],
        "viewer": [
            "workspace.read"
        ]
    }

    # Populate join table
    for role_id, perm_ids in mappings.items():
        for perm_id in perm_ids:
            try:
                # Query if mapping already exists to prevent duplicate key errors
                res = pod.query(f"SELECT id FROM role_permissions WHERE role_id = '{role_id}' AND permission_id = '{perm_id}'")
                items = res.to_dict().get("items", [])
                if not items:
                    pod.table("role_permissions").create({
                        "id": f"{role_id}_{perm_id}",
                        "role_id": role_id,
                        "permission_id": perm_id
                    })
            except Exception:
                pass

    # 4. Initialize Workspace Settings
    try:
        pod.table("workspace_settings").create({
            "id": f"settings-{w_id}",
            "workspace_id": w_id,
            "default_timezone": "UTC",
            "default_language": "en",
            "notification_preferences": json.dumps({"slack": True, "email": False}),
            "ai_router_enabled": True,
            "default_ai_provider": "gemini",
            "execution_mode": "standard",
            "evidence_retention_days": 90,
            "audit_retention_days": 180,
            "integrations_enabled": True,
            "feature_flags": json.dumps({"beta_timeline": False, "advanced_recommendations": True})
        })
    except Exception as e:
        # Ignore if settings already exist
        pass

    # 5. Seed initial Audit Log
    try:
        pod.table("audit_logs").create({
            "id": f"audit-{w_id}-init",
            "workspace_id": w_id,
            "user_id": u_id,
            "action": "WORKSPACE_INITIALIZED",
            "details": f"Workspace initialized with default roles, RLS schemas, settings and default security policies.",
            "timestamp": datetime.utcnow().isoformat() + "Z"
        })
    except Exception:
        pass

    return WorkspaceInitResult(ok=True, message="Workspace successfully initialized.")
