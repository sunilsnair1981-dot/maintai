
import React, { useState } from 'react';
import { Machine } from '../types';
import { apiService } from '../services/apiService';

interface AssetManagerProps {
  machines: Machine[];
  onAdd: (machine: Machine) => void;
  onUpdate: (machine: Machine) => void;
  onDelete: (machineId: string) => void;
}

const AssetManager: React.FC<AssetManagerProps> = ({ machines, onAdd, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingMachine, setEditingMachine] = useState<Machine | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    make: '',
    modelNo: '',
    year: new Date().getFullYear(),
    remarks: ''
  });
  
  const [manual, setManual] = useState<File | null>(null);

  const resetForm = () => {
    setFormData({ name: '', make: '', modelNo: '', year: new Date().getFullYear(), remarks: '' });
    setManual(null);
    setIsEditing(false);
    setEditingMachine(null);
  };

  const handleEdit = (machine: Machine) => {
    setFormData({
      name: machine.name,
      make: machine.make,
      modelNo: machine.modelNo,
      year: machine.year,
      remarks: machine.remarks || ''
    });
    setEditingMachine(machine);
    setIsEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    let manualUrl = editingMachine?.manualName || '';
    
    // Cloud Integration Example: Direct GCS Upload
    // Fix: Using the correct method name 'uploadToGCS' from apiService
    if (manual) {
      manualUrl = await apiService.uploadToGCS(manual, 'manuals');
    }
    
    if (editingMachine) {
      const updatedMachine: Machine = {
        ...editingMachine,
        ...formData,
        manualName: manualUrl,
        indexingStatus: manual ? 'PENDING' : editingMachine.indexingStatus
      };
      onUpdate(updatedMachine);
    } else {
      const newMachine: Machine = {
        id: `M-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        ...formData,
        manualName: manualUrl,
        indexingStatus: manual ? 'PENDING' : 'NONE'
      };
      onAdd(newMachine);
    }

    setIsSubmitting(false);
    resetForm();
  };

  const handleStartIndexing = async (machineId: string) => {
    setProcessingId(machineId);
    try {
      const updated = await apiService.processMachineManual(machineId);
      onUpdate(updated);
    } catch (err) {
      alert("Indexing failed.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex justify-between items-center bg-slate-900 p-8 rounded-3xl text-white shadow-2xl">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-3">
            <span className="text-blue-400">🏗️</span> Cloud Asset Manager
          </h2>
          <p className="text-slate-400 mt-2">Scale your factory's digital twins on Google Cloud Infrastructure</p>
        </div>
        {isEditing && (
          <button onClick={resetForm} className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl border border-slate-700 font-bold transition-all">
            Discard Changes
          </button>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-2">Core Registry</h4>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Display Name</label>
                <input required type="text" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="Manufacturer" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl" value={formData.make} onChange={e => setFormData({...formData, make: e.target.value})} />
                <input placeholder="Model ID" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl" value={formData.modelNo} onChange={e => setFormData({...formData, modelNo: e.target.value})} />
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-2">Manual Indexing</h4>
              <div className="space-y-4">
                <input type="file" className="hidden" id="manual-upload" onChange={e => setManual(e.target.files?.[0] || null)} />
                <label htmlFor="manual-upload" className={`flex items-center gap-4 px-4 py-6 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${manual ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                  <span className="text-3xl">{manual ? '📄' : '☁️'}</span>
                  <div>
                    <p className="text-xs font-black truncate max-w-[150px]">{manual ? manual.name : 'Upload PDF Manual'}</p>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase">Cloud Storage Entry</p>
                  </div>
                </label>
              </div>
            </div>
          </div>
          <button type="submit" disabled={isSubmitting || !formData.name} className={`w-full py-5 text-white font-black rounded-2xl shadow-xl transition-all ${isEditing ? 'bg-amber-600' : 'bg-blue-600 active:scale-95'}`}>
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                COMMITTING TO CLOUD...
              </span>
            ) : isEditing ? 'UPDATE CLOUD RECORD' : 'REGISTER IN CLOUD REGISTRY'}
          </button>
        </form>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">Cloud Asset Fleet</h3>
          <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-2 py-1 rounded-full uppercase">Global Sync Active</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {machines.map((m) => (
            <div key={m.id} className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-2xl transition-all group overflow-hidden relative">
              {processingId === m.id && (
                <div className="absolute inset-0 bg-blue-900/95 z-30 flex flex-col items-center justify-center text-white">
                  <div className="w-10 h-10 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="text-[10px] font-black tracking-widest uppercase">GCP Analysis Loop...</p>
                </div>
              )}
              <div>
                <div className="flex justify-between items-start mb-6">
                   <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-xs">
                     AI
                   </div>
                   <div className="flex flex-col items-end">
                      <span className="text-[10px] font-mono text-slate-400 mb-1">{m.id}</span>
                      {m.indexingStatus === 'PENDING' && (
                        <button onClick={() => handleStartIndexing(m.id)} className="text-[8px] bg-blue-600 text-white font-black px-2 py-1 rounded shadow-lg shadow-blue-200 animate-pulse">
                          INDEX CLOUD STORAGE
                        </button>
                      )}
                   </div>
                </div>
                <h4 className="text-lg font-black text-slate-900 leading-tight mb-1">{m.name}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-4">{m.make} // {m.modelNo}</p>
                
                {m.knowledgeTags && (
                  <div className="flex flex-wrap gap-1 mb-6">
                    {m.knowledgeTags.map(tag => (
                      <span key={tag} className="text-[9px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100 uppercase">{tag}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-6 border-t border-slate-50">
                <button onClick={() => handleEdit(m)} className="flex-1 py-2.5 bg-slate-50 text-slate-600 text-[10px] font-black rounded-xl uppercase hover:bg-slate-100 transition-colors">Modify</button>
                <button onClick={() => onDelete(m.id)} className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors">🗑️</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssetManager;
