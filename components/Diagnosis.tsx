
import React, { useState } from 'react';
import { DiagnosisResult, Alarm } from '../types';

interface DiagnosisProps {
  alarm: Partial<Alarm>;
  result: DiagnosisResult;
  onBack: () => void;
  onResolve: () => void;
}

const Diagnosis: React.FC<DiagnosisProps> = ({ alarm, result, onBack, onResolve }) => {
  const [checkedItems, setCheckedItems] = useState<number[]>([]);

  const toggleItem = (index: number) => {
    setCheckedItems(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const progress = Math.round((checkedItems.length / result.checklist.length) * 100);

  const getSourceIcon = (source?: string) => {
    switch(source) {
      case 'HISTORY': return '🧠';
      case 'MANUAL': return '📄';
      default: return '🌐';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-800 flex items-center gap-2 font-medium">
          <span>←</span> Back to Dashboard
        </button>
        <div className="flex gap-3 w-full md:w-auto">
          <button onClick={() => window.print()} className="flex-1 md:flex-none px-6 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 font-semibold hover:bg-slate-50 flex items-center justify-center gap-2">
            <span>🖨️</span> Print Report
          </button>
          <button onClick={onResolve} className="flex-1 md:flex-none px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 shadow-lg shadow-green-100 flex items-center justify-center gap-2">
            <span>✅</span> Resolve Job
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
          <div className="flex justify-between items-start">
            <div>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 inline-block">AI Diagnostic Report</span>
              <h3 className="text-3xl font-bold text-slate-900">{alarm.machineName}</h3>
              <p className="text-slate-500 mt-1 font-medium">{alarm.alarmText}</p>
            </div>
            {result.referencedDocs && result.referencedDocs.length > 0 && (
              <div className="hidden md:block text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Sources Found</p>
                <div className="flex flex-wrap gap-2 justify-end">
                  {result.referencedDocs.map(doc => (
                    <span key={doc} className="px-2 py-1 bg-slate-800 text-white text-[9px] font-bold rounded uppercase">{doc}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-8 space-y-10">
          {/* AI Summary */}
          <section className="space-y-4">
            <h4 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <span className="text-blue-500">🤖</span> Virtual Engineer Synthesis
            </h4>
            <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100 text-slate-700 leading-relaxed italic text-lg">
              "{result.summary}"
            </div>
          </section>

          {/* Safety First */}
          {result.safetyWarnings.length > 0 && (
            <div className="p-6 bg-red-50 border-l-4 border-red-600 rounded-r-2xl space-y-3">
              <h4 className="text-red-700 font-black flex items-center gap-2 uppercase tracking-tight">
                ⚠️ Critical Safety Protocols
              </h4>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {result.safetyWarnings.map((w, i) => (
                  <li key={i} className="text-red-600 text-xs font-bold flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-600 rounded-full"></span> {w}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Root Causes */}
            <section className="space-y-4">
              <h4 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="text-amber-500">🔍</span> Probable Root Causes
              </h4>
              <div className="space-y-4">
                {result.rankedCauses.map((rc, idx) => (
                  <div key={idx} className="p-5 bg-white rounded-2xl border border-slate-100 hover:border-amber-200 transition-all shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg" title={`Source: ${rc.source}`}>{getSourceIcon(rc.source)}</span>
                        <h5 className="font-bold text-slate-800">{rc.cause}</h5>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400">{rc.probability}%</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">{rc.description}</p>
                    <div className="mt-3 flex items-center gap-1">
                      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tighter">Information Source:</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter italic">{rc.source || 'GENERAL'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Checklist */}
            <section className="space-y-4">
              <div className="flex justify-between items-end">
                <h4 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <span className="text-green-500">📋</span> Troubleshooting Checklist
                </h4>
                <span className="text-[10px] font-bold text-slate-400">{progress}% Verified</span>
              </div>
              <div className="space-y-2 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                {result.checklist.map((item, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => toggleItem(idx)}
                    className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all ${
                      checkedItems.includes(idx) ? 'bg-green-100 text-green-800' : 'bg-white border border-slate-100 hover:shadow-md'
                    }`}
                  >
                    <div className={`mt-1 w-5 h-5 rounded flex items-center justify-center border-2 ${
                      checkedItems.includes(idx) ? 'bg-green-600 border-green-600' : 'border-slate-300'
                    }`}>
                      {checkedItems.includes(idx) && <span className="text-white text-[10px] font-bold">✓</span>}
                    </div>
                    <p className={`text-sm font-semibold ${item.isSafetyCritical && !checkedItems.includes(idx) ? 'text-red-700' : ''}`}>
                      {item.step}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Diagnosis;
