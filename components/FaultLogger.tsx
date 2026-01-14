
import React, { useState, useRef } from 'react';
import { Machine } from '../types';
import { apiService } from '../services/apiService';

interface FaultLoggerProps {
  machines: Machine[];
  onSubmit: (data: { machineName: string; alarmText: string; symptoms: string; image?: string }) => void;
}

const FaultLogger: React.FC<FaultLoggerProps> = ({ machines, onSubmit }) => {
  const [machineId, setMachineId] = useState('');
  const [alarmText, setAlarmText] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const machine = machines.find(m => m.id === machineId);
    if (!machine || !alarmText) return;

    let imageUrl = '';
    if (imageFile) {
      setIsUploading(true);
      try {
        imageUrl = await apiService.uploadToGCS(imageFile, 'faults');
      } catch (err) {
        alert("GCP Storage Error: Failed to upload evidence.");
        setIsUploading(false);
        return;
      }
      setIsUploading(false);
    } else {
      imageUrl = preview || ''; // Fallback for simulated base64 if no real file logic is active
    }

    onSubmit({ 
      machineName: machine.name, 
      alarmText, 
      symptoms, 
      image: imageUrl 
    });
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
      <div className="p-10 border-b border-slate-100 bg-slate-50/50">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Log Fault Event</h2>
        <p className="text-slate-500 mt-2 font-medium">Data will be synced to Cloud SQL and analyzed by MaintAI.</p>
      </div>

      <form onSubmit={handleSubmit} className="p-10 space-y-8">
        {machines.length === 0 ? (
          <div className="p-8 bg-amber-50 border-2 border-dashed border-amber-200 rounded-2xl text-amber-800">
            <p className="font-bold flex items-center gap-3 text-lg">
              <span>⚠️</span> Empty Asset Registry
            </p>
            <p className="text-sm mt-2 opacity-90 leading-relaxed">
              Register equipment in the <strong>Cloud Assets</strong> section before logging incidents.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Asset Category</label>
              <select
                required
                value={machineId}
                onChange={(e) => setMachineId(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-slate-900 font-bold"
              >
                <option value="">Choose Machinery</option>
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Error Signature / Code</label>
              <input
                required
                type="text"
                placeholder="e.g. PLC-FAULT-202"
                value={alarmText}
                onChange={(e) => setAlarmText(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-slate-900 font-bold"
              />
            </div>
          </div>
        )}

        <div className="space-y-3">
          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Diagnostic Observations</label>
          <textarea
            rows={4}
            disabled={machines.length === 0}
            placeholder="What abnormal behaviors are occurring?"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all resize-none text-slate-900 font-medium disabled:opacity-50"
          />
        </div>

        <div className="space-y-3">
          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">GCP Storage Evidence (Photo)</label>
          <div 
            onClick={() => !isUploading && machines.length > 0 && fileInputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center transition-all p-10 border-2 border-dashed rounded-3xl group ${
              machines.length > 0 ? 'cursor-pointer hover:border-blue-500 hover:bg-blue-50 border-slate-200' : 'opacity-50 cursor-not-allowed border-slate-100'
            }`}
          >
            {isUploading && (
              <div className="absolute inset-0 z-10 bg-white/80 backdrop-blur-sm rounded-3xl flex flex-col items-center justify-center">
                 <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                 <p className="text-xs font-black text-blue-600 uppercase tracking-widest">Streaming to GCS...</p>
              </div>
            )}

            {preview ? (
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-slate-200 shadow-xl">
                <img src={preview} alt="Fault Evidence" className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setPreview(null); setImageFile(null); }}
                  className="absolute top-4 right-4 bg-red-600 text-white w-10 h-10 rounded-full text-lg shadow-2xl flex items-center justify-center active:scale-90"
                >
                  ✕
                </button>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform mb-4">📸</div>
                <span className="text-sm font-black text-slate-700">GCP Direct Upload</span>
                <span className="text-xs text-slate-400 mt-1 uppercase tracking-tighter">Authorized Direct-to-Storage Interface</span>
              </>
            )}
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*" 
              onChange={handleImageChange} 
              className="hidden" 
            />
          </div>
        </div>

        <div className="pt-6">
          <button
            type="submit"
            disabled={machines.length === 0 || !machineId || !alarmText || isUploading}
            className="w-full py-6 bg-slate-900 hover:bg-black text-white font-black rounded-2xl shadow-2xl shadow-slate-300 transition-all active:scale-[0.98] flex items-center justify-center gap-4 disabled:opacity-50"
          >
            <span className="text-2xl">🤖</span> GENERATE CLOUD MAINTENANCE PROTOCOL
          </button>
        </div>
      </form>
    </div>
  );
};

export default FaultLogger;
