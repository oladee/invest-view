import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Badge, Button } from './ui';
import { ArrowRight, DollarSign, Calendar, TrendingUp, AlertCircle, X, Check, Info } from 'lucide-react';
import { cn } from './ui';
import { Opportunity } from '../types';

interface OpportunitiesViewProps {
    opportunities: Opportunity[];
    onInvestInterest: (oppId: string) => void;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);
};

const OpportunitiesView: React.FC<OpportunitiesViewProps> = ({ opportunities, onInvestInterest }) => {
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [justClicked, setJustClicked] = useState(false);

  const handleInvestClick = () => {
    if(selectedOpp) {
        onInvestInterest(selectedOpp.id);
        setJustClicked(true);
        setTimeout(() => setJustClicked(false), 3000);
    }
  };

  return (
    <div className="space-y-8 pb-10 relative">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {opportunities.map((opp) => (
          <Card key={opp.id} className="overflow-hidden flex flex-col group hover:shadow-md transition-shadow cursor-pointer border-slate-200" onClick={() => setSelectedOpp(opp)}>
            <div className="relative h-48 overflow-hidden">
               <div className="absolute top-3 left-3 z-10">
                 <Badge variant={opp.type === 'LIVESTOCK' ? 'success' : 'default'} className="shadow-sm">
                   {opp.type}
                 </Badge>
               </div>
               <img 
                 src={opp.imageUrl} 
                 alt={opp.title} 
                 className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
               />
               <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-900/80 to-transparent p-4 pt-12">
                 <p className="text-white font-bold text-lg leading-tight">{opp.title}</p>
               </div>
            </div>
            <CardContent className="p-5 flex-1 flex flex-col">
               <div className="flex items-center gap-2 mb-4">
                 <Badge variant="outline" className="text-xs font-normal bg-slate-50 text-slate-600">
                    <TrendingUp size={12} className="mr-1"/> {opp.roi}
                 </Badge>
                 <Badge variant="outline" className="text-xs font-normal bg-slate-50 text-slate-600">
                    <Calendar size={12} className="mr-1"/> {opp.duration}
                 </Badge>
               </div>
               
               <p className="text-slate-500 text-sm line-clamp-2 mb-4 flex-1">
                 {opp.description}
               </p>

               <div className="mt-auto space-y-3">
                 <div className="flex justify-between items-end">
                    <div>
                        <p className="text-xs text-slate-400 font-medium">Unit Price</p>
                        <p className="text-lg font-bold text-slate-900">{formatCurrency(opp.pricePerUnit)}</p>
                    </div>
                    <Button size="sm" variant="secondary" className="group-hover:bg-green-600 group-hover:text-white transition-colors">
                        View Details
                    </Button>
                 </div>
                 <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-green-500 h-full rounded-full" 
                      style={{ width: `${((opp.totalUnits - opp.availableUnits) / opp.totalUnits) * 100}%` }}
                    />
                 </div>
                 <div className="flex justify-between text-xs text-slate-500">
                    <span>{opp.totalUnits - opp.availableUnits} sold</span>
                    <span>{opp.availableUnits} remaining</span>
                 </div>
               </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detail Modal Overlay */}
      {selectedOpp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedOpp(null)}>
           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col md:flex-row overflow-hidden" onClick={e => e.stopPropagation()}>
              
              {/* Left: Image & Key Stats */}
              <div className="md:w-2/5 relative h-64 md:h-auto">
                 <img src={selectedOpp.imageUrl} alt={selectedOpp.title} className="w-full h-full object-cover" />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-transparent md:hidden" />
                 <button 
                    onClick={() => setSelectedOpp(null)}
                    className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white md:hidden"
                 >
                    <X size={20} />
                 </button>
                 <div className="absolute bottom-6 left-6 right-6 text-white md:hidden">
                    <h2 className="text-2xl font-bold mb-1">{selectedOpp.title}</h2>
                    <Badge variant="success">{selectedOpp.type}</Badge>
                 </div>
              </div>

              {/* Right: Content */}
              <div className="flex-1 p-6 md:p-8 flex flex-col">
                 <div className="hidden md:flex justify-between items-start mb-6">
                    <div>
                        <Badge variant={selectedOpp.type === 'LIVESTOCK' ? 'success' : 'default'} className="mb-2">{selectedOpp.type}</Badge>
                        <h2 className="text-2xl font-bold text-slate-900">{selectedOpp.title}</h2>
                    </div>
                    <button onClick={() => setSelectedOpp(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X size={24} />
                    </button>
                 </div>

                 <div className="space-y-6 flex-1 overflow-y-auto pr-2">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900 mb-2">Investment Summary</h3>
                        <p className="text-slate-600 text-sm leading-relaxed">{selectedOpp.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-1">
                                <TrendingUp size={14} /> Expected ROI
                            </div>
                            <div className="text-lg font-bold text-green-700">{selectedOpp.roi}</div>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-1">
                                <Calendar size={14} /> Duration
                            </div>
                            <div className="text-lg font-bold text-slate-900">{selectedOpp.duration}</div>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-1">
                                <DollarSign size={14} /> Unit Price
                            </div>
                            <div className="text-lg font-bold text-slate-900">{formatCurrency(selectedOpp.pricePerUnit)}</div>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-1">
                                <AlertCircle size={14} /> Risk Level
                            </div>
                            <div className={cn("text-lg font-bold", 
                                selectedOpp.riskLevel === 'Low' ? 'text-green-600' : 
                                selectedOpp.riskLevel === 'Medium' ? 'text-yellow-600' : 'text-red-600'
                            )}>{selectedOpp.riskLevel}</div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-slate-900 mb-3">Highlights</h3>
                        <div className="flex flex-wrap gap-2">
                            {selectedOpp.tags.map(tag => (
                                <Badge key={tag} variant="secondary" className="font-normal text-slate-600 bg-slate-100">
                                    <Check size={10} className="mr-1 text-green-600" /> {tag}
                                </Badge>
                            ))}
                        </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex gap-3">
                         <Info size={20} className="text-blue-600 shrink-0" />
                         <p className="text-xs text-blue-800 leading-relaxed">
                             This opportunity closes on <strong>{new Date(selectedOpp.closingDate).toLocaleDateString()}</strong>. 
                             Funds are held in escrow until the batch is fully subscribed. Insurance documentation is provided upon allocation.
                         </p>
                    </div>
                 </div>

                 <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div className="hidden sm:block">
                        <p className="text-xs text-slate-500">Total Investment Amount</p>
                        <p className="text-xl font-bold text-slate-900">{formatCurrency(selectedOpp.pricePerUnit)}</p>
                    </div>
                    {justClicked ? (
                         <Button size="lg" disabled className="w-full sm:w-auto bg-green-800 text-white">
                            <Check size={18} className="mr-2" /> Interest Registered
                         </Button>
                    ) : (
                        <Button onClick={handleInvestClick} size="lg" className="w-full sm:w-auto bg-green-700 hover:bg-green-800 text-white shadow-lg shadow-green-900/20">
                            Invest Now <ArrowRight size={18} className="ml-2" />
                        </Button>
                    )}
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default OpportunitiesView;