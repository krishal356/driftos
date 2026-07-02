import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { lemmaClient } from '../services/lemmaClient';
import { useLiveRecords } from 'lemma-sdk/react';
import { richMockData } from '../data/richMockData';

const WorkspaceContext = createContext(null);

export const CURRENT_USER_ID = '00000000-0000-0000-0000-000000000001';

export function WorkspaceProvider({ children }) {
  const [activePodId, setActivePodId] = useState(() => {
    if (typeof window !== 'undefined') {
      return import.meta.env.VITE_LEMMA_POD_ID || localStorage.getItem('lemma_pod_id') || '';
    }
    return '';
  });
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(
    () => localStorage.getItem('driftos_active_workspace_id') || ''
  );
  const [error, setError] = useState(null);

  // Dynamically resolve Pod ID if not already available
  useEffect(() => {
    const resolvePod = async () => {
      if (activePodId) return;
      try {
        const orgs = await lemmaClient.organizations.list();
        const orgItems = orgs?.items || orgs || [];
        if (orgItems.length > 0) {
          const orgId = orgItems[0].id;
          const pods = await lemmaClient.pods.list({ organizationId: orgId });
          const podItems = pods?.items || pods || [];
          if (podItems.length > 0) {
            const resolvedId = podItems[0].id;
            setActivePodId(resolvedId);
            localStorage.setItem('lemma_pod_id', resolvedId);
            console.log('[DriftOS] Dynamically resolved Lemma Pod ID:', resolvedId);
          }
        }
      } catch (err) {
        console.error('[DriftOS] Failed to resolve active pod from Lemma backend:', err);
      }
    };
    resolvePod();
  }, [activePodId]);

  useEffect(() => {
    if (activePodId) {
      lemmaClient.setPodId(activePodId);
    }
  }, [activePodId]);

  // Live subscription to workspaces
  const { records: lemmaWorkspaces } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'workspaces',
    enabled: !!activePodId,
  });

  // Merge Lemma workspaces with rich mock workspaces as fallbacks/primary data
  const workspaces = React.useMemo(() => {
    const list = [...(lemmaWorkspaces || [])];
    richMockData.workspaces.forEach(mock => {
      if (!list.some(w => w.id === mock.id || w.slug === mock.slug)) {
        list.push(mock);
      }
    });
    return list;
  }, [lemmaWorkspaces]);

  // Live subscription to workspace settings for the active workspace
  const { records: settings } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'workspace_settings',
    enabled: !!activePodId && !!activeWorkspaceId,
  });

  // Live subscription to workspace members
  const { records: members } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'workspace_members',
    enabled: !!activePodId && !!activeWorkspaceId,
  });

  // Live subscription to role permissions join table
  const { records: rolePermissions } = useLiveRecords({
    client: lemmaClient,
    podId: activePodId || undefined,
    tableName: 'role_permissions',
    enabled: !!activePodId,
  });

  // Resolve current active workspace object
  const currentWorkspace = workspaces?.find(w => w.id === activeWorkspaceId) || workspaces[0] || null;
  const currentSettings = settings?.find(s => s.workspace_id === activeWorkspaceId) || null;

  // Resolve the current user's membership row and role
  const currentUserMembership = members?.find(
    m => m.workspace_id === activeWorkspaceId
  );
  const currentUserRole = currentUserMembership ? currentUserMembership.role_id : 'workspace_owner';

  // Set initial workspace if none selected
  useEffect(() => {
    if (!activeWorkspaceId && workspaces && workspaces.length > 0) {
      const firstId = workspaces[0].id;
      setActiveWorkspaceId(firstId);
      localStorage.setItem('driftos_active_workspace_id', firstId);
    }
  }, [activeWorkspaceId, workspaces]);

  // Workspace Switcher hook
  const selectWorkspace = useCallback((id) => {
    setActiveWorkspaceId(id);
    localStorage.setItem('driftos_active_workspace_id', id);
    setError(null);
  }, []);

  // Cache all permissions for the current user role
  const currentUserPermissions = React.useMemo(() => {
    const permMap = {};
    if (currentUserRole === 'workspace_owner') {
      return { all: true };
    }
    if (rolePermissions && currentUserRole) {
      rolePermissions
        .filter(rp => rp.role_id === currentUserRole)
        .forEach(rp => {
          permMap[rp.permission_id] = true;
        });
    }
    return permMap;
  }, [currentUserRole, rolePermissions]);

  // Granular Permission Validation
  const hasPermission = useCallback((permissionName) => {
    if (currentUserPermissions.all) return true;
    return !!currentUserPermissions[permissionName];
  }, [currentUserPermissions]);

  // Create Workspace API action
  const createWorkspace = useCallback(async (name, slug, timezone = 'UTC') => {
    setError(null);
    try {
      const existing = workspaces?.find(w => w.slug === slug);
      if (existing) {
        throw new Error('Duplicate workspace slug. Please choose a unique name.');
      }

      const workspaceId = crypto.randomUUID();

      // 1. Create workspace record
      const newWorkspace = await lemmaClient.records.create('workspaces', {
        id: workspaceId,
        name,
        slug,
        timezone,
        created_by: CURRENT_USER_ID,
      });

      // 2. Seed standard permissions list
      const permissions = [
        { id: "workspace.read", name: "workspace.read", description: "View workspace metrics" },
        { id: "workspace.update", name: "workspace.update", description: "Modify workspace properties" },
        { id: "workspace.delete", name: "workspace.delete", description: "Delete the entire workspace" },
        { id: "member.invite", name: "member.invite", description: "Generate invite link" },
        { id: "member.remove", name: "member.remove", description: "Remove team member" },
        { id: "member.update", name: "member.update", description: "Update member role" },
        { id: "project.create", name: "project.create", description: "Create new projects" },
        { id: "project.update", name: "project.update", description: "Update projects details" },
        { id: "project.delete", name: "project.delete", description: "Delete projects" },
        { id: "integration.connect", name: "integration.connect", description: "Connect GitHub/Slack" },
        { id: "integration.disconnect", name: "integration.disconnect", description: "Remove integrations" },
        { id: "integration.manage", name: "integration.manage", description: "Modify integration configurations" },
        { id: "ai.manage", name: "ai.manage", description: "Configure AI settings & Routing priorities" },
        { id: "settings.manage", name: "settings.manage", description: "Edit workspace preferences" },
        { id: "drift.resolve", name: "drift.resolve", description: "Resolve active drifts" },
        { id: "recommendation.approve", name: "recommendation.approve", description: "Approve execution recovery plans" },
        { id: "notification.manage", name: "notification.manage", description: "Configure notification rules" }
      ];

      for (const p of permissions) {
        try {
          await lemmaClient.records.create('permissions', p);
        } catch (e) {
          // Ignore if exists
        }
      }

      // 3. Define roles
      const roles = [
        { id: "workspace_owner", name: "Workspace Owner" },
        { id: "workspace_admin", name: "Workspace Admin" },
        { id: "project_lead", name: "Project Lead" },
        { id: "contributor", name: "Contributor" },
        { id: "viewer", name: "Viewer" }
      ];

      for (const r of roles) {
        try {
          await lemmaClient.records.create('roles', r);
        } catch (e) {
          // Ignore if exists
        }
      }

      // 4. Create Role-Permissions mappings
      const mappings = {
        workspace_owner: [
          "workspace.read", "workspace.update", "workspace.delete", "member.invite", "member.remove", 
          "member.update", "project.create", "project.update", "project.delete", "integration.connect", 
          "integration.disconnect", "integration.manage", "ai.manage", "settings.manage", "drift.resolve", 
          "recommendation.approve", "notification.manage"
        ],
        workspace_admin: [
          "workspace.read", "workspace.update", "member.invite", "member.remove", "member.update", 
          "project.create", "project.update", "integration.connect", "integration.disconnect", 
          "integration.manage", "ai.manage", "settings.manage", "drift.resolve", "recommendation.approve"
        ],
        project_lead: [
          "workspace.read", "project.create", "project.update", "drift.resolve", "recommendation.approve"
        ],
        contributor: [
          "workspace.read"
        ],
        viewer: [
          "workspace.read"
        ]
      };

      for (const [role_id, perm_ids] of Object.entries(mappings)) {
        for (const perm_id of perm_ids) {
          try {
            await lemmaClient.records.create('role_permissions', {
              id: `${role_id}_${perm_id}`,
              role_id,
              permission_id: perm_id
            });
          } catch (e) {
            // Ignore if exists
          }
        }
      }

      // 5. Initialize Workspace Settings
      try {
        await lemmaClient.records.create('workspace_settings', {
          id: `settings-${workspaceId}`,
          workspace_id: workspaceId,
          default_timezone: timezone,
          default_language: "en",
          notification_preferences: JSON.stringify({ slack: true, email: false }),
          ai_router_enabled: true,
          default_ai_provider: "gemini",
          execution_mode: "standard",
          evidence_retention_days: 90,
          audit_retention_days: 180,
          integrations_enabled: true,
          feature_flags: JSON.stringify({ beta_timeline: false, advanced_recommendations: true }),
          integration_settings: JSON.stringify({}),
          evidence_defaults: JSON.stringify({
            required_confidence: 85,
            auto_resolve_drift: false,
            notify_threshold: "medium"
          })
        });
      } catch (e) {
        // Ignore if exists
      }

      // 6. Create membership row
      await lemmaClient.records.create('workspace_members', {
        id: crypto.randomUUID(),
        workspace_id: workspaceId,
        role_id: 'workspace_owner',
        status: 'active',
        joined_at: new Date().toISOString(),
      });

      selectWorkspace(workspaceId);
      return newWorkspace;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [workspaces, selectWorkspace]);

  // Generate invite token link
  const generateInviteLink = useCallback(async (roleId = 'contributor') => {
    if (!hasPermission('member.invite')) {
      throw new Error('Unauthorized: Only admins and owners can invite members.');
    }

    // Role escalation protection
    if (roleId === 'workspace_owner' && currentUserRole !== 'workspace_owner') {
      throw new Error('Unauthorized: Only the workspace owner can invite another owner.');
    }

    const token = crypto.randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await lemmaClient.records.create('invite_tokens', {
      token,
      workspace_id: activeWorkspaceId,
      role_id: roleId,
      created_by: CURRENT_USER_ID,
      usage_limit: 1,
      usage_count: 0,
      invitation_status: 'active',
      invitation_type: 'link',
      expires_at: expiresAt.toISOString(),
    });

    return `https://driftos.app/invite/${token}`;
  }, [activeWorkspaceId, hasPermission, currentUserRole]);

  // Accept and Join Workspace
  const joinWorkspace = useCallback(async (token) => {
    setError(null);
    try {
      let invite;
      try {
        invite = await lemmaClient.records.get('invite_tokens', token);
      } catch {
        throw new Error('Invalid invitation token.');
      }

      if (!invite || invite.invitation_status !== 'active' || invite.revoked_at) {
        throw new Error('This invitation has been revoked or is no longer active.');
      }

      if (new Date(invite.expires_at) < new Date()) {
        throw new Error('This invitation has expired.');
      }

      if (invite.usage_count >= invite.usage_limit) {
        throw new Error('This invitation link has reached its maximum usage limit.');
      }

      const isAlreadyMember = members?.some(m => m.workspace_id === invite.workspace_id);
      if (isAlreadyMember) {
        selectWorkspace(invite.workspace_id);
        return;
      }

      await lemmaClient.records.create('workspace_members', {
        id: crypto.randomUUID(),
        workspace_id: invite.workspace_id,
        role_id: invite.role_id,
        status: 'active',
        joined_at: new Date().toISOString(),
      });

      await lemmaClient.records.update('invite_tokens', token, {
        usage_count: invite.usage_count + 1,
        invitation_status: invite.usage_count + 1 >= invite.usage_limit ? 'accepted' : 'active',
        accepted_at: new Date().toISOString(),
        accepted_by: CURRENT_USER_ID,
      });

      selectWorkspace(invite.workspace_id);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [members, selectWorkspace]);

  return (
    <WorkspaceContext.Provider value={{
      workspaces: workspaces || [],
      activeWorkspaceId,
      activePodId,
      currentWorkspace,
      currentSettings,
      currentUserRole,
      currentUserPermissions,
      members: members || [],
      error,
      selectWorkspace,
      createWorkspace,
      generateInviteLink,
      joinWorkspace,
      hasPermission,
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export const useWorkspace = () => useContext(WorkspaceContext);
