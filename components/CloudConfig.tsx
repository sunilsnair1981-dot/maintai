
import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { CloudStatus } from '../types';

const CloudConfig: React.FC = () => {
  const [projectId, setProjectId] = useState(localStorage.getItem('maintai_project_id') || '');
  const [url, setUrl] = useState(localStorage.getItem('maintai_prod_url') || '');
  const [status, setStatus] = useState<CloudStatus[]>([]);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    setIsVerifying(true);
    const s = await apiService.getCloudStatus();
    setStatus(s);
    setIsVerifying(false);
  };

  const handleSaveProject = (id: string) => {
    setProjectId(id);
    localStorage.setItem('maintai_project_id', id);
  };

  const handleSaveUrl = async () => {
    apiService.setProdUrl(url);
    await checkStatus();
  };

  const isCloudOnline = status.length > 0 && status.every(s => s.status === 'ONLINE');
  const actualProjectId = projectId || "[PROJECT_ID]";

  const steps = [
    { 
      title: "1. Create GCP Project", 
      desc: "Go to Cloud Console and create a project.",
      link: "https://console.cloud.google.com/projectcreate",
      done: projectId.length > 5
    },
    { 
      title: "2. Deploy Backend", 
      desc: "Run the command on the right in your terminal.",
      command: `gcloud run deploy maintai-api --source . --project ${actualProjectId} --allow-unauthenticated --update-secrets=API_KEY=GEMINI_API_KEY:latest`,
      done: isCloudOnline
    },
    { 
      title: "3. Link URL", 
      desc: "Paste the 'Service URL' from step 2 below.",
      done: url.includes(".a.run.app")
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="bg-slate-900 rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-4xl font-black tracking-tight flex items-center gap-4">
             <span className="text-blue-400">🔌</span> GCP Cluster Activation
          </h2>
          <p className="text-slate-400 mt-4 max-w-2xl text-lg">
            Your app is currently running in <strong>Local Hybrid Mode</strong>. To activate full factory-wide sync and AI processing, complete the 10% infrastructure bridge below.
          </p>
        </div>
        <div className="absolute -top-10 -right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Progress & Steps */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Activation Progress</h3>
            
            <div className="space-y-10">
              {steps.map((step, i) => (
                <div key={i} className="flex gap-6 relative">
                  {i < steps.length - 1 && <div className={`absolute left-4 top-8 w-0.5 h-10 ${step.done ? 'bg-green-500' : 'bg-slate-100'}`} />}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-md ${
                    step.done ? 'bg-green-500 text-white' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {step.done ? '✓' : i + 1}
                  </div>
                  <div>
                    <h4 className={`text-sm font-black uppercase tracking-tight ${step.done ? 'text-slate-900' : 'text-slate-400'}`}>
                      {step.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{step.desc}</p>
                    {step.link && !step.done && (
                      <a href={step.link} target="_blank" className="text-blue-600 text-[10px] font-black uppercase mt-2 inline-block hover:underline">Open GCP Console →</a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-600 p-8 rounded-3xl text-white shadow-xl shadow-blue-200">
             <h4 className="font-black text-lg mb-2">Why is it offline?</h4>
             <p className="text-xs opacity-90 leading-relaxed">
               The "OFFLINE" status means the browser couldn't reach your Backend URL. This happens if the code isn't deployed to Cloud Run yet, or if the URL provided is incorrect. Once you deploy, the status will turn <strong>ONLINE</strong> instantly.
             </p>
          </div>
        </div>

        {/* Right Column: Interactive Commands & Config */}
        <div className="lg:col-span-7 space-y-8">
          {/* Step 1 Input */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Enter Your GCP Project ID</label>
              <input 
                type="text" 
                placeholder="e.g. maintai-production-12345"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-800"
                value={projectId}
                onChange={e => handleSaveProject(e.target.value)}
              />
            </div>
          </div>

          {/* Step 2 Command Box */}
          <div className="bg-slate-800 p-8 rounded-3xl space-y-4 shadow-xl">
             <div className="flex justify-between items-center">
               <h4 className="text-blue-400 font-black text-[10px] uppercase tracking-widest">Deployment Terminal Command</h4>
               <span className="px-2 py-1 bg-slate-700 rounded text-[9px] font-mono text-slate-400">bash</span>
             </div>
             <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700 font-mono text-xs text-green-400 break-all select-all shadow-inner leading-relaxed">
               {steps[1].command}
             </div>
             <p className="text-[10px] text-slate-500 italic">Run this in your project root where <code>server.ts</code> and <code>package.json</code> are located.</p>
          </div>

          {/* Step 3 URL Input */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6 border-t-4 border-t-blue-500">
            <div className="space-y-4">
               <div>
                 <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Service URL Linker</label>
                 <input 
                   type="text" 
                   placeholder="https://maintai-api-xyz.a.run.app"
                   className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono text-xs"
                   value={url}
                   onChange={e => setUrl(e.target.value)}
                 />
               </div>
               <button 
                onClick={handleSaveUrl}
                disabled={isVerifying}
                className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl shadow-xl shadow-blue-100 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
              >
                {isVerifying ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : 'VERIFY & SYNC ENDPOINT'}
              </button>
            </div>

            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
               <span className="text-[10px] font-black text-slate-400 uppercase">Live Cluster Health</span>
               <div className="flex gap-4">
                 {status.map(s => (
                    <div key={s.service} className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${s.status === 'ONLINE' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                      <span className="text-[9px] font-black text-slate-600 uppercase">{s.service}</span>
                    </div>
                 ))}
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloudConfig;
