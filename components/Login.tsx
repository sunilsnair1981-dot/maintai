
import React, { useState } from 'react';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

type LoginMethod = 'email' | 'mobile';

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [method, setMethod] = useState<LoginMethod>('email');
  const [identifier, setIdentifier] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [role, setRole] = useState<'ENGINEER' | 'MANAGER' | 'TECHNICIAN'>('ENGINEER');

  const handleIdentifierChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (method === 'mobile') {
      let digits = val.replace(/\D/g, '');
      if (digits.length > 10) digits = digits.slice(0, 10);
      let formatted = digits;
      if (digits.length > 5) {
        formatted = digits.slice(0, 5) + ' ' + digits.slice(5);
      }
      setIdentifier(formatted);
    } else {
      setIdentifier(val);
    }
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (identifier) setOtpSent(true);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length === 4) {
      const name = method === 'email' 
        ? identifier.split('@')[0].toUpperCase() 
        : `ENG-${identifier.replace(/\s/g, '').slice(-4)}`;

      onLogin({
        id: 'U-001',
        name: name,
        email: method === 'email' ? identifier : undefined,
        phone: method === 'mobile' ? `+91 ${identifier}` : undefined,
        role: role
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden p-8 md:p-12 space-y-8 animate-in zoom-in duration-500 border border-slate-700/20">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-2xl mb-4 shadow-inner">
            <span className="text-4xl">⚡</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">MaintAI</h1>
          <p className="text-slate-500 font-medium italic">Virtual Maintenance Engineer</p>
        </div>

        {!otpSent ? (
          <div className="space-y-6">
            <div className="flex p-1 bg-slate-100 rounded-xl">
              <button
                onClick={() => { setMethod('email'); setIdentifier(''); }}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  method === 'email' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                📧 Email
              </button>
              <button
                onClick={() => { setMethod('mobile'); setIdentifier(''); }}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  method === 'mobile' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                📱 Mobile
              </button>
            </div>

            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Access Key</label>
                {method === 'email' ? (
                  <input
                    required
                    type="email"
                    placeholder="engineer@plant-auto.com"
                    value={identifier}
                    onChange={handleIdentifierChange}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-lg text-slate-900"
                  />
                ) : (
                  <div className="flex gap-2">
                    <span className="flex items-center justify-center px-4 bg-slate-100 border border-slate-200 rounded-2xl text-slate-500 font-bold text-lg">+91</span>
                    <input
                      required
                      type="tel"
                      placeholder="98765 43210"
                      value={identifier}
                      onChange={handleIdentifierChange}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-lg tracking-wider text-slate-900 font-medium"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Login As (Demo)</label>
                <select 
                  value={role} 
                  onChange={e => setRole(e.target.value as any)}
                  className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-slate-700 font-bold"
                >
                  <option value="ENGINEER">Service Engineer</option>
                  <option value="MANAGER">Plant Admin / Manager</option>
                  <option value="TECHNICIAN">Field Technician</option>
                </select>
                <p className="text-[10px] text-slate-400 text-center">* Admin role enables "Add Machine" features</p>
              </div>

              <button
                type="submit"
                className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-xl shadow-blue-200 transition-all active:scale-[0.98]"
              >
                Request Authorization
              </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleVerify} className="space-y-6">
            <div className="space-y-2 text-center">
              <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider">MFA Verification</label>
              <p className="text-sm text-slate-500">
                Authorized code sent to <br/>
                <span className="font-bold text-slate-900">
                  {method === 'mobile' ? `+91 ${identifier}` : identifier}
                </span>
              </p>
              <div className="pt-4">
                <input
                  required
                  autoFocus
                  type="text"
                  maxLength={4}
                  placeholder="0000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full tracking-[1em] text-center px-5 py-5 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-3xl font-black mono text-slate-900"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={otp.length !== 4}
              className="w-full py-5 bg-slate-900 hover:bg-black text-white font-bold rounded-2xl shadow-xl shadow-slate-200 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Verify Identity
            </button>
            <button 
              type="button" 
              onClick={() => { setOtpSent(false); setOtp(''); }}
              className="w-full text-blue-600 font-bold text-sm hover:underline"
            >
              Back to selection
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
