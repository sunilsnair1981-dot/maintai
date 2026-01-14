
import React, { useState, useEffect } from 'react';
import { AppView, User, CloudStatus } from '../types';
import { apiService } from '../services/apiService';

interface LayoutProps {
  children: React.ReactNode;
  currentView: AppView;
  setView: (view: AppView) => void;
  user: User | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, setView, user, onLogout }) => {
  const [cloudHealth, setCloudHealth] = useState<CloudStatus[]>([]);

  useEffect(() => {
    const check = async () => {
      const status = await apiService.getCloudStatus();
      setCloudHealth(status);
    };
    check();
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!user) return <>{children}</>;

  const menuItems = [
    { id: 'DASHBOARD' as AppView, label: 'Live Alarms', icon: '🚨' },
    { id: 'LOG_FAULT' as AppView, label: 'Log New Fault', icon: '📝' },
    { id: 'KNOWLEDGE_BASE' as AppView, label: 'Knowledge Base', icon: '🧠' },
    { id: 'HISTORY' as AppView, label: 'Alarm History', icon: '📜' },
  ];

  const adminItems = user.role === 'MANAGER' ? [
    { id: 'ADD_MACHINE' as AppView, label: 'Cloud Assets', icon: '🏗️' },
    { id: 'CLOUD_CONFIG' as AppView, label: 'GCP Cluster', icon: '🔌' }
  ] : [];

  const isCloudOnline = cloudHealth.length > 0 && cloudHealth.every(c => c.status === 'ONLINE');

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col hidden md:flex shadow-xl border-r border-slate-800">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <span className="text-blue-400">⚡</span> MaintAI
            </h1>
            <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-tighter font-semibold">
              {isCloudOnline ? 'GCP Native Mode' : 'Local Hybrid Mode'}
            </p>
          </div>
          <div 
            title={isCloudOnline ? "All GCP Services Online" : "GCP Services Offline - Operating in Local Hybrid Mode"}
            className={`w-2.5 h-2.5 rounded-full ${isCloudOnline ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`}
          />
        </div>

        <div className="flex-1 p-4 space-y-8 overflow-y-auto">
          <nav className="space-y-2">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4 mb-2">Operations</p>
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-all ${
                  currentView === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-400 hover:bg-slate-800'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>

          {adminItems.length > 0 && (
            <nav className="space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4 mb-2">Enterprise Admin</p>
              {adminItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-all ${
                    currentView === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </nav>
          )}
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <div className="mb-4">
             <p className="text-[9px] font-bold text-slate-500 uppercase mb-2">GCP Status</p>
             <div className="space-y-1">
               {cloudHealth.map(s => (
                 <div key={s.service} className="flex justify-between items-center">
                   <span className="text-[9px] text-slate-400">{s.service}</span>
                   <span className={`text-[8px] font-bold ${s.status === 'ONLINE' ? 'text-green-500' : 'text-amber-500'}`}>
                     {s.status}
                   </span>
                 </div>
               ))}
             </div>
          </div>
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold text-sm shadow-inner border border-blue-400/30">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden text-ellipsis">
              <p className="text-sm font-semibold truncate text-white">{user.name}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider">{user.role}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full text-left px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-2 group"
          >
            <span className="group-hover:translate-x-1 transition-transform text-lg">🚪</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center shadow-md">
          <h1 className="font-bold flex items-center gap-2">
            <span className="text-blue-400 text-xl">⚡</span> MaintAI
          </h1>
          <button onClick={onLogout} className="text-xs text-slate-400 font-bold border border-slate-700 px-3 py-1.5 rounded-lg active:bg-slate-800">LOG OUT</button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-10">
          {children}
        </div>

        {/* Mobile Nav */}
        <nav className="md:hidden bg-white border-t border-slate-200 flex justify-around p-2 shadow-2xl safe-area-bottom">
          {[...menuItems, ...adminItems].map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                currentView === item.id ? 'text-blue-600 bg-blue-50/50' : 'text-slate-400'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-[10px] mt-1 font-bold">{item.label}</span>
            </button>
          ))}
        </nav>
      </main>
    </div>
  );
};

export default Layout;
