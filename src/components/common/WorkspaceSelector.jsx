import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useWorkspace } from '../../context/WorkspaceContext';
import { Plus, ChevronDown, Check } from 'lucide-react';

export default function WorkspaceSelector({ onOpenCreateWorkspace }) {
  const { workspaces, activeWorkspaceId, selectWorkspace } = useWorkspace();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });

  const active = workspaces.find(w => w.id === activeWorkspaceId);

  // Calculate dropdown position relative to viewport
  useEffect(() => {
    if (open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
      });
    }
  }, [open]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target) &&
        dropdownRef.current && !dropdownRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const dropdownMenu = open ? createPortal(
    <div
      ref={dropdownRef}
      style={{
        position: 'fixed',
        top: dropdownPos.top,
        left: dropdownPos.left,
        width: dropdownPos.width,
        background: '#1a1a1e',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '8px',
        padding: '4px',
        zIndex: 9999,
        boxShadow: '0 12px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)',
        animation: 'fadeIn 0.12s ease-out',
      }}
    >
      {workspaces.map(w => {
        const isSelected = w.id === activeWorkspaceId;
        return (
          <div
            key={w.id}
            onClick={() => { selectWorkspace(w.id); setOpen(false); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '7px 10px',
              borderRadius: '5px',
              fontSize: '0.8125rem',
              cursor: 'pointer',
              color: isSelected ? '#ffffff' : 'var(--text-secondary)',
              background: isSelected ? 'rgba(92, 95, 255, 0.08)' : 'transparent',
              transition: 'background 0.1s',
            }}
            onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = isSelected ? 'rgba(92, 95, 255, 0.08)' : 'transparent'; }}
          >
            <span>💼 {w.name}</span>
            {isSelected && <Check size={12} style={{ color: 'var(--primary)', flexShrink: 0 }} />}
          </div>
        );
      })}
    </div>,
    document.body
  ) : null;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
    }}>
      {/* Trigger button */}
      <div
        ref={triggerRef}
        onClick={() => setOpen(!open)}
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '4px',
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '6px',
          color: '#ffffff',
          padding: '6px 8px',
          fontSize: '0.8125rem',
          cursor: 'pointer',
          userSelect: 'none',
          height: '28px',
          transition: 'background 0.15s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.8rem' }}>
          💼 {active?.name || 'Select Workspace'}
        </span>
        <ChevronDown
          size={12}
          style={{
            color: '#71717a',
            flexShrink: 0,
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.15s',
          }}
        />
      </div>

      {/* Create workspace button */}
      <button
        onClick={onOpenCreateWorkspace}
        className="btn btn-secondary"
        style={{ width: '28px', height: '28px', padding: 0, flexShrink: 0 }}
        title="Create New Workspace"
      >
        <Plus size={14} />
      </button>

      {/* Portal dropdown */}
      {dropdownMenu}
    </div>
  );
}
