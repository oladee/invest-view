import React from 'react';
import { User, ShieldCheck, ArrowRight, TrendingUp } from 'lucide-react';
import { Card, CardContent } from './ui';

interface LoginScreenProps {
  onLogin: (role: 'investor' | 'admin') => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl animate-fade-in">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-green-100 rounded-2xl mb-4">
            <TrendingUp className="h-8 w-8 text-green-700" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-2">Welcome to Investview</h1>
          <p className="text-lg text-slate-500">The premier portfolio management suite by Fudfarmer.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Investor Card */}
          <button 
            onClick={() => onLogin('investor')}
            className="group relative flex flex-col items-start p-8 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-green-500 hover:ring-1 hover:ring-green-500 transition-all duration-200 text-left"
          >
            <div className="mb-6 p-4 bg-green-50 rounded-xl text-green-700 group-hover:bg-green-600 group-hover:text-white transition-colors">
              <User size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Investor Portal</h3>
            <p className="text-slate-500 mb-8 leading-relaxed">
              Access your personal dashboard, track livestock growth, monitor infrastructure performance, and view AI insights.
            </p>
            <div className="mt-auto flex items-center text-sm font-semibold text-green-700 group-hover:translate-x-1 transition-transform">
              Enter Portal <ArrowRight size={16} className="ml-2" />
            </div>
          </button>

          {/* Admin Card */}
          <button 
            onClick={() => onLogin('admin')}
            className="group relative flex flex-col items-start p-8 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl hover:border-slate-700 transition-all duration-200 text-left"
          >
            <div className="mb-6 p-4 bg-slate-800 rounded-xl text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <ShieldCheck size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Admin Console</h3>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Manage investor accounts, allocate new livestock assets, update infrastructure revenue, and oversee system health.
            </p>
            <div className="mt-auto flex items-center text-sm font-semibold text-blue-400 group-hover:translate-x-1 transition-transform">
              Access Console <ArrowRight size={16} className="ml-2" />
            </div>
          </button>
        </div>

        <div className="text-center mt-12 text-sm text-slate-400">
          &copy; {new Date().getFullYear()} Fudfarmer Inc. Secure Access Gateway.
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;