
import React, { useState } from 'react';

interface FeedbackProps {
  machineName: string;
  onFinish: (data: { resolved: boolean; actualCause: string; remarks: string }) => void;
}

const Feedback: React.FC<FeedbackProps> = ({ machineName, onFinish }) => {
  const [resolved, setResolved] = useState<boolean | null>(null);
  const [actualCause, setActualCause] = useState('');
  const [remarks, setRemarks] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolved === null) return;
    onFinish({ resolved, actualCause, remarks });
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
      <div className="p-8 border-b border-slate-100 bg-green-50/30 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Job Completion & Feedback</h2>
        <p className="text-slate-500 mt-1">Maintenance closure for {machineName}</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        <div className="space-y-4">
          <label className="block text-center text-lg font-bold text-slate-700">Was the issue successfully resolved?</label>
          <div className="flex justify-center gap-6">
            <button
              type="button"
              onClick={() => setResolved(true)}
              className={`flex-1 py-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                resolved === true 
                  ? 'bg-green-600 border-green-600 text-white shadow-lg' 
                  : 'bg-white border-slate-200 text-slate-400 hover:border-green-300'
              }`}
            >
              <span className="text-3xl">👍</span>
              <span className="font-bold">YES</span>
            </button>
            <button
              type="button"
              onClick={() => setResolved(false)}
              className={`flex-1 py-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                resolved === false 
                  ? 'bg-red-600 border-red-600 text-white shadow-lg' 
                  : 'bg-white border-slate-200 text-slate-400 hover:border-red-300'
              }`}
            >
              <span className="text-3xl">👎</span>
              <span className="font-bold">NO</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">Identified Actual Root Cause</label>
            <input
              type="text"
              placeholder="What was the real culprit?"
              value={actualCause}
              onChange={(e) => setActualCause(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">Additional Remarks / Learnings</label>
            <textarea
              rows={3}
              placeholder="e.g. Needs replacement next month, found debris in filter..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            />
          </div>
        </div>

        <button
          disabled={resolved === null}
          type="submit"
          className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-black transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
        >
          Submit Work Order & Close
        </button>
      </form>
    </div>
  );
};

export default Feedback;
