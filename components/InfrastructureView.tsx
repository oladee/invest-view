import React, { useState } from 'react';
import { InfrastructureProject, LiquidationRequest } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Building2, Calendar, DollarSign, ArrowUpRight, Calculator, Truck, Clock, CheckCircle } from 'lucide-react';
import { analyzeInfrastructure } from '../services/geminiService';
import { Card, CardContent, CardHeader, CardTitle, Badge, Button, Input } from './ui';

interface InfrastructureViewProps {
  projects: InfrastructureProject[];
  liquidationRequests: LiquidationRequest[];
  onRequestLiquidation: (assetId: string, assetType: 'LIVESTOCK' | 'INFRASTRUCTURE', amount: number, type: 'MATURITY' | 'EARLY_RELEASE') => void;
}

// Helper to format currency dynamically based on project's setting
const formatMoney = (amount: number, currency = 'NGN') => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency, maximumFractionDigits: 0 }).format(amount);
};

const InvestmentCalculator: React.FC<{currency: string}> = ({currency}) => {
  const [amount, setAmount] = useState<number>(5000000);

  const calculateReturns = () => {
    // 5% annual interest for 4 years
    const annualInterest = amount * 0.05;
    // Year 5: 105% Return + Principal
    // Interpretation: You get your Principal back PLUS 105% Profit. 
    // Total Year 5 Payout = Principal + (Principal * 1.05)
    const year5Return = amount * 1.05; 
    const year5Total = amount + year5Return;

    return { annualInterest, year5Return, year5Total };
  };

  const { annualInterest, year5Total } = calculateReturns();
  const totalReturn = (annualInterest * 4) + (year5Total - amount);
  const totalRoi = (totalReturn / amount) * 100;

  return (
    <Card className="mt-8 border-blue-100 shadow-sm">
       <CardHeader className="pb-4">
         <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Calculator size={24} />
            </div>
            <div>
              <CardTitle className="text-xl">Investment Projection Tool</CardTitle>
              <p className="text-sm text-slate-500 mt-1">Simulate earnings based on the 5-Year Plan</p>
            </div>
         </div>
       </CardHeader>
       <CardContent className="p-8 pt-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-medium leading-none text-slate-700">Investment Principal ({currency})</label>
                <div className="relative">
                  <Input
                    type="number"
                    min="5000000"
                    step="100000"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="pl-4 h-12 text-lg font-medium"
                  />
                </div>
                <p className="text-[0.8rem] text-slate-500">Minimum investment: {formatMoney(5000000, currency)}</p>
              </div>

              <div className="rounded-xl bg-slate-50 p-5 border border-slate-100">
                <h4 className="text-sm font-semibold mb-3 text-slate-900">Plan Terms</h4>
                <ul className="text-sm text-slate-600 space-y-2">
                  <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div> Years 1-4: <strong>5% Annual Interest</strong></li>
                  <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> Year 5: <strong>105% Return + Principal</strong></li>
                  <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div> Total Duration: 5 Years</li>
                </ul>
              </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-6 flex flex-col justify-center">
            <h4 className="font-semibold text-blue-900 mb-5">Projected Payout Schedule</h4>
            <div className="space-y-4">
              {[1, 2, 3, 4].map(year => (
                <div key={year} className="flex justify-between items-center text-sm border-b border-blue-100/50 pb-2 last:border-0">
                  <span className="text-slate-600">Year {year}</span>
                  <span className="font-mono font-medium text-blue-700">+{formatMoney(annualInterest, currency)}</span>
                </div>
              ))}
              <div className="flex justify-between items-center text-sm pb-3 border-b-2 border-blue-200 pt-1">
                  <span className="text-slate-700 font-medium">Year 5 (Maturity)</span>
                  <span className="font-mono font-bold text-green-700">+{formatMoney(year5Total, currency)}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                  <span className="text-slate-900 font-bold">Total Net Profit</span>
                  <span className="font-mono font-bold text-green-700 text-lg">+{formatMoney((annualInterest * 4) + (year5Total - amount), currency)}</span>
              </div>
              <div className="text-right text-xs text-green-600 font-semibold bg-green-50 inline-block px-2 py-1 rounded ml-auto mt-2">
                {totalRoi.toFixed(0)}% Total ROI
              </div>
            </div>
          </div>
        </div>
       </CardContent>
    </Card>
  );
};

const InfrastructureView: React.FC<InfrastructureViewProps> = ({ projects, liquidationRequests, onRequestLiquidation }) => {
  const [activeProject, setActiveProject] = useState<InfrastructureProject>(projects[0]);
  const [aiInsight, setAiInsight] = useState('');

  const getAiInsight = async (project: InfrastructureProject) => {
    const text = await analyzeInfrastructure(project);
    setAiInsight(text);
  };

  React.useEffect(() => {
    if(activeProject) {
        setAiInsight(''); 
        getAiInsight(activeProject);
    }
  }, [activeProject]);

  const existingRequest = activeProject ? liquidationRequests.find(r => r.assetId === activeProject.id) : null;

  const handleRequestPayout = () => {
    // Logic: If Year 5, Maturity. Else Early Break (if allowed).
    // For simplicity, we assume Year 5 is maturity payout.
    const isMaturity = activeProject.currentYear >= 5;
    
    // Calculate Payout Amount
    let payout = 0;
    if (isMaturity) {
        // Principal + (Principal * 1.05)
        payout = activeProject.investedAmount * 2.05;
    } else {
        // Early break: Just Principal return (simplified)
        payout = activeProject.investedAmount;
    }

    onRequestLiquidation(
        activeProject.id, 
        'INFRASTRUCTURE', 
        payout, 
        isMaturity ? 'MATURITY' : 'EARLY_RELEASE'
    );
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Project Selector */}
      <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
        {projects.map(project => (
          <button
            key={project.id}
            onClick={() => setActiveProject(project)}
            className={`flex-shrink-0 w-80 text-left p-4 rounded-xl border transition-all duration-200 group ${
              activeProject.id === project.id 
              ? 'border-blue-600 bg-white ring-1 ring-blue-600 shadow-md' 
              : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm'
            }`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                  activeProject.id === project.id ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-500'
              }`}>
                {project.imageUrl.includes('motorcycle') || project.name.includes('Logistics') 
                  ? <Truck size={20} /> 
                  : <Building2 size={20} />
                }
              </div>
              <Badge variant={project.status === 'Active' ? 'success' : 'secondary'}>
                {project.status}
              </Badge>
            </div>
            <h3 className="font-bold text-slate-900 truncate text-base">{project.name}</h3>
            <p className="text-sm text-slate-500 truncate mt-1">{project.location}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-8">
           <div className="relative h-72 rounded-xl overflow-hidden shadow-sm group">
             <img src={activeProject.imageUrl} alt={activeProject.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
             <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent flex items-end p-8">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">{activeProject.name}</h2>
                  <p className="text-slate-200 max-w-xl text-lg leading-relaxed">{activeProject.description}</p>
                </div>
             </div>
           </div>

           {/* Sales Performance Chart or Asset Info */}
           {activeProject.salesPerformance && activeProject.salesPerformance.length > 0 ? (
             <Card>
               <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl">Revenue Performance</CardTitle>
                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                        <span className="h-3 w-3 rounded-full bg-blue-500"></span>
                        <span className="text-sm font-medium text-slate-600">Monthly Sales ({activeProject.currency})</span>
                    </div>
                 </div>
               </CardHeader>
               <CardContent className="p-8 pt-2">
                 <div className="h-80 w-full">
                   <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={activeProject.salesPerformance} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                       <XAxis dataKey="month" stroke="#94a3b8" axisLine={false} tickLine={false} dy={10} />
                       <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={(value) => `${value / 1000000}M`} />
                       <Tooltip 
                         cursor={{fill: '#f8fafc'}}
                         contentStyle={{borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}}
                         formatter={(value: number) => [formatMoney(value, activeProject.currency), "Revenue"]}
                       />
                       <Bar dataKey="revenue" radius={[6, 6, 0, 0]} barSize={50}>
                          {activeProject.salesPerformance.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === activeProject.salesPerformance!.length - 1 ? '#2563eb' : '#93c5fd'} />
                          ))}
                       </Bar>
                     </BarChart>
                   </ResponsiveContainer>
                 </div>
                 {aiInsight && (
                    <div className="mt-6 rounded-xl bg-blue-50/50 p-5 text-sm text-blue-900 flex gap-4 border border-blue-100">
                       <div className="shrink-0 pt-0.5 text-blue-600"><ArrowUpRight size={20} /></div>
                       <p className="leading-relaxed">{aiInsight}</p>
                    </div>
                 )}
               </CardContent>
             </Card>
           ) : (
             <Card className="min-h-[300px] flex flex-col justify-center">
                <CardContent className="p-8">
                  <div className="flex items-start gap-6">
                     <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-slate-50 border border-slate-100 text-slate-400">
                       <Truck size={40} />
                     </div>
                     <div>
                       <h3 className="text-2xl font-bold text-slate-900 mb-3">Asset Overview: Logistics Fleet</h3>
                       <p className="text-slate-600 text-lg leading-relaxed">
                         This investment represents a direct purchase of tangible logistics assets. 
                         Unlike manufacturing or retail projects, returns are generated through fixed lease agreements or fleet utilization, offering stable, predictable payouts rather than variable sales revenue.
                       </p>
                     </div>
                  </div>
                  {aiInsight && (
                    <div className="mt-8 rounded-xl bg-blue-50/50 p-5 text-sm text-blue-900 flex gap-4 border border-blue-100">
                       <div className="shrink-0 pt-0.5 text-blue-600"><ArrowUpRight size={20} /></div>
                       <p className="leading-relaxed">{aiInsight}</p>
                    </div>
                 )}
               </CardContent>
             </Card>
           )}

           <InvestmentCalculator currency={activeProject.currency} />
        </div>

        {/* Right Column: Financials & Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Investment Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-5">
               <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3 text-slate-500">
                     <DollarSign size={20} /> <span className="text-sm font-medium">Invested Principal</span>
                  </div>
                  <span className="font-bold text-slate-900 text-lg">{formatMoney(activeProject.investedAmount, activeProject.currency)}</span>
               </div>
               <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3 text-slate-500">
                     <Calendar size={20} /> <span className="text-sm font-medium">Timeline</span>
                  </div>
                  <span className="font-bold text-slate-900">Year {activeProject.currentYear} of 5</span>
               </div>
            
              <div className="mt-2 rounded-xl bg-green-50 p-6 border border-green-100 text-center">
                <p className="text-xs font-bold text-green-800 uppercase tracking-wide mb-2">Your Total Projected Payout</p>
                <p className="text-3xl font-bold text-green-700 tracking-tight">
                   {formatMoney(activeProject.investedAmount * 2.25, activeProject.currency)}
                </p>
                <p className="text-xs text-green-600 mt-2 font-medium">At maturity (Year 5)</p>
              </div>

               {/* Liquidation / Payout Action */}
               <div className="pt-4 mt-4 border-t border-slate-100">
                   {existingRequest ? (
                       <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                           <div className="flex items-center gap-3 mb-2 text-blue-800 font-medium">
                               <Clock size={16} /> Request Pending
                           </div>
                           <p className="text-sm text-slate-600 mb-2">
                               {existingRequest.requestType === 'MATURITY' ? 'Maturity Payout' : 'Early Break'} Request: {formatMoney(existingRequest.amount, activeProject.currency)}
                           </p>
                           <Badge variant="secondary" className="bg-white border border-blue-200">{existingRequest.status}</Badge>
                       </div>
                   ) : (
                       <Button 
                        onClick={handleRequestPayout}
                        variant="outline" 
                        className="w-full border-slate-300 text-slate-700 hover:bg-slate-50"
                       >
                           {activeProject.currentYear >= 5 ? 'Request Maturity Payout' : 'Request Early Break'}
                       </Button>
                   )}
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InfrastructureView;