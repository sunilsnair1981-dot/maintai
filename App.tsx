
import React, { useState, useEffect } from 'react';
import { AppView, User, Alarm, DiagnosisResult, Machine } from './types';
import { MOCK_ALARMS, INITIAL_MACHINES } from './constants';
import Layout from './components/Layout';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import FaultLogger from './components/FaultLogger';
import Diagnosis from './components/Diagnosis';
import Feedback from './components/Feedback';
import AssetManager from './components/AssetManager';
import KnowledgeExplorer from './components/KnowledgeExplorer';
import CloudConfig from './components/CloudConfig';
import { apiService } from './services/apiService';
import { geminiService } from './services/geminiService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('maint_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [machines, setMachines] = useState<Machine[]>([]);
  const [activeAlarms, setActiveAlarms] = useState<Alarm[]>([]);
  const [history, setHistory] = useState<Alarm[]>([]);
  const [view, setView] = useState<AppView>(user ? 'DASHBOARD' : 'LOGIN');
  const [currentAlarm, setCurrentAlarm] = useState<Partial<Alarm> | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [loadingStep, setLoadingStep] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const [m, h] = await Promise.all([
        apiService.getMachines(),
        apiService.getHistory()
      ]);
      setMachines(m.length > 0 ? m : INITIAL_MACHINES);
      setHistory(h);
      const savedActive = localStorage.getItem('maint_active_alarms');
      setActiveAlarms(savedActive ? JSON.parse(savedActive) : MOCK_ALARMS);
    };
    if (user) loadData();
  }, [user]);

  useEffect(() => {
    if (activeAlarms.length > 0) {
      localStorage.setItem('maint_active_alarms', JSON.stringify(activeAlarms));
    }
  }, [activeAlarms]);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem('maint_user', JSON.stringify(u));
    setView('DASHBOARD');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('maint_user');
    setView('LOGIN');
  };

  const handleLogFault = async (data: { machineName: string; alarmText: string; symptoms: string; image?: string }) => {
    setLoadingStep("Processing through Cloud AI...");
    setCurrentAlarm(data);
    try {
      const result = await geminiService.diagnoseFault(
        data.machineName, 
        data.alarmText, 
        data.symptoms, 
        history, 
        machines, 
        data.image
      );
      setDiagnosis(result);
      setView('DIAGNOSIS');
    } catch (error: any) {
      console.error(error);
      alert("AI Service Error: Please ensure you have configured your environment correctly.");
    } finally {
      setLoadingStep(null);
    }
  };

  const handleSelectAlarmForDiagnosis = async (alarm: Alarm) => {
    setLoadingStep("Querying Machine Intelligence...");
    setCurrentAlarm(alarm);
    try {
      const result = await geminiService.diagnoseFault(
        alarm.machineName, 
        alarm.alarmText, 
        alarm.symptoms || 'No reported symptoms.', 
        history, 
        machines, 
        alarm.image
      );
      setDiagnosis(result);
      setView('DIAGNOSIS');
    } catch (error: any) {
      console.error(error);
      alert("AI Service Unreachable. Please try again.");
    } finally {
      setLoadingStep(null);
    }
  };

  const handleResolve = () => setView('FEEDBACK');

  const handleAddMachine = async (newMachine: Machine) => {
    await apiService.saveMachine(newMachine);
    setMachines(prev => [newMachine, ...prev]);
  };

  const handleUpdateMachine = async (updatedMachine: Machine) => {
    await apiService.saveMachine(updatedMachine);
    setMachines(prev => prev.map(m => m.id === updatedMachine.id ? updatedMachine : m));
  };

  const handleDeleteMachine = (machineId: string) => {
    setMachines(prev => {
      const updated = prev.filter(m => m.id !== machineId);
      localStorage.setItem('maint_machines', JSON.stringify(updated));
      return updated;
    });
  };

  const handleFinishFeedback = async (data: { resolved: boolean; actualCause: string; remarks: string }) => {
    if (currentAlarm && currentAlarm.machineName) {
      const resolvedAlarm: Alarm = {
        id: (currentAlarm.id as string) || `ALM-${Math.floor(Math.random() * 1000)}`,
        machineName: currentAlarm.machineName,
        alarmText: (currentAlarm.alarmText as string) || 'Manual Log',
        timestamp: currentAlarm.timestamp || new Date().toISOString(),
        criticality: currentAlarm.criticality || 'INFO' as any,
        status: 'RESOLVED',
        image: currentAlarm.image,
        actualCause: data.actualCause,
        remarks: data.remarks,
        resolutionTimestamp: new Date().toISOString()
      };
      await apiService.recordResolution(resolvedAlarm);
      setHistory(prev => [resolvedAlarm, ...prev]);
      setActiveAlarms(prev => prev.filter(a => a.id !== (currentAlarm.id || '')));
      setView('KNOWLEDGE_BASE');
      setCurrentAlarm(null);
      setDiagnosis(null);
    }
  };

  if (view === 'LOGIN' && !user) return <Login onLogin={handleLogin} />;

  return (
    <Layout currentView={view} setView={setView} user={user} onLogout={handleLogout}>
      {loadingStep && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex flex-col items-center justify-center text-white text-center p-6">
          <div className="w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <h2 className="text-2xl font-bold mt-8">{loadingStep}</h2>
          <p className="mt-2 text-slate-300 animate-pulse font-mono uppercase text-xs tracking-[0.2em]">Synchronizing Semantic Context</p>
        </div>
      )}
      {view === 'DASHBOARD' && <Dashboard alarms={activeAlarms} onDiagnose={handleSelectAlarmForDiagnosis} />}
      {view === 'LOG_FAULT' && <FaultLogger machines={machines} onSubmit={handleLogFault} />}
      {view === 'KNOWLEDGE_BASE' && <KnowledgeExplorer history={history} machines={machines} />}
      {view === 'ADD_MACHINE' && <AssetManager machines={machines} onAdd={handleAddMachine} onUpdate={handleUpdateMachine} onDelete={handleDeleteMachine} />}
      {view === 'CLOUD_CONFIG' && <CloudConfig />}
      {view === 'DIAGNOSIS' && currentAlarm && diagnosis && <Diagnosis alarm={currentAlarm} result={diagnosis} onBack={() => setView('DASHBOARD')} onResolve={handleResolve} />}
      {view === 'FEEDBACK' && currentAlarm && <Feedback machineName={currentAlarm.machineName || 'Unknown Machine'} onFinish={handleFinishFeedback} />}
      {view === 'HISTORY' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
             <div>
               <h2 className="text-2xl font-bold text-slate-800">Audit History</h2>
               <p className="text-slate-500">Full historical trace of all plant interventions</p>
             </div>
          </div>
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] uppercase font-black text-slate-400 tracking-widest border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Asset</th>
                  <th className="px-6 py-4">Alarm Description</th>
                  <th className="px-6 py-4">Resolution Date</th>
                  <th className="px-6 py-4">Root Cause</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map(h => (
                  <tr key={h.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-800">{h.machineName}</p>
                      <p className="text-[10px] text-slate-400 mono uppercase">{h.id}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{h.alarmText}</td>
                    <td className="px-6 py-4 text-slate-400 text-xs mono">
                      {new Date(h.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                       <span className="px-2 py-1 bg-green-50 text-green-700 text-[10px] font-bold rounded uppercase border border-green-100">
                         {h.actualCause || 'RESOLVED'}
                       </span>
                    </td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 text-sm">No historical records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
