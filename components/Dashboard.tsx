
import React, { useState } from 'react';
import { Alarm, Criticality } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  alarms: Alarm[];
  onDiagnose: (alarm: Alarm) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ alarms, onDiagnose }) => {
  const [filter, setFilter] = useState<Criticality | 'ALL'>('ALL');

  const filteredAlarms = alarms.filter(a => filter === 'ALL' || a.criticality === filter);

  const stats = [
    { name: 'Critical', value: alarms.filter(a => a.criticality === Criticality.CRITICAL).length, color: '#ef4444' },
    { name: 'Warning', value: alarms.filter(a => a.criticality === Criticality.WARNING).length, color: '#f59e0b' },
    { name: 'Info', value: alarms.filter(a => a.criticality === Criticality.INFO).length, color: '#3b82f6' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Live Maintenance Dashboard</h2>
          <p className="text-slate-500">Real-time monitoring of plant assets</p>
        </div>
        <div className="flex gap-2">
          {(['ALL', ...Object.values(Criticality)] as const).map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                filter === c 
                  ? 'bg-slate-800 text-white shadow-md scale-105' 
                  : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Stats and Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Alarm Summary</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                <YAxis hide />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {stats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((stat) => (
            <div key={stat.name} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-center">
              <span className="text-sm font-medium text-slate-400">{stat.name} Alarms</span>
              <span className="text-3xl font-bold mt-1" style={{ color: stat.color }}>{stat.value}</span>
              <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="h-full transition-all duration-500" 
                  style={{ backgroundColor: stat.color, width: `${(stat.value / alarms.length) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Alarm List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-bold text-slate-700">Active Alarm Conditions</h3>
          <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Live Updates</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3 font-semibold">Criticality</th>
                <th className="px-6 py-3 font-semibold">Machine</th>
                <th className="px-6 py-3 font-semibold">Alarm Description</th>
                <th className="px-6 py-3 font-semibold">Triggered</th>
                <th className="px-6 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAlarms.length > 0 ? filteredAlarms.map((alarm) => (
                <tr key={alarm.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      alarm.criticality === Criticality.CRITICAL ? 'bg-red-100 text-red-700' :
                      alarm.criticality === Criticality.WARNING ? 'bg-amber-100 text-amber-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {alarm.criticality}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700">{alarm.machineName}</td>
                  <td className="px-6 py-4 text-slate-600">{alarm.alarmText}</td>
                  <td className="px-6 py-4 text-slate-400 text-xs mono">
                    {new Date(alarm.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => onDiagnose(alarm)}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-all shadow-sm hover:shadow active:scale-95"
                    >
                      <span>🤖</span> Run AI Diagnosis
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center">
                      <span className="text-4xl mb-2">✅</span>
                      <p className="text-lg">No active alarms found for the selected filter.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
