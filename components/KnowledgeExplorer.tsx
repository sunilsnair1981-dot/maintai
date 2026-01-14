
import React, { useState } from 'react';
import { Alarm, Machine } from '../types';

interface KnowledgeExplorerProps {
  history: Alarm[];
  machines: Machine[];
}

const KnowledgeExplorer: React.FC<KnowledgeExplorerProps> = ({ history, machines }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const learnings = history.filter(h => h.actualCause);
  const indexedMachines = machines.filter(m => m.indexingStatus === 'COMPLETED');

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold flex items-center gap-3">
            <span className="text-blue-400">🧠</span> Semantic Brain
          </h2>
          <p className="text-slate-400 mt-2 max-w-xl">
            View the technical "Digital Twins" of your machinery. MaintAI continuously cross-references these blueprints with real-world fault history.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Core Intelligence</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-600 text-xs">History Records</span>
                <span className="font-bold text-blue-600">{history.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600 text-xs">Indexed Assets</span>
                <span className="font-bold text-green-600">{indexedMachines.length}</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-600 p-6 rounded-2xl text-white shadow-lg">
            <h4 className="font-bold mb-2">OCR Readiness</h4>
            <p className="text-[10px] opacity-80 leading-relaxed">
              When you upload manuals, MaintAI performs semantic chunking. This allows the Virtual Engineer to "recall" specific pages during a crisis.
            </p>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-8">
          {/* Documentation Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider px-2">Digitized Machinery</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {indexedMachines.map(m => (
                <div key={m.id} className="bg-white border border-slate-100 rounded-2xl p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-xl text-green-600">📘</div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{m.name}</h4>
                    <p className="text-[10px] text-slate-400">Indexed: {new Date(m.lastIndexedAt!).toLocaleDateString()}</p>
                    <div className="flex gap-1 mt-2">
                      {m.knowledgeTags?.slice(0, 3).map(t => (
                        <span key={t} className="text-[8px] bg-slate-50 text-slate-400 px-1.5 py-0.5 rounded border border-slate-100 uppercase">{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              {indexedMachines.length === 0 && (
                <div className="col-span-2 p-10 border-2 border-dashed border-slate-100 rounded-2xl text-center text-slate-400">
                  <p className="text-xs">No documentation has been indexed yet. Go to Asset Manager to start.</p>
                </div>
              )}
            </div>
          </div>

          {/* Historical Learnings */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
             <div className="p-4 border-b border-slate-50 bg-slate-50/50">
               <input 
                  type="text" 
                  placeholder="Filter semantic history..." 
                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
               />
             </div>
             <div className="divide-y divide-slate-50">
                {learnings.length > 0 ? learnings.map(l => (
                   <div key={l.id} className="p-6 hover:bg-slate-50 transition-colors">
                      <div className="flex justify-between mb-2">
                        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase">{l.machineName}</span>
                        <span className="text-[10px] text-slate-300 mono">{l.id}</span>
                      </div>
                      <h4 className="font-bold text-slate-800 text-sm">Fault: {l.alarmText}</h4>
                      <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <p className="text-xs font-bold text-slate-700">Root Cause: {l.actualCause}</p>
                        <p className="text-[10px] text-slate-400 mt-1 italic">{l.remarks}</p>
                      </div>
                   </div>
                )) : (
                  <div className="p-12 text-center text-slate-400 text-xs">No historical patterns logged yet.</div>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeExplorer;
