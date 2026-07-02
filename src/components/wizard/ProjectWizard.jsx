import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { PROJECT_MODES } from '../../data/mockData';
import { X, Trophy, Rocket, Laptop, Target, ArrowRight, UserPlus, Trash } from 'lucide-react';

export default function ProjectWizard({ onClose }) {
  const { createProject } = useProject();
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState('hackathon');
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [teamInput, setTeamInput] = useState('');
  const [team, setTeam] = useState([]);

  const selectMode = (selectedMode) => {
    setMode(selectedMode);
    
    if (selectedMode === 'hackathon') {
      setName('HealthPulse AI');
      setGoal('Build an AI-powered health monitoring dashboard that tracks vitals, predicts health risks, and provides personalized recommendations.');
      setDescription('A real-time health monitoring platform using AI to detect anomalies in vital signs and provide early warnings. Built for the Google Health AI Hackathon.');
      
      const date = new Date(Date.now() + 22 * 60 * 60 * 1000);
      const tzoffset = date.getTimezoneOffset() * 60000; 
      const localISOTime = (new Date(date - tzoffset)).toISOString().slice(0, 16);
      setDeadline(localISOTime);
      setTeam([
        { name: 'Aman Sharma', role: 'Full-Stack Lead' },
        { name: 'Priya Patel', role: 'Frontend Engineer' },
        { name: 'Rahul Kumar', role: 'Backend Engineer' },
        { name: 'Neha Singh', role: 'UI/UX Designer' }
      ]);
    } else if (selectedMode === 'startup') {
      setName('Nexus Launch');
      setGoal('Launch the Nexus platform MVP, close seed round, and onboard first 100 users within 90 days.');
      setDescription('B2B SaaS platform for team collaboration. Targeting Series A within 12 months.');
      
      const date = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000);
      setDeadline(date.toISOString().slice(0, 10));
      setTeam([
        { name: 'Alex Chen', role: 'CEO / Product' },
        { name: 'Jordan Rivera', role: 'CTO' },
        { name: 'Sam Taylor', role: 'Engineering Lead' }
      ]);
    } else if (selectedMode === 'project') {
      setName('CloudSync v2.0');
      setGoal('Deliver CloudSync v2.0 with real-time sync, offline mode, and team workspaces.');
      setDescription('Major version upgrade with 15 new features. Cross-platform support required.');
      
      const date = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000);
      setDeadline(date.toISOString().slice(0, 10));
      setTeam([
        { name: 'Sarah Wilson', role: 'Senior Developer' },
        { name: 'Mike Brown', role: 'Developer' },
        { name: 'Lisa Davis', role: 'Project Manager' }
      ]);
    } else {
      setName('Learn Rust in 30 Days');
      setGoal('Complete the Rust programming language fundamentals and build a CLI tool.');
      setDescription('Self-paced learning challenge with daily goals.');
      
      const date = new Date(Date.now() + 16 * 24 * 60 * 60 * 1000);
      setDeadline(date.toISOString().slice(0, 10));
      setTeam([{ name: 'You', role: 'Builder' }]);
    }
  };

  React.useEffect(() => {
    selectMode('hackathon');
  }, []);

  const handleAddTeamMember = () => {
    if (!teamInput.trim()) return;
    const parts = teamInput.split(':');
    const nameStr = parts[0].trim();
    const roleStr = parts[1] ? parts[1].trim() : 'Contributor';
    setTeam([...team, { name: nameStr, role: roleStr }]);
    setTeamInput('');
  };

  const handleRemoveTeamMember = (index) => {
    setTeam(team.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createProject({
      name,
      mode,
      goal,
      description,
      deadline: new Date(deadline).toISOString(),
      team: team.map(t => ({
        id: t.name.toLowerCase().replace(/\s+/g, '-'),
        name: t.name,
        role: t.role,
        avatar: getModeAvatar(mode),
      })),
    });
    onClose();
  };

  const getModeAvatar = (m) => {
    if (m === 'hackathon') return '🧑‍💻';
    if (m === 'startup') return '🚀';
    if (m === 'project') return '💻';
    return '🎯';
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(0,0,0,0.7)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div className="card-base card-secondary fade-in" style={{
        width: '540px',
        maxWidth: '90%',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="heading-text" style={{ fontSize: '1.1rem', color: '#ffffff' }}>Launch Execution Scope</h3>
          <button className="btn btn-ghost" style={{ height: '30px', width: '30px', padding: 0 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* Step indicator */}
        <div style={{
          height: '4px',
          backgroundColor: 'rgba(255,255,255,0.05)',
          borderRadius: '99px',
          position: 'relative',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          margin: '6px 0',
        }}>
          <div style={{
            position: 'absolute',
            height: '100%',
            left: 0,
            top: 0,
            background: 'var(--primary-gradient)',
            transition: 'width 0.3s ease',
            width: step === 1 ? '50%' : '100%'
          }} />
          <div className="mono-text" style={{
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-secondary)',
            border: `2px solid ${step >= 1 ? 'var(--primary)' : 'var(--border-color)'}`,
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.65rem',
            fontWeight: 700,
            zIndex: 2
          }}>1</div>
          <div className="mono-text" style={{
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-secondary)',
            border: `2px solid ${step >= 2 ? 'var(--primary)' : 'var(--border-color)'}`,
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.65rem',
            fontWeight: 700,
            zIndex: 2
          }}>2</div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span className="section-text" style={{ fontSize: '0.65rem', color: '#71717a' }}>SELECT EXECUTION LENS</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {PROJECT_MODES.map(item => {
                  const isSelected = mode === item.id;
                  return (
                    <div 
                      key={item.id} 
                      onClick={() => selectMode(item.id)}
                      className="card-base"
                      style={{
                        padding: '10px',
                        cursor: 'pointer',
                        backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.05)' : 'rgba(255,255,255,0.01)',
                        borderColor: isSelected ? 'var(--primary)' : 'var(--border-color)'
                      }}
                    >
                      <span style={{ fontSize: '1.2rem', display: 'block', marginBottom: '4px' }}>{item.icon}</span>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ffffff', marginBottom: '2px' }}>{item.name}</div>
                      <div className="caption-text" style={{ fontSize: '0.7rem', lineHeight: 1.3 }}>{item.description}</div>
                    </div>
                  );
                })}
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Project Name</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g. HealthPulse AI"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Ultimate Goal / Deliverable</label>
                <input 
                  type="text" 
                  className="form-input"
                  value={goal} 
                  onChange={(e) => setGoal(e.target.value)} 
                  placeholder="e.g. Build MVP and launch landing page"
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>
                  Next: Parameters <ArrowRight size={14} style={{ marginLeft: '4px' }} />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Project Description</label>
                <textarea 
                  className="form-input"
                  style={{ resize: 'none', height: '60px' }}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe scope parameters..."
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Target Deadline</label>
                <input 
                  type={mode === 'hackathon' ? 'datetime-local' : 'date'}
                  className="form-input"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.65rem' }}>Team Members & Roles</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input 
                    type="text" 
                    className="form-input"
                    value={teamInput}
                    onChange={(e) => setTeamInput(e.target.value)}
                    placeholder="Name:Role (e.g. Priya Patel:Frontend)"
                  />
                  <button type="button" className="btn btn-secondary" onClick={handleAddTeamMember} style={{ height: '36px', width: '40px', padding: 0 }}>
                    <UserPlus size={14} />
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '6px' }}>
                  {team.map((t, idx) => (
                    <div key={idx} className="mono-text" style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--border-color)',
                      fontSize: '0.7rem'
                    }}>
                      <span>{t.name} ({t.role})</span>
                      <button type="button" onClick={() => handleRemoveTeamMember(idx)} style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer', padding: 0, display: 'inline-flex' }}>
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                  Back
                </button>
                <button type="submit" className="btn btn-primary">
                  Scan & Initialize Scope
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
