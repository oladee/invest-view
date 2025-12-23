import React, { useState } from 'react';
import { Animal, HealthStatus, LiquidationRequest } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Heart, Scale, DollarSign, AlertCircle, Bot, RefreshCw, Skull, CheckCircle, Clock } from 'lucide-react';
import { analyzeAnimalInvestment } from '../services/geminiService';
import { Card, CardContent, Badge, Button, cn } from './ui';

interface LivestockViewProps {
  animals: Animal[];
  liquidationRequests: LiquidationRequest[];
  onRequestLiquidation: (assetId: string, assetType: 'LIVESTOCK' | 'INFRASTRUCTURE', amount: number, type: 'MATURITY' | 'EARLY_RELEASE') => void;
}

// Helper to format currency dynamically based on animal's setting
const formatMoney = (amount: number, currency = 'NGN') => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency, maximumFractionDigits: 0 }).format(amount);
};

const HealthBadge: React.FC<{ status: HealthStatus }> = ({ status }) => {
  const variants: Record<HealthStatus, "default" | "secondary" | "destructive" | "outline" | "success"> = {
    [HealthStatus.EXCELLENT]: 'success',
    [HealthStatus.GOOD]: 'secondary',
    [HealthStatus.FAIR]: 'outline',
    [HealthStatus.CRITICAL]: 'destructive',
    [HealthStatus.DECEASED]: 'destructive',
  };
  return (
    <Badge variant={variants[status]} className="shadow-none">
      {status}
    </Badge>
  );
};

const LivestockView: React.FC<LivestockViewProps> = ({ animals, liquidationRequests, onRequestLiquidation }) => {
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  const handleConsultAI = async (animal: Animal) => {
    setLoadingAi(true);
    const analysis = await analyzeAnimalInvestment(animal);
    setAiAnalysis(analysis);
    setLoadingAi(false);
  };

  const calculateEarlyRelease = (animal: Animal) => {
    // If matured (e.g. > 18 months), no penalty.
    // Logic: If >= 18 months, full payout. If < 18 but >= 6, early release with penalty.
    const isMatured = animal.investmentDurationMonths >= 18;
    
    let grossValue = 0;
    let penalty = 0;

    if (isMatured) {
        // Full ROI logic (simplified for demo)
        grossValue = animal.purchasePrice * 1.54; 
    } else if (animal.investmentDurationMonths >= 6) {
        const maxReturnAmount = animal.purchasePrice * 0.54;
        const proratedReturn = (maxReturnAmount / 18) * animal.investmentDurationMonths;
        grossValue = animal.purchasePrice + proratedReturn;
        penalty = animal.purchasePrice * 0.06;
    } else {
        return null; // Locked
    }
    
    return {
      grossValue,
      penalty,
      netPayout: grossValue - penalty,
      isMatured
    };
  };

  const handleLiquidationClick = (animal: Animal) => {
      const calculation = calculateEarlyRelease(animal);
      if (calculation) {
          onRequestLiquidation(
              animal.id, 
              'LIVESTOCK', 
              calculation.netPayout, 
              calculation.isMatured ? 'MATURITY' : 'EARLY_RELEASE'
          );
      }
  };

  const isDeceased = selectedAnimal?.healthStatus === HealthStatus.DECEASED;
  const existingRequest = selectedAnimal ? liquidationRequests.find(r => r.assetId === selectedAnimal.id) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-140px)] min-h-[600px]">
      {/* List Section */}
      <div className="lg:col-span-1 overflow-y-auto pr-2 space-y-3 pb-4">
        {animals.map((animal) => (
          <div 
            key={animal.id}
            onClick={() => { setSelectedAnimal(animal); setAiAnalysis(''); }}
            className={cn(
              "p-4 rounded-xl border cursor-pointer transition-all hover:shadow-sm",
              selectedAnimal?.id === animal.id 
                ? 'border-green-600 bg-green-50/30 ring-1 ring-green-600' 
                : 'border-slate-200 bg-white hover:border-green-200',
              animal.healthStatus === HealthStatus.DECEASED && "opacity-75 bg-slate-50"
            )}
          >
            <div className="flex items-start gap-4">
              <img src={animal.imageUrl} alt={animal.name} className={cn("w-16 h-16 rounded-lg object-cover shadow-sm", animal.healthStatus === HealthStatus.DECEASED && 'grayscale')} />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-semibold text-slate-900 leading-tight truncate pr-2">{animal.name}</h4>
                  <HealthBadge status={animal.healthStatus} />
                </div>
                <p className="text-xs text-slate-500 truncate">{animal.type} • {animal.breed}</p>
                <div className="flex items-center gap-4 text-xs text-slate-500 pt-2 font-medium">
                  <span className="flex items-center gap-1.5"><Scale size={12} /> {animal.weightHistory[animal.weightHistory.length-1].weight}kg</span>
                  <span className="flex items-center gap-1.5"><DollarSign size={12} /> {formatMoney(animal.currentValue, animal.currency)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Section */}
      <Card className="lg:col-span-2 overflow-hidden flex flex-col h-full border-slate-200 shadow-sm">
        <CardContent className="p-8 overflow-y-auto h-full pt-8">
        {selectedAnimal ? (
          <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3 text-slate-900">
                    {selectedAnimal.name}
                    {isDeceased && <Badge variant="destructive" className="ml-2"><Skull size={12} className="mr-1"/> Mortality Event</Badge>}
                </h2>
                <div className="flex flex-wrap items-center gap-3">
                    <p className="text-slate-500 text-sm flex items-center gap-2 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                      <span className="font-mono text-xs">{selectedAnimal.id}</span> 
                      <span className="h-1 w-1 rounded-full bg-slate-300" /> 
                      {selectedAnimal.location}
                    </p>
                    <Badge variant="outline" className="text-green-700 border-green-200 bg-green-50 pl-2">
                        <RefreshCw size={10} className="animate-spin-slow mr-1.5" /> RanchOs Sync: Active
                    </Badge>
                </div>
              </div>
              {selectedAnimal.isSold ? (
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-right min-w-[140px]">
                  <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Sold For</span>
                  <span className="text-xl font-bold text-slate-900">{formatMoney(selectedAnimal.soldPrice || 0, selectedAnimal.currency)}</span>
                </div>
              ) : (
                <div className="text-right sm:text-right min-w-[140px]">
                   <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Current Value</span>
                   <span className={cn("text-2xl font-bold tracking-tight", isDeceased ? 'text-slate-400' : 'text-green-600')}>{formatMoney(selectedAnimal.currentValue, selectedAnimal.currency)}</span>
                   {!isDeceased && <p className="text-xs font-medium text-green-600 mt-1 bg-green-50 inline-block px-2 py-0.5 rounded-full">+{((selectedAnimal.currentValue - selectedAnimal.purchasePrice)/selectedAnimal.purchasePrice * 100).toFixed(1)}% Return</p>}
                </div>
              )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               {[
                 { label: 'Health', value: selectedAnimal.healthStatus, icon: Heart },
                 { label: 'Weight', value: `${selectedAnimal.weightHistory[selectedAnimal.weightHistory.length-1].weight} kg`, icon: Scale },
                 { label: 'Age', value: `${selectedAnimal.ageMonths} Months`, icon: CalendarIcon },
                 { label: 'Invested', value: `${selectedAnimal.investmentDurationMonths} / 18 Mos`, icon: ClockIcon },
               ].map((stat, i) => (
                 <div key={i} className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 transition-colors hover:bg-slate-50 hover:border-slate-200">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
                      <stat.icon size={14} /> {stat.label}
                    </div>
                    <div className="font-semibold text-slate-900">{stat.value}</div>
                 </div>
               ))}
            </div>

            {/* Growth Chart */}
            <div className="h-72 w-full rounded-xl border border-slate-100 p-4">
              <h3 className="text-sm font-semibold mb-6 text-slate-900">Growth Trajectory (Weight/Time)</h3>
              <ResponsiveContainer width="100%" height="85%">
                <LineChart data={selectedAnimal.weightHistory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, {month:'short'})} 
                    stroke="#94a3b8"
                    tick={{fontSize: 12}}
                    axisLine={false}
                    tickLine={false}
                    dy={10}
                  />
                  <YAxis stroke="#94a3b8" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  />
                  <Line type="monotone" dataKey="weight" stroke={isDeceased ? '#94a3b8' : '#16a34a'} strokeWidth={2.5} dot={{r: 4, fill: isDeceased ? '#94a3b8' : '#fff', strokeWidth: 2}} activeDot={{r: 6, strokeWidth: 0}} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* RanchOs Notes */}
                <div className={cn("rounded-xl border p-5", isDeceased ? 'border-red-200 bg-red-50/50' : 'border-blue-100 bg-blue-50/30')}>
                  <h4 className={cn("text-sm font-semibold mb-2 flex items-center gap-2", isDeceased ? 'text-red-900' : 'text-blue-900')}>
                    {isDeceased ? 'Critical Incident Report' : 'RanchOs Veterinarian Notes'}
                  </h4>
                  <p className={cn("text-sm leading-relaxed", isDeceased ? 'text-red-800' : 'text-slate-700')}>{selectedAnimal.notes}</p>
                </div>

                {/* AI Advisor */}
                {!isDeceased && (
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-indigo-900 flex items-center gap-2">
                            <Bot size={18} className="text-indigo-600"/> FudFarmer AI Insight
                            </h4>
                        </div>
                        
                        {loadingAi ? (
                          <p className="text-sm text-indigo-600 animate-pulse">Consulting RanchOs Intelligence...</p>
                        ) : (
                          <p className="text-sm text-slate-700 leading-relaxed">
                            {aiAnalysis || "Click analyze to generate a real-time investment assessment based on current market data."}
                          </p>
                        )}
                      </div>
                      
                      {!aiAnalysis && !loadingAi && (
                        <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => handleConsultAI(selectedAnimal)}
                            className="mt-4 w-full border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                        >
                            Analyze Performance
                        </Button>
                      )}
                    </div>
                )}
            </div>

            {/* Actions - Early Release / Liquidation */}
            {!selectedAnimal.isSold && !isDeceased && (
              <div className="border-t border-slate-100 pt-8 mt-4">
                <h3 className="font-semibold text-slate-900 mb-4">Investment Actions</h3>
                
                {existingRequest ? (
                    <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-5">
                         <div className="flex items-start gap-4">
                            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                                <Clock size={20} />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-medium text-blue-900">Liquidation Request Pending</h4>
                                <p className="text-sm text-blue-800 mt-1">
                                    Your request for {existingRequest.requestType === 'MATURITY' ? 'maturity payout' : 'early release'} of <span className="font-bold">{formatMoney(existingRequest.amount, selectedAnimal.currency)}</span> is currently under review by the admin team.
                                </p>
                                <div className="mt-2 flex items-center gap-2">
                                    <Badge variant="secondary" className="bg-white border border-blue-200">{existingRequest.status}</Badge>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    selectedAnimal.investmentDurationMonths >= 6 ? (
                    <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-5">
                        <div className="flex items-start gap-4">
                        <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                            {selectedAnimal.investmentDurationMonths >= 18 ? <CheckCircle size={20}/> : <AlertCircle size={20} />}
                        </div>
                        <div className="flex-1">
                            <h4 className="font-medium text-orange-900">
                                {selectedAnimal.investmentDurationMonths >= 18 ? 'Investment Matured' : 'Early Release Available'}
                            </h4>
                            <p className="text-sm text-orange-800 mt-1 mb-3 max-w-2xl">
                                {selectedAnimal.investmentDurationMonths >= 18 
                                    ? "This asset has reached full maturity. You can now liquidate for full returns." 
                                    : "You can trigger a release now. 6% penalty applies to early exit."
                                }
                                <br/>
                                Estimated Net Payout: <span className="font-bold">{formatMoney(calculateEarlyRelease(selectedAnimal)?.netPayout || 0, selectedAnimal.currency)}</span>
                            </p>
                            <Button 
                                onClick={() => handleLiquidationClick(selectedAnimal)}
                                className="bg-orange-600 hover:bg-orange-700 text-white border-transparent"
                            >
                                {selectedAnimal.investmentDurationMonths >= 18 ? 'Claim Maturity Payout' : 'Trigger Release'}
                            </Button>
                        </div>
                        </div>
                    </div>
                    ) : (
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-5 text-center text-sm text-slate-500">
                        Early release becomes available on <span className="font-medium text-slate-700">{new Date(new Date(selectedAnimal.purchaseDate).setMonth(new Date(selectedAnimal.purchaseDate).getMonth() + 6)).toLocaleDateString()}</span>.
                    </div>
                    )
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-300">
            <div className="p-6 bg-slate-50 rounded-full mb-4">
                <Scale size={48} className="opacity-50" />
            </div>
            <p className="text-lg font-medium text-slate-400">Select an animal to view RanchOs data</p>
          </div>
        )}
        </CardContent>
      </Card>
    </div>
  );
};

// Icons helper
const CalendarIcon = (props: any) => (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </svg>
  )

const ClockIcon = (props: any) => (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
)

export default LivestockView;