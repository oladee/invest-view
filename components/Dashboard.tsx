import React from 'react';
import { DashboardStats, RanchOsNotification, Announcement } from '../types';
import { DollarSign, TrendingUp, Activity, Briefcase, Bell, ArrowUpRight, ArrowDownRight, Skull, Megaphone } from 'lucide-react';
import { MOCK_NOTIFICATIONS } from '../services/mockData';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from './ui';
import { cn } from './ui';

interface DashboardProps {
  stats: DashboardStats;
  announcements?: Announcement[];
  onViewOpportunities: () => void;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);
};

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; subtext?: React.ReactNode }> = ({ title, value, icon, subtext }) => (
  <Card>
    {/* Standalone CardContent needs explicit top padding because default is pt-0 for use with headers */}
    <CardContent className="p-6 pt-6 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between space-y-0 pb-2">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="text-slate-500 opacity-75">
          {icon}
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        {subtext && <div className="mt-1 text-xs text-slate-500">{subtext}</div>}
      </div>
    </CardContent>
  </Card>
);

const NotificationItem: React.FC<{ notification: RanchOsNotification }> = ({ notification }) => {
  return (
    <div className="mb-4 grid grid-cols-[12px_1fr] gap-3 items-start last:mb-0 last:pb-0">
      <span className="mt-2 flex h-2.5 w-2.5 rounded-full bg-sky-500 ring-4 ring-sky-100" />
      <div className="space-y-1">
        <div className="flex items-center justify-between">
           <p className="text-sm font-medium leading-none flex items-center gap-1.5">
             {notification.type === 'DEATH' && <Skull size={14} className="text-red-500"/>}
             <span className={notification.type === 'DEATH' ? 'text-red-600' : 'text-slate-900'}>
                {notification.type}
             </span>
           </p>
           <span className="text-xs text-slate-400 whitespace-nowrap">{notification.timestamp}</span>
        </div>
        <p className="text-sm text-slate-500 leading-relaxed">{notification.message}</p>
      </div>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ stats, announcements = [], onViewOpportunities }) => {
  const isPositive = stats.unrealizedGain >= 0;

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Top Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Capital Invested" 
          value={formatCurrency(stats.totalInvested)} 
          icon={<DollarSign size={20} />}
          subtext="Principal Amount"
        />
        <StatCard 
          title="Current Portfolio Value" 
          value={formatCurrency(stats.totalCurrentValue)} 
          icon={<Briefcase size={20} />}
          subtext="Live Valuation"
        />
        <StatCard 
          title="Unrealized Gains / Losses" 
          value={formatCurrency(Math.abs(stats.unrealizedGain))} 
          icon={isPositive ? <TrendingUp size={20} className="text-green-600" /> : <TrendingUp size={20} className="text-red-600" />}
          subtext={
            <span className={`flex items-center gap-1 font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              {Math.abs(stats.unrealizedGainPercent).toFixed(2)}% {isPositive ? 'Up' : 'Down'}
            </span>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Asset Allocation */}
        <div className="lg:col-span-2 space-y-6">
           {/* Admin Announcements Section */}
           {announcements.length > 0 && (
             <Card className="border-indigo-100 bg-indigo-50/50">
               <CardHeader className="pb-3">
                 <CardTitle className="text-base flex items-center gap-2 text-indigo-900">
                    <Megaphone size={18} className="text-indigo-600"/> Important Updates
                 </CardTitle>
               </CardHeader>
               <CardContent className="space-y-4">
                 {announcements.slice(0, 3).map(ann => (
                    <div key={ann.id} className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm">
                       <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                             <h4 className="font-semibold text-slate-900">{ann.title}</h4>
                             {ann.priority === 'Urgent' && <Badge variant="destructive">Urgent</Badge>}
                             {ann.priority === 'High' && <Badge variant="secondary" className="bg-orange-100 text-orange-800">High Priority</Badge>}
                          </div>
                          <span className="text-xs text-slate-400">{new Date(ann.date).toLocaleDateString()}</span>
                       </div>
                       <p className="text-sm text-slate-600 leading-relaxed">{ann.message}</p>
                    </div>
                 ))}
               </CardContent>
             </Card>
           )}

           <Card className="h-full flex flex-col">
             <CardHeader>
               <CardTitle>Asset Allocation</CardTitle>
             </CardHeader>
             <CardContent className="flex-1 flex flex-col justify-center space-y-8">
               {/* Livestock Bar */}
               <div className="space-y-3">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-700">
                        <Activity size={20}/>
                      </div>
                      <div>
                          <p className="text-sm font-medium leading-none text-slate-900">Livestock</p>
                          <p className="text-xs text-slate-500 mt-1">{stats.activeAnimals} Active Animals</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">{formatCurrency(stats.livestockValue)}</p>
                      <p className="text-xs text-slate-500 mt-1">Current Value</p>
                   </div>
                 </div>
                 <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                   <div className="h-full rounded-full bg-green-600" style={{ width: `${(stats.livestockValue / stats.totalCurrentValue) * 100}%` }}></div>
                 </div>
               </div>

               {/* Infrastructure Bar */}
               <div className="space-y-3">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                        <Briefcase size={20}/>
                      </div>
                      <div>
                          <p className="text-sm font-medium leading-none text-slate-900">Infrastructure</p>
                          <p className="text-xs text-slate-500 mt-1">{stats.activeProjects} Active Projects</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">{formatCurrency(stats.infrastructureValue)}</p>
                      <p className="text-xs text-slate-500 mt-1">Invested + Interest</p>
                   </div>
                 </div>
                 <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                   <div className="h-full rounded-full bg-blue-600" style={{ width: `${(stats.infrastructureValue / stats.totalCurrentValue) * 100}%` }}></div>
                 </div>
               </div>
             </CardContent>
           </Card>
        </div>

        {/* Right Column: Live Feed */}
        <div className="flex flex-col gap-6 h-full">
            <Card className="flex-1 flex flex-col overflow-hidden">
                <CardHeader className="pb-3 border-b border-slate-50 bg-slate-50/30">
                    <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                        <Bell size={16} /> RanchOs Live Feed
                    </CardTitle>
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                    </span>
                    </div>
                </CardHeader>
                <CardContent className="p-4 overflow-y-auto max-h-[400px]">
                    {MOCK_NOTIFICATIONS.map(notif => (
                    <NotificationItem key={notif.id} notification={notif} />
                    ))}
                </CardContent>
            </Card>
            
            <div className="bg-slate-900 p-6 rounded-xl shadow-lg text-white flex flex-col items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold mb-1">Expand Your Portfolio</h3>
                <p className="text-slate-300 text-sm">New livestock batches are available for investment this week.</p>
              </div>
              <Button variant="secondary" className="w-full" onClick={onViewOpportunities}>
                View Opportunities
              </Button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;