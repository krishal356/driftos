import React, { useState, useEffect } from 'react';
import { ProjectProvider, useProject } from './context/ProjectContext';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Dashboard from './pages/Dashboard';
import Kanban from './pages/Kanban';
import DriftCenter from './pages/DriftCenter';
import RecoveryCenter from './pages/RecoveryCenter';
import PromiseTracker from './pages/PromiseTracker';
import DecisionMemory from './pages/DecisionMemory';
import FailureSimulator from './pages/FailureSimulator';
import EvidenceGraph from './pages/EvidenceGraph';
import Integrations from './pages/Integrations';
import ExecutiveReport from './pages/ExecutiveReport';
import Brainstorm from './pages/Brainstorm';
import ProjectWizard from './components/wizard/ProjectWizard';
import AddTaskModal from './components/common/AddTaskModal';
import AddPromiseModal from './components/common/AddPromiseModal';
import AddDecisionModal from './components/common/AddDecisionModal';
import { initializeAutomation } from './services/automation/rules';
import DemoController from './components/common/DemoController';

// Initialize automation event listeners
initializeAutomation();

function AppContent() {
  const { currentProjectId, projects } = useProject();
  const [currentTab, setCurrentTab] = useState('dashboard');
  
  // Modals state
  const [showWizard, setShowWizard] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddPromise, setShowAddPromise] = useState(false);
  const [showAddDecision, setShowAddDecision] = useState(false);

  // Automatically trigger wizard if there are no projects
  useEffect(() => {
    if (projects.length === 0) {
      setShowWizard(true);
    }
  }, [projects]);

  const renderActiveTab = () => {
    switch (currentTab) {
      case 'dashboard':
        return <Dashboard setCurrentTab={setCurrentTab} />;
      case 'integrations':
        return <Integrations />;
      case 'kanban':
        return <Kanban onOpenAddTask={() => setShowAddTask(true)} />;
      case 'drift':
        return <DriftCenter setCurrentTab={setCurrentTab} />;
      case 'recovery':
        return <RecoveryCenter />;
      case 'promises':
        return <PromiseTracker onOpenAddPromise={() => setShowAddPromise(true)} />;
      case 'decisions':
        return <DecisionMemory onOpenAddDecision={() => setShowAddDecision(true)} />;
      case 'simulator':
        return <FailureSimulator />;
      case 'executive_report':
        return <ExecutiveReport />;
      case 'brainstorm':
        return <Brainstorm />;
      case 'activity':
        return <EvidenceGraph />;
      default:
        return <Dashboard setCurrentTab={setCurrentTab} />;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        onOpenWizard={() => setShowWizard(true)} 
      />

      {/* Main Panel */}
      <div className="main-wrapper">
        <Header 
          onOpenWizard={() => setShowWizard(true)}
          onOpenAddTask={() => setShowAddTask(true)}
          onOpenAddPromise={() => setShowAddPromise(true)}
          onOpenAddDecision={() => setShowAddDecision(true)}
        />
        
        <main className="main-content">
          {renderActiveTab()}
        </main>
      </div>

      {/* Modals */}
      {showWizard && (
        <ProjectWizard onClose={() => setShowWizard(false)} />
      )}
      {showAddTask && (
        <AddTaskModal onClose={() => setShowAddTask(false)} />
      )}
      {showAddPromise && (
        <AddPromiseModal onClose={() => setShowAddPromise(false)} />
      )}
      {showAddDecision && (
        <AddDecisionModal onClose={() => setShowAddDecision(false)} />
      )}

      {/* Floating Demo Controller */}
      <DemoController />
    </div>
  );
}

import { WorkspaceProvider } from './context/WorkspaceContext';

export default function App() {
  return (
    <WorkspaceProvider>
      <ProjectProvider>
        <AppContent />
      </ProjectProvider>
    </WorkspaceProvider>
  );
}
