import React, { useState, useMemo } from 'react';
import { Investor, Animal, InfrastructureProject, AnimalType, HealthStatus, Opportunity, InvestmentInterest, LiquidationRequest, Announcement, UpdateLog } from '../types';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge } from './ui';
import { Users, Plus, TrendingUp, Briefcase, ChevronLeft, Eye, ChevronUp, Search, Calendar, UserCheck, AlertCircle, Pencil, Trash2, CreditCard, Check, X, ArrowRight, Wallet, Activity, Radio, Megaphone, DollarSign, Mail, Phone, MapPin, Filter, Download, MoreHorizontal, History, Banknote, Clock, CheckCircle, FileText, ShieldCheck } from 'lucide-react';
import { cn } from './ui';

interface AdminViewProps {
  currentView: string;
  onNavigate: (view: string) => void;
  investors: Investor[];
  animals: Animal[];
  projects: InfrastructureProject[];
  opportunities: Opportunity[];
  interests: InvestmentInterest[];
  liquidationRequests?: LiquidationRequest[]; 
  updateLogs: UpdateLog[];
  addInvestor: (investor: Investor) => void;
  addAnimal: (animal: Animal) => void;
  addProject: (project: InfrastructureProject) => void;
  addRevenue: (projectId: string, month: string, revenue: number) => void;
  updateAnimalValue: (animalId: string, newValue: number) => void;
  addAnnouncement: (announcement: Announcement) => void;
  addOpportunity: (opportunity: Opportunity) => void;
  updateOpportunity: (opportunity: Opportunity) => void;
  deleteOpportunity: (id: string) => void;
  updateLiquidationStatus?: (id: string, status: 'APPROVED' | 'COMPLETED' | 'REJECTED') => void;
  updateInterestStatus?: (id: string, status: 'Pending' | 'Contacted' | 'Converted') => void;
}

const AdminView: React.FC<AdminViewProps> = ({ 
  currentView,
  onNavigate,
  investors, 
  animals,
  projects,
  opportunities,
  interests,
  liquidationRequests = [],
  updateLogs = [],
  addInvestor, 
  addAnimal, 
  addProject, 
  addRevenue,
  updateAnimalValue,
  addAnnouncement,
  addOpportunity,
  updateOpportunity,
  deleteOpportunity,
  updateLiquidationStatus,
  updateInterestStatus
}) => {
  // State
  const [viewingInvestorId, setViewingInvestorId] = useState<string | null>(null);
  const [isAddInvestorOpen, setIsAddInvestorOpen] = useState(false);
  const [isAllocationModalOpen, setIsAllocationModalOpen] = useState(false);
  
  // Investor Module State
  const [investorSearch, setInvestorSearch] = useState('');
  const [investorPlanFilter, setInvestorPlanFilter] = useState<'All' | 'Standard' | 'Premium'>('All');
  const [investorAssetTab, setInvestorAssetTab] = useState<'livestock' | 'infra'>('livestock');

  // Payout Module State
  const [payoutFilter, setPayoutFilter] = useState<'All' | 'PENDING' | 'APPROVED' | 'COMPLETED' | 'REJECTED'>('All');
  const [payoutSearch, setPayoutSearch] = useState('');

  // Forms State
  const [newInvestorName, setNewInvestorName] = useState('');
  const [newInvestorEmail, setNewInvestorEmail] = useState('');

  // Portfolio Form State
  const [selectedInvestorId, setSelectedInvestorId] = useState(investors[0]?.id || '');
  const [investmentType, setInvestmentType] = useState<'livestock' | 'infrastructure'>('livestock');
  const [isInvestorSelectable, setIsInvestorSelectable] = useState(false);
  
  // Animal Form
  const [animalType, setAnimalType] = useState<AnimalType>(AnimalType.GOAT);
  const [animalName, setAnimalName] = useState('');
  const [animalPrice, setAnimalPrice] = useState(0);
  const [animalCurrency, setAnimalCurrency] = useState('NGN');
  
  // Infra Form
  const [projectName, setProjectName] = useState('');
  const [projectAmount, setProjectAmount] = useState(0);
  const [projectCurrency, setProjectCurrency] = useState('NGN');

  // UPDATES MODULE STATES
  const [updateTab, setUpdateTab] = useState<'infra' | 'livestock' | 'news' | 'history'>('infra');
  
  // 1. Revenue Form
  const [revenueProjectId, setRevenueProjectId] = useState('');
  const [revenueMonth, setRevenueMonth] = useState('');
  const [revenueAmount, setRevenueAmount] = useState(0);

  // 2. Animal Value Form
  const [valInvestorId, setValInvestorId] = useState('');
  const [valAnimalId, setValAnimalId] = useState('');
  const [valNewAmount, setValNewAmount] = useState(0);

  // 3. Announcement Form
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annPriority, setAnnPriority] = useState<'Normal' | 'High' | 'Urgent'>('Normal');

  // Opportunity Form State
  const [isAddOpportunityOpen, setIsAddOpportunityOpen] = useState(false);
  const [editingOppId, setEditingOppId] = useState<string | null>(null);
  const [oppTitle, setOppTitle] = useState('');
  const [oppType, setOppType] = useState<'LIVESTOCK' | 'INFRASTRUCTURE'>('LIVESTOCK');
  const [oppDesc, setOppDesc] = useState('');
  const [oppRoi, setOppRoi] = useState('');
  const [oppDuration, setOppDuration] = useState('');
  const [oppPrice, setOppPrice] = useState(0);
  const [oppUnits, setOppUnits] = useState(0);
  const [oppRisk, setOppRisk] = useState<'Low' | 'Medium' | 'High'>('Low');
  const [oppClosingDate, setOppClosingDate] = useState('');

  // Helper
  const formatMoney = (amount: number, currency = 'NGN') => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: currency, maximumFractionDigits: 0 }).format(amount);
  };

  const adminStats = useMemo(() => {
    const totalInvestors = investors.length;
    const totalAnimals = animals.length;
    const totalProjects = projects.length;
    
    // Calculate total value managed (AUM)
    const totalLivestockValue = animals.reduce((acc, curr) => acc + (curr.isSold ? 0 : curr.currentValue), 0);
    const totalInfraValue = projects.reduce((acc, curr) => acc + curr.investedAmount, 0); 
    const totalAUM = totalLivestockValue + totalInfraValue;

    const pendingPayouts = liquidationRequests.filter(r => r.status === 'PENDING').length;
    const pendingInterests = interests.filter(i => i.status === 'Pending').length;
    const activeListings = opportunities.length;

    return { totalInvestors, totalAssets: totalAnimals + totalProjects, totalAUM, pendingPayouts, pendingInterests, activeListings };
  }, [investors, animals, projects, liquidationRequests, interests, opportunities]);

  const investorStats = useMemo(() => {
    const total = investors.length;
    const premium = investors.filter(i => i.plan === 'Premium').length;
    
    // Active investors (owning at least 1 unsold animal or active project)
    const activeInvestors = investors.filter(inv => {
        const hasAnimals = animals.some(a => a.ownerId === inv.id && !a.isSold);
        const hasProjects = projects.some(p => p.ownerId === inv.id && p.status === 'Active');
        return hasAnimals || hasProjects;
    }).length;

    return { total, premium, activeInvestors };
  }, [investors, animals, projects]);

  const payoutStats = useMemo(() => {
    const pending = liquidationRequests.filter(r => r.status === 'PENDING');
    const approved = liquidationRequests.filter(r => r.status === 'APPROVED');
    const completed = liquidationRequests.filter(r => r.status === 'COMPLETED');

    const pendingVal = pending.reduce((sum, r) => sum + r.amount, 0);
    const approvedVal = approved.reduce((sum, r) => sum + r.amount, 0);
    const completedVal = completed.reduce((sum, r) => sum + r.amount, 0);

    return {
        pendingCount: pending.length,
        pendingVolume: pendingVal,
        approvedCount: approved.length,
        approvedVolume: approvedVal,
        totalDisbursed: completedVal
    };
  }, [liquidationRequests]);

  const filteredPayouts = useMemo(() => {
     return liquidationRequests.filter(req => {
        const investor = investors.find(i => i.id === req.investorId);
        const matchesSearch = (investor?.name || '').toLowerCase().includes(payoutSearch.toLowerCase()) || 
                              req.id.toLowerCase().includes(payoutSearch.toLowerCase());
        const matchesFilter = payoutFilter === 'All' || req.status === payoutFilter;
        return matchesSearch && matchesFilter;
     });
  }, [liquidationRequests, payoutSearch, payoutFilter, investors]);

  const getInvestorStats = (investorId: string) => {
    const investorAnimals = animals.filter(a => a.ownerId === investorId) || [];
    const investorProjects = projects.filter(p => p.ownerId === investorId) || [];
    
    // Livestock current val
    const livestockValue = investorAnimals.reduce((acc, curr) => acc + (curr.isSold ? curr.soldPrice || 0 : curr.currentValue), 0);
    
    // Infra current val (invested + interest)
    const infraValue = investorProjects.reduce((acc, curr) => {
        const annualReturn = curr.investedAmount * 0.05;
        const accrued = annualReturn * curr.currentYear;
        return acc + curr.investedAmount + accrued;
    }, 0);

    return {
        livestockCount: investorAnimals.length,
        livestockBreakdown: {
            active: investorAnimals.filter(a => !a.isSold && a.healthStatus !== HealthStatus.DECEASED).length,
            sold: investorAnimals.filter(a => a.isSold).length,
            deceased: investorAnimals.filter(a => !a.isSold && a.healthStatus === HealthStatus.DECEASED).length
        },
        infraCount: investorProjects.length,
        infraBreakdown: {
            active: investorProjects.filter(p => p.status === 'Active').length,
            completed: investorProjects.filter(p => p.status === 'Completed').length
        },
        totalValue: livestockValue + infraValue,
        animals: investorAnimals,
        projects: investorProjects
    };
  };

  // Filtered Investors
  const filteredInvestors = useMemo(() => {
    return investors.filter(inv => {
        const matchesSearch = inv.name.toLowerCase().includes(investorSearch.toLowerCase()) || 
                              inv.email.toLowerCase().includes(investorSearch.toLowerCase());
        const matchesPlan = investorPlanFilter === 'All' || inv.plan === investorPlanFilter;
        return matchesSearch && matchesPlan;
    });
  }, [investors, investorSearch, investorPlanFilter]);

  const openAllocationModal = (investorId: string) => {
      setSelectedInvestorId(investorId);
      setInvestmentType('livestock'); // Default to livestock
      setIsInvestorSelectable(false); // Lock to this investor
      setIsAllocationModalOpen(true);
  };

  const openQuickAllocation = () => {
    if (investors.length > 0) setSelectedInvestorId(investors[0].id);
    setInvestmentType('livestock');
    setIsInvestorSelectable(true); // Allow selecting any investor
    setIsAllocationModalOpen(true);
  };

  const handleCreateInvestor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvestorName || !newInvestorEmail) return;
    
    addInvestor({
      id: `investor-${Date.now()}`,
      name: newInvestorName,
      email: newInvestorEmail,
      plan: 'Standard',
      joinedDate: new Date().toISOString().split('T')[0]
    });
    setNewInvestorName('');
    setNewInvestorEmail('');
    setIsAddInvestorOpen(false);
  };

  const handleCreateInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvestorId) return;

    if (investmentType === 'livestock') {
      const newAnimal: Animal = {
        id: `LV-${Date.now()}`,
        ownerId: selectedInvestorId,
        type: animalType,
        name: animalName,
        breed: 'Standard',
        purchaseDate: new Date().toISOString().split('T')[0],
        purchasePrice: animalPrice,
        currency: animalCurrency,
        currentValue: animalPrice,
        healthStatus: HealthStatus.GOOD,
        weightHistory: [{ date: new Date().toISOString().split('T')[0], weight: 10 }],
        ageMonths: 1,
        investmentDurationMonths: 0,
        location: 'Pending Assignment',
        notes: 'Newly acquired.',
        imageUrl: 'https://picsum.photos/400/300',
        isSold: false
      };
      addAnimal(newAnimal);
    } else {
      const newProject: InfrastructureProject = {
        id: `INF-${Date.now()}`,
        ownerId: selectedInvestorId,
        name: projectName,
        description: 'New Infrastructure Investment',
        location: 'Pending',
        investedAmount: projectAmount,
        currency: projectCurrency,
        startDate: new Date().toISOString().split('T')[0],
        currentYear: 1,
        status: 'Active',
        imageUrl: 'https://picsum.photos/600/400',
        salesPerformance: []
      };
      addProject(newProject);
    }
    setAnimalName(''); setAnimalPrice(0); setProjectName(''); setProjectAmount(0);
    setIsAllocationModalOpen(false);
  };

  const handleAddRevenue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revenueProjectId || !revenueMonth || revenueAmount <= 0) return;
    addRevenue(revenueProjectId, revenueMonth, revenueAmount);
    setRevenueMonth('');
    setRevenueAmount(0);
    alert('Revenue record added successfully.');
  };

  const handleUpdateAnimalValue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valAnimalId || valNewAmount <= 0) return;
    updateAnimalValue(valAnimalId, valNewAmount);
    setValNewAmount(0);
    alert('Market value updated successfully.');
  };

  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annMessage) return;
    addAnnouncement({
        id: `ann-${Date.now()}`,
        title: annTitle,
        message: annMessage,
        priority: annPriority,
        date: new Date().toISOString()
    });
    setAnnTitle('');
    setAnnMessage('');
    alert('Announcement published to Investor Dashboard.');
  };

  const resetOpportunityForm = () => {
    setOppTitle('');
    setOppType('LIVESTOCK');
    setOppDesc('');
    setOppRoi('');
    setOppDuration('');
    setOppPrice(0);
    setOppUnits(0);
    setOppRisk('Low');
    setOppClosingDate('');
    setEditingOppId(null);
  };

  const openCreateModal = () => {
    resetOpportunityForm();
    setIsAddOpportunityOpen(true);
  };

  const openEditModal = (opp: Opportunity) => {
    setEditingOppId(opp.id);
    setOppTitle(opp.title);
    setOppType(opp.type);
    setOppDesc(opp.description);
    setOppRoi(opp.roi);
    setOppDuration(opp.duration);
    setOppPrice(opp.pricePerUnit);
    setOppUnits(opp.totalUnits);
    setOppRisk(opp.riskLevel);
    setOppClosingDate(opp.closingDate);
    setIsAddOpportunityOpen(true);
  };

  const handleDeleteOpportunity = (id: string) => {
    if(window.confirm("Are you sure you want to delete this listing? This action cannot be undone.")) {
        deleteOpportunity(id);
    }
  };

  const handleCreateOrUpdateOpportunity = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingOppId) {
        // UPDATE Existing
        const oldOpp = opportunities.find(o => o.id === editingOppId);
        if (oldOpp) {
            const soldUnits = oldOpp.totalUnits - oldOpp.availableUnits;
            const newTotal = Math.max(soldUnits, oppUnits);
            const newAvailable = newTotal - soldUnits;

            const updatedOpp: Opportunity = {
                ...oldOpp,
                title: oppTitle,
                type: oppType,
                description: oppDesc,
                roi: oppRoi,
                duration: oppDuration,
                pricePerUnit: oppPrice,
                totalUnits: newTotal,
                availableUnits: newAvailable,
                riskLevel: oppRisk,
                closingDate: oppClosingDate,
                imageUrl: oldOpp.type === oppType ? oldOpp.imageUrl : (oppType === 'LIVESTOCK' 
                    ? 'https://images.unsplash.com/photo-1590234193836-7c9c0cb878f4?q=80&w=2070&auto=format&fit=crop' 
                    : 'https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=2073&auto=format&fit=crop'),
            };
            updateOpportunity(updatedOpp);
        }
    } else {
        // CREATE New
        const newOpp: Opportunity = {
            id: `opp-${Date.now()}`,
            title: oppTitle,
            type: oppType,
            description: oppDesc,
            roi: oppRoi,
            duration: oppDuration,
            pricePerUnit: oppPrice,
            availableUnits: oppUnits,
            totalUnits: oppUnits,
            riskLevel: oppRisk,
            closingDate: oppClosingDate,
            imageUrl: oppType === 'LIVESTOCK' 
                ? 'https://images.unsplash.com/photo-1590234193836-7c9c0cb878f4?q=80&w=2070&auto=format&fit=crop' 
                : 'https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=2073&auto=format&fit=crop',
            tags: ['New Listing', oppType === 'LIVESTOCK' ? 'AgriTech' : 'Infrastructure']
        };
        addOpportunity(newOpp);
    }

    setIsAddOpportunityOpen(false);
    resetOpportunityForm();
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <header className="mb-6">
        <h2 className="text-3xl font-bold text-slate-900">
           {currentView === 'admin-dashboard' && 'System Dashboard'}
           {currentView === 'admin-investors' && (viewingInvestorId ? 'Investor Profile' : 'Investor Management')}
           {currentView === 'admin-updates' && 'System Updates Center'}
           {currentView === 'admin-opportunities' && 'Investment Opportunities'}
           {currentView === 'admin-payouts' && 'Payout Requests'}
        </h2>
        <p className="text-slate-500 mt-1">
           {currentView === 'admin-dashboard' && 'Overview of system performance, assets under management, and pending actions.'}
           {currentView === 'admin-investors' && (viewingInvestorId ? 'Detailed view of assets and history.' : 'View registered investors and create new accounts.')}
           {currentView === 'admin-updates' && 'Manage revenue, asset valuations, and broadcast announcements.'}
           {currentView === 'admin-opportunities' && 'Manage listings and view interested investor leads.'}
           {currentView === 'admin-payouts' && 'Review, approve, and finalize investor liquidation requests.'}
        </p>
      </header>

      {/* DASHBOARD OVERVIEW */}
      {currentView === 'admin-dashboard' && (
         <div className="space-y-8">
            {/* 1. Stat Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               {/* Card 1: AUM */}
               <Card className="relative overflow-hidden border-slate-200 shadow-sm transition-shadow hover:shadow-md">
                  <CardContent className="p-6 pt-10">
                      <div className="flex justify-between items-start mb-4">
                          <div className="p-3 bg-slate-900 rounded-xl text-white"><Wallet size={24} /></div>
                          <span className="text-[11px] font-bold text-green-700 bg-green-50 px-2.5 py-1 rounded-md uppercase tracking-wider">AUM</span>
                      </div>
                      <div className="text-xl font-bold text-slate-900 tracking-tight">{formatMoney(adminStats.totalAUM)}</div>
                      <p className="text-sm text-slate-500 font-medium mt-2">Total Assets Under Management</p>
                  </CardContent>
               </Card>

               {/* Card 2: Investors */}
               <Card className="border-slate-200 shadow-sm transition-shadow hover:shadow-md">
                  <CardContent className="p-6 pt-10">
                      <div className="flex justify-between items-start mb-4">
                          <div className="p-3 bg-blue-50 rounded-xl text-blue-600"><Users size={24} /></div>
                      </div>
                      <div className="text-xl font-bold text-slate-900">{adminStats.totalInvestors}</div>
                      <p className="text-sm text-slate-500 font-medium mt-2">Registered Investors</p>
                  </CardContent>
               </Card>

               {/* Card 3: Payouts */}
               <Card className="border-slate-200 shadow-sm relative transition-shadow hover:shadow-md">
                  {adminStats.pendingPayouts > 0 && <span className="absolute top-4 right-4 h-2.5 w-2.5 rounded-full bg-orange-500 ring-4 ring-orange-50"></span>}
                  <CardContent className="p-6 pt-10">
                      <div className="flex justify-between items-start mb-4">
                          <div className="p-3 bg-orange-50 rounded-xl text-orange-600"><CreditCard size={24} /></div>
                      </div>
                      <div className="text-xl font-bold text-slate-900">{adminStats.pendingPayouts}</div>
                      <p className="text-sm text-slate-500 font-medium mt-2">Pending Payout Requests</p>
                  </CardContent>
               </Card>

               {/* Card 4: Assets */}
               <Card className="border-slate-200 shadow-sm transition-shadow hover:shadow-md">
                  <CardContent className="p-6 pt-10">
                      <div className="flex justify-between items-start mb-4">
                          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600"><Briefcase size={24} /></div>
                      </div>
                      <div className="text-xl font-bold text-slate-900">{adminStats.totalAssets}</div>
                      <p className="text-sm text-slate-500 font-medium mt-2">Active Assets Tracked</p>
                  </CardContent>
               </Card>
            </div>

            {/* 2. Activity & Actions Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* System Activity */}
                <Card className="h-full border-slate-200 shadow-sm">
                    <CardHeader className="pb-4">
                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                            <Activity size={24} /> System Activity
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-0">
                        {/* Payout Alert */}
                        {adminStats.pendingPayouts > 0 ? (
                            <div className="p-5 bg-orange-50/70 border border-orange-100 rounded-xl flex items-start gap-4 transition-colors hover:bg-orange-50">
                                <AlertCircle size={22} className="text-orange-600 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-base font-semibold text-orange-900">{adminStats.pendingPayouts} Payout requests pending approval</p>
                                    <p className="text-sm text-orange-700 mt-1">Review liquidity requirements in Payouts tab.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="p-5 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-4 text-slate-500">
                                <Check size={22} /> No pending payout requests.
                            </div>
                        )}

                        {/* Leads Alert */}
                         {adminStats.pendingInterests > 0 ? (
                            <div className="p-5 bg-blue-50/70 border border-blue-100 rounded-xl flex items-start gap-4 transition-colors hover:bg-blue-50">
                                <UserCheck size={22} className="text-blue-600 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-base font-semibold text-blue-900">{adminStats.pendingInterests} New investment leads</p>
                                    <p className="text-sm text-blue-700 mt-1">Potential investors waiting for contact in Opportunities tab.</p>
                                </div>
                            </div>
                        ) : (
                             <div className="p-5 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-4 text-slate-500">
                                <Check size={22} /> No new investment leads.
                            </div>
                        )}

                        {/* Listings Info */}
                        <div className="p-5 bg-slate-50/80 border border-slate-100 rounded-xl flex items-start gap-4">
                            <Briefcase size={22} className="text-slate-500 mt-0.5 shrink-0" />
                            <div>
                                <p className="text-base font-semibold text-slate-900">{adminStats.activeListings} Active Investment Opportunities</p>
                                <p className="text-sm text-slate-500 mt-1">Currently public on the investor marketplace.</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card className="h-full border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-4">
                        <CardTitle className="text-xl font-bold">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1">
                        <div className="grid grid-cols-2 gap-4 h-full">
                            <button 
                                onClick={() => { onNavigate('admin-investors'); setIsAddInvestorOpen(true); }}
                                className="group flex flex-col items-center justify-center p-8 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-md hover:bg-slate-50/80 transition-all gap-4"
                            >
                                <Users size={32} className="text-slate-600 group-hover:text-slate-900 transition-colors" />
                                <span className="text-base font-semibold text-slate-900">Add Investor</span>
                            </button>

                            <button 
                                onClick={openQuickAllocation}
                                className="group flex flex-col items-center justify-center p-8 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-md hover:bg-slate-50/80 transition-all gap-4"
                            >
                                <Briefcase size={32} className="text-slate-600 group-hover:text-slate-900 transition-colors" />
                                <span className="text-base font-semibold text-slate-900">Allocate Asset</span>
                            </button>

                            <button 
                                onClick={() => onNavigate('admin-updates')}
                                className="group flex flex-col items-center justify-center p-8 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-md hover:bg-slate-50/80 transition-all gap-4"
                            >
                                <Radio size={32} className="text-slate-600 group-hover:text-slate-900 transition-colors" />
                                <span className="text-base font-semibold text-slate-900">System Updates</span>
                            </button>

                            <button 
                                onClick={() => onNavigate('admin-payouts')}
                                className="group flex flex-col items-center justify-center p-8 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-md hover:bg-slate-50/80 transition-all gap-4"
                            >
                                <CreditCard size={32} className="text-slate-600 group-hover:text-slate-900 transition-colors" />
                                <span className="text-base font-semibold text-slate-900">Process Payouts</span>
                            </button>
                        </div>
                    </CardContent>
                </Card>
            </div>
         </div>
      )}

      {/* UPDATES VIEW */}
      {currentView === 'admin-updates' && (
        <div className="max-w-4xl mx-auto space-y-6">
            
            {/* Tabs */}
            <div className="flex p-1 bg-slate-200/50 rounded-xl mb-6 gap-1">
                <button 
                    onClick={() => setUpdateTab('infra')}
                    className={cn("flex-1 py-3 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all", 
                        updateTab === 'infra' ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-700")}
                >
                    <TrendingUp size={16}/> Infrastructure Revenue
                </button>
                <button 
                    onClick={() => setUpdateTab('livestock')}
                    className={cn("flex-1 py-3 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all", 
                        updateTab === 'livestock' ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-700")}
                >
                    <DollarSign size={16}/> Animal Market Value
                </button>
                <button 
                    onClick={() => setUpdateTab('news')}
                    className={cn("flex-1 py-3 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all", 
                        updateTab === 'news' ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-700")}
                >
                    <Megaphone size={16}/> Investor News
                </button>
                <button 
                    onClick={() => setUpdateTab('history')}
                    className={cn("flex-1 py-3 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all", 
                        updateTab === 'history' ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-700")}
                >
                    <History size={16}/> History Log
                </button>
            </div>

            {/* TAB 1: Revenue */}
            {updateTab === 'infra' && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">Update Infrastructure Performance</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleAddRevenue} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium mb-1 block">Select Infrastructure Project</label>
                                <select 
                                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-green-700"
                                value={revenueProjectId}
                                onChange={e => setRevenueProjectId(e.target.value)}
                                >
                                <option value="" disabled>Select a project</option>
                                {projects.map(p => <option key={p.id} value={p.id}>{p.name} ({p.ownerId})</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                <label className="text-sm font-medium mb-1 block">Month</label>
                                <Input value={revenueMonth} onChange={e => setRevenueMonth(e.target.value)} placeholder="e.g. July" required />
                                </div>
                                <div>
                                <label className="text-sm font-medium mb-1 block">Revenue Amount</label>
                                <Input type="number" value={revenueAmount} onChange={e => setRevenueAmount(Number(e.target.value))} min="0" required />
                                </div>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-500 mt-4 border border-slate-100">
                                This will add a new sales record to the project's history and recalculate total returns for the investor.
                            </div>
                            <Button className="w-full">Upload Revenue Record</Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* TAB 2: Livestock Value */}
            {updateTab === 'livestock' && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">Update Livestock Market Value</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleUpdateAnimalValue} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium mb-1 block">Step 1: Select Investor</label>
                                <select 
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-green-700"
                                    value={valInvestorId}
                                    onChange={e => { setValInvestorId(e.target.value); setValAnimalId(''); }}
                                >
                                    <option value="" disabled>Choose an Investor</option>
                                    {investors.map(inv => <option key={inv.id} value={inv.id}>{inv.name}</option>)}
                                </select>
                            </div>
                            
                            <div>
                                <label className="text-sm font-medium mb-1 block">Step 2: Select Animal</label>
                                <select 
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-green-700 disabled:bg-slate-100 disabled:opacity-70"
                                    value={valAnimalId}
                                    onChange={e => setValAnimalId(e.target.value)}
                                    disabled={!valInvestorId}
                                >
                                    <option value="" disabled>Choose an Animal</option>
                                    {animals.filter(a => a.ownerId === valInvestorId && !a.isSold && a.healthStatus !== HealthStatus.DECEASED).map(a => (
                                        <option key={a.id} value={a.id}>{a.name} ({a.type}) - Current: {formatMoney(a.currentValue)}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1 block">New Market Value</label>
                                <Input type="number" value={valNewAmount} onChange={e => setValNewAmount(Number(e.target.value))} min="0" required />
                            </div>

                             <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-500 mt-4 border border-slate-100">
                                Updating the market value will immediately reflect on the investor's portfolio dashboard and affect their unrealized gain calculations.
                            </div>

                            <Button className="w-full" disabled={!valAnimalId || valNewAmount <= 0}>Update Valuation</Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* TAB 3: Announcements */}
            {updateTab === 'news' && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">Broadcast Important Updates</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleAddAnnouncement} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium mb-1 block">Announcement Title</label>
                                <Input value={annTitle} onChange={e => setAnnTitle(e.target.value)} placeholder="e.g. Q3 Dividends Processed" required />
                            </div>
                            
                            <div>
                                <label className="text-sm font-medium mb-1 block">Priority Level</label>
                                <select 
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-green-700"
                                    value={annPriority}
                                    onChange={e => setAnnPriority(e.target.value as any)}
                                >
                                    <option value="Normal">Normal</option>
                                    <option value="High">High</option>
                                    <option value="Urgent">Urgent</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1 block">Message Content</label>
                                <textarea 
                                    className="flex min-h-[120px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={annMessage} 
                                    onChange={e => setAnnMessage(e.target.value)} 
                                    placeholder="Enter detailed message for investors..." 
                                    required 
                                />
                            </div>

                            <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-500 mt-4 border border-slate-100">
                                This message will appear on the main dashboard for ALL investors. Use High or Urgent priority for critical alerts like payouts or system maintenance.
                            </div>

                            <Button className="w-full">Publish Announcement</Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* TAB 4: History */}
            {updateTab === 'history' && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">Admin Action History</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Timestamp</th>
                                        <th className="px-6 py-4 font-medium">Type</th>
                                        <th className="px-6 py-4 font-medium">Action</th>
                                        <th className="px-6 py-4 font-medium">User</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {updateLogs.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                                                No history logs available.
                                            </td>
                                        </tr>
                                    ) : updateLogs.map(log => (
                                        <tr key={log.id} className="hover:bg-slate-50/50">
                                            <td className="px-6 py-4 text-slate-500 text-xs whitespace-nowrap">
                                                {new Date(log.timestamp).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge 
                                                    variant={
                                                        log.type === 'REVENUE' ? 'secondary' : 
                                                        log.type === 'VALUATION' ? 'success' : 'default'
                                                    }
                                                    className={cn(
                                                        log.type === 'REVENUE' && "bg-blue-100 text-blue-700",
                                                        log.type === 'VALUATION' && "bg-green-100 text-green-700",
                                                        log.type === 'ANNOUNCEMENT' && "bg-orange-100 text-orange-700"
                                                    )}
                                                >
                                                    {log.type}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-slate-900">{log.title}</div>
                                                <div className="text-xs text-slate-500 mt-1 max-w-md">{log.details}</div>
                                            </td>
                                            <td className="px-6 py-4 text-slate-500 text-xs">
                                                {log.user}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
      )}

      {/* OPPORTUNITIES VIEW */}
      {currentView === 'admin-opportunities' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Listings Grid */}
            <div className="lg:col-span-2 space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg text-slate-900">Active Listings</h3>
                        <p className="text-slate-500 text-sm">Manage current investment batches and projects.</p>
                    </div>
                    <Button onClick={openCreateModal} className="gap-2">
                        <Plus size={16} /> Create Listing
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {opportunities.map(opp => {
                         const soldPercentage = ((opp.totalUnits - opp.availableUnits) / opp.totalUnits) * 100;
                         return (
                            <Card key={opp.id} className="overflow-hidden hover:shadow-md transition-all flex flex-col">
                                <div className="h-32 bg-slate-100 relative">
                                    <img src={opp.imageUrl} alt={opp.title} className="w-full h-full object-cover" />
                                    <div className="absolute top-2 left-2">
                                        <Badge variant={opp.type === 'LIVESTOCK' ? 'success' : 'default'}>{opp.type}</Badge>
                                    </div>
                                </div>
                                <CardContent className="p-4 flex-1 flex flex-col">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-slate-900 line-clamp-1" title={opp.title}>{opp.title}</h4>
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-slate-500 mb-4">
                                        <span className="flex items-center gap-1"><TrendingUp size={12}/> {opp.roi}</span>
                                        <span className="flex items-center gap-1"><Calendar size={12}/> {opp.duration}</span>
                                    </div>
                                    
                                    <div className="mt-auto space-y-3">
                                        <div>
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-slate-500">Sales Progress</span>
                                                <span className="font-medium">{soldPercentage.toFixed(0)}%</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                <div className="h-full bg-green-500 rounded-full" style={{width: `${soldPercentage}%`}}></div>
                                            </div>
                                            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                                                <span>{opp.totalUnits - opp.availableUnits} Sold</span>
                                                <span>{opp.availableUnits} Left</span>
                                            </div>
                                        </div>
                                        
                                        <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                                            <span className="font-bold text-slate-900">{formatMoney(opp.pricePerUnit)}</span>
                                            <div className="flex gap-1">
                                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => openEditModal(opp)}><Pencil size={14} className="text-blue-600"/></Button>
                                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => handleDeleteOpportunity(opp.id)}><Trash2 size={14} className="text-red-500"/></Button>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                         );
                    })}
                </div>
            </div>

            {/* Right: Leads Panel */}
            <div className="space-y-6">
                <Card className="h-full">
                    <CardHeader className="border-b border-slate-100 pb-4">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <UserCheck size={18} className="text-blue-600"/> Investor Leads
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {interests.length === 0 ? (
                            <div className="p-8 text-center text-slate-500 text-sm">No active leads found.</div>
                        ) : (
                            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                                {interests.map(interest => {
                                    const investor = investors.find(i => i.id === interest.investorId);
                                    const opp = opportunities.find(o => o.id === interest.opportunityId);
                                    if(!investor || !opp) return null;

                                    return (
                                        <div key={interest.id} className="p-4 hover:bg-slate-50/50 transition-colors">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <p className="font-medium text-slate-900 text-sm">{investor.name}</p>
                                                    <p className="text-xs text-slate-500">{new Date(interest.timestamp).toLocaleDateString()}</p>
                                                </div>
                                                <Badge variant={interest.status === 'Pending' ? 'destructive' : interest.status === 'Contacted' ? 'secondary' : 'success'} className="text-[10px]">
                                                    {interest.status}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-slate-600 mb-3 bg-slate-50 p-2 rounded border border-slate-100">
                                                Interested in <span className="font-medium">{opp.title}</span>
                                            </p>
                                            
                                            {interest.status === 'Pending' && (
                                                <Button 
                                                    size="sm" 
                                                    variant="outline" 
                                                    className="w-full h-8 text-xs border-blue-200 text-blue-700 hover:bg-blue-50"
                                                    onClick={() => updateInterestStatus && updateInterestStatus(interest.id, 'Contacted')}
                                                >
                                                    Mark Contacted
                                                </Button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
      )}

      {/* PAYOUTS VIEW */}
      {currentView === 'admin-payouts' && (
        <div className="space-y-6">
            {/* 1. Data Centre Snapshot */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-orange-50/50 border-orange-100">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-orange-600 mb-1">Pending Liquidity Queue</p>
                                <h3 className="text-2xl font-bold text-slate-900">{formatMoney(payoutStats.pendingVolume)}</h3>
                                <p className="text-xs text-orange-700 mt-2 flex items-center gap-1">
                                    <Clock size={12} /> {payoutStats.pendingCount} requests waiting
                                </p>
                            </div>
                            <div className="p-3 bg-orange-100 rounded-lg text-orange-600">
                                <AlertCircle size={24} />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-blue-50/50 border-blue-100">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-blue-600 mb-1">Approved for Processing</p>
                                <h3 className="text-2xl font-bold text-slate-900">{formatMoney(payoutStats.approvedVolume)}</h3>
                                <p className="text-xs text-blue-700 mt-2 flex items-center gap-1">
                                    <CheckCircle size={12} /> {payoutStats.approvedCount} ready for disbursement
                                </p>
                            </div>
                            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
                                <FileText size={24} />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-green-50/50 border-green-100">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-green-600 mb-1">Total Disbursed (YTD)</p>
                                <h3 className="text-2xl font-bold text-slate-900">{formatMoney(payoutStats.totalDisbursed)}</h3>
                                <p className="text-xs text-green-700 mt-2 flex items-center gap-1">
                                    <Banknote size={12} /> Successfully transferred
                                </p>
                            </div>
                            <div className="p-3 bg-green-100 rounded-lg text-green-600">
                                <Wallet size={24} />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* 2. Controls & Table */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-end md:items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                 <div className="flex gap-4 flex-1">
                    <div className="relative max-w-sm w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <Input 
                            placeholder="Search by investor or ID..." 
                            className="pl-9" 
                            value={payoutSearch}
                            onChange={e => setPayoutSearch(e.target.value)}
                        />
                    </div>
                    <select 
                        className="h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-green-700"
                        value={payoutFilter}
                        onChange={e => setPayoutFilter(e.target.value as any)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="PENDING">Pending Review</option>
                        <option value="APPROVED">Approved</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="REJECTED">Rejected</option>
                    </select>
                 </div>
                 <Button variant="outline" className="gap-2">
                    <Download size={16}/> Export Report
                 </Button>
            </div>

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 font-medium">Request Details</th>
                                <th className="px-6 py-4 font-medium">Asset Context</th>
                                <th className="px-6 py-4 font-medium">Type</th>
                                <th className="px-6 py-4 font-medium text-right">Amount</th>
                                <th className="px-6 py-4 font-medium text-center">Status</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredPayouts.map(req => {
                                const investor = investors.find(i => i.id === req.investorId);
                                return (
                                    <tr key={req.id} className="hover:bg-slate-50/50">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-900">{investor?.name || 'Unknown'}</div>
                                            <div className="text-xs text-slate-500">{new Date(req.requestDate).toLocaleDateString()} • {req.id}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                             <div className="flex items-center gap-2">
                                                <Badge variant="outline" className="text-[10px] h-5">{req.assetType}</Badge>
                                                <span className="text-xs text-slate-600 font-mono">{req.assetId}</span>
                                             </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={cn("text-xs font-medium px-2 py-1 rounded-full", req.requestType === 'MATURITY' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700')}>
                                                {req.requestType === 'MATURITY' ? 'Maturity' : 'Early Exit'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-bold text-slate-900">
                                            {formatMoney(req.amount)}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <Badge 
                                                variant={req.status === 'PENDING' ? 'secondary' : req.status === 'APPROVED' ? 'default' : req.status === 'COMPLETED' ? 'success' : 'destructive'}
                                            >
                                                {req.status}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {req.status === 'PENDING' && (
                                                <div className="flex justify-end gap-2">
                                                    <Button 
                                                        size="sm" 
                                                        onClick={() => updateLiquidationStatus && updateLiquidationStatus(req.id, 'APPROVED')}
                                                        className="h-8 bg-blue-600 hover:bg-blue-700"
                                                    >
                                                        Approve
                                                    </Button>
                                                    <Button 
                                                        size="sm" 
                                                        variant="ghost"
                                                        onClick={() => updateLiquidationStatus && updateLiquidationStatus(req.id, 'REJECTED')}
                                                        className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                    >
                                                        Reject
                                                    </Button>
                                                </div>
                                            )}
                                            {req.status === 'APPROVED' && (
                                                <Button 
                                                    size="sm" 
                                                    onClick={() => updateLiquidationStatus && updateLiquidationStatus(req.id, 'COMPLETED')}
                                                    className="h-8 bg-green-600 hover:bg-green-700"
                                                >
                                                    Mark Disbursed
                                                </Button>
                                            )}
                                             {(req.status === 'COMPLETED' || req.status === 'REJECTED') && (
                                                <span className="text-xs text-slate-400 italic">No actions</span>
                                            )}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
      )}

      {/* INVESTORS VIEW */}
      {currentView === 'admin-investors' && (
        <>
          {viewingInvestorId ? (
            /* DETAILED INVESTOR DASHBOARD */
            (() => {
                const investor = investors.find(i => i.id === viewingInvestorId);
                const stats = investor ? getInvestorStats(investor.id) : null;
                if (!investor || !stats) return <div>Investor not found</div>;

                return (
                    <div className="space-y-6">
                        {/* Navigation */}
                        <div className="flex items-center justify-between">
                            <Button variant="ghost" size="sm" onClick={() => setViewingInvestorId(null)} className="text-slate-500 gap-1 pl-0 hover:bg-transparent hover:text-slate-900">
                                <ChevronLeft size={16} /> Back to Directory
                            </Button>
                            <div className="flex items-center gap-2">
                                <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="gap-2 text-slate-600"
                                    onClick={() => alert(`Emailing ${investor.email}`)}
                                >
                                    <Mail size={14}/> Contact
                                </Button>
                                <Button 
                                    size="sm" 
                                    className="gap-2 bg-green-700 hover:bg-green-800 shadow-sm"
                                    onClick={() => openAllocationModal(investor.id)}
                                >
                                    <Briefcase size={16}/> Allocate Asset
                                </Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Left Column: Profile Card */}
                            <div className="space-y-6">
                                <Card className="border-t-4 border-t-slate-800 overflow-hidden">
                                    <CardContent className="p-6">
                                        <div className="flex flex-col items-center text-center mb-6">
                                            <div className="h-24 w-24 rounded-full bg-slate-100 border-2 border-slate-200 flex items-center justify-center text-slate-400 mb-3">
                                                <Users size={40} />
                                            </div>
                                            <h2 className="text-xl font-bold text-slate-900">{investor.name}</h2>
                                            <p className="text-sm text-slate-500">{investor.email}</p>
                                            <div className="mt-3">
                                                <Badge variant={investor.plan === 'Premium' ? 'success' : 'secondary'}>{investor.plan} Member</Badge>
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-3 py-4 border-t border-slate-100">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-slate-500 flex items-center gap-2"><Calendar size={14}/> Joined</span>
                                                <span className="font-medium text-slate-900">{new Date(investor.joinedDate).toLocaleDateString()}</span>
                                            </div>
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-slate-500 flex items-center gap-2"><MapPin size={14}/> Region</span>
                                                <span className="font-medium text-slate-900">Nigeria</span>
                                            </div>
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-slate-500 flex items-center gap-2"><Phone size={14}/> Phone</span>
                                                <span className="font-medium text-slate-900">+234 800 000 0000</span>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
                                            <div className="bg-slate-50 p-3 rounded-lg text-center">
                                                <p className="text-xs text-slate-500 uppercase tracking-wider">Total AUM</p>
                                                <p className="font-bold text-slate-900 text-sm mt-1">{formatMoney(stats.totalValue)}</p>
                                            </div>
                                            <div className="bg-slate-50 p-3 rounded-lg text-center">
                                                <p className="text-xs text-slate-500 uppercase tracking-wider">Assets</p>
                                                <p className="font-bold text-slate-900 text-sm mt-1">{stats.livestockCount + stats.infraCount}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="pb-3 border-b border-slate-100">
                                        <CardTitle className="text-base">Quick Notes</CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-4">
                                        <p className="text-sm text-slate-500 italic">No notes added for this investor yet.</p>
                                        <Button variant="ghost" size="sm" className="mt-2 w-full text-slate-400 hover:text-slate-600">
                                            <Plus size={14} className="mr-1"/> Add Note
                                        </Button>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Right Column: Assets & Activity */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Asset Tabs */}
                                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                                    <div className="flex border-b border-slate-100">
                                        <button 
                                            onClick={() => setInvestorAssetTab('livestock')}
                                            className={cn("flex-1 py-4 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-2", 
                                                investorAssetTab === 'livestock' ? "border-green-600 text-green-700 bg-green-50/30" : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-700")}
                                        >
                                            <Briefcase size={16}/> Livestock ({stats.livestockCount})
                                        </button>
                                        <button 
                                            onClick={() => setInvestorAssetTab('infra')}
                                            className={cn("flex-1 py-4 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-2", 
                                                investorAssetTab === 'infra' ? "border-blue-600 text-blue-700 bg-blue-50/30" : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-700")}
                                        >
                                            <TrendingUp size={16}/> Infrastructure ({stats.infraCount})
                                        </button>
                                    </div>
                                    
                                    <div className="p-6">
                                        {investorAssetTab === 'livestock' && (
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center mb-2">
                                                    <h3 className="font-semibold text-slate-900">Livestock Holdings</h3>
                                                    <Button size="sm" variant="ghost" className="h-8 gap-1 text-slate-500"><Download size={14}/> Export</Button>
                                                </div>
                                                <div className="border rounded-lg overflow-hidden">
                                                    <table className="w-full text-sm">
                                                        <thead className="bg-slate-50 text-slate-500 font-medium">
                                                            <tr>
                                                                <th className="px-4 py-3 text-left">Animal</th>
                                                                <th className="px-4 py-3 text-right">Value</th>
                                                                <th className="px-4 py-3 text-center">Status</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-slate-100">
                                                            {stats.animals.length === 0 ? (
                                                                <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-400">No livestock assets found.</td></tr>
                                                            ) : stats.animals.map(animal => (
                                                                <tr key={animal.id} className="hover:bg-slate-50/50">
                                                                    <td className="px-4 py-3">
                                                                        <div className="font-medium text-slate-900">{animal.name}</div>
                                                                        <div className="text-xs text-slate-500">{animal.breed} • {animal.ageMonths}m</div>
                                                                    </td>
                                                                    <td className="px-4 py-3 text-right font-medium">
                                                                        {animal.isSold ? (
                                                                            <span className="text-blue-600">{formatMoney(animal.soldPrice || 0)}</span>
                                                                        ) : (
                                                                            <span>{formatMoney(animal.currentValue)}</span>
                                                                        )}
                                                                    </td>
                                                                    <td className="px-4 py-3 text-center">
                                                                        <Badge variant={animal.isSold ? 'secondary' : animal.healthStatus === 'Deceased' ? 'destructive' : 'success'} className="text-[10px]">
                                                                            {animal.isSold ? 'Sold' : animal.healthStatus}
                                                                        </Badge>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        )}

                                        {investorAssetTab === 'infra' && (
                                            <div className="space-y-4">
                                                 <div className="flex justify-between items-center mb-2">
                                                    <h3 className="font-semibold text-slate-900">Infrastructure Investments</h3>
                                                    <Button size="sm" variant="ghost" className="h-8 gap-1 text-slate-500"><Download size={14}/> Export</Button>
                                                </div>
                                                <div className="border rounded-lg overflow-hidden">
                                                    <table className="w-full text-sm">
                                                        <thead className="bg-slate-50 text-slate-500 font-medium">
                                                            <tr>
                                                                <th className="px-4 py-3 text-left">Project</th>
                                                                <th className="px-4 py-3 text-right">Invested</th>
                                                                <th className="px-4 py-3 text-center">Year</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-slate-100">
                                                            {stats.projects.length === 0 ? (
                                                                <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-400">No infrastructure assets found.</td></tr>
                                                            ) : stats.projects.map(proj => (
                                                                <tr key={proj.id} className="hover:bg-slate-50/50">
                                                                    <td className="px-4 py-3">
                                                                        <div className="font-medium text-slate-900">{proj.name}</div>
                                                                        <div className="text-xs text-slate-500">{proj.location}</div>
                                                                    </td>
                                                                    <td className="px-4 py-3 text-right font-mono text-slate-700">{formatMoney(proj.investedAmount)}</td>
                                                                    <td className="px-4 py-3 text-center text-slate-600">{proj.currentYear}/5</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()
          ) : (
            /* MAIN LIST VIEW */
            <div className="space-y-6">
                {/* Investor Data Snapshot */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-indigo-50/50 border-indigo-100">
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm font-medium text-indigo-600 mb-1">Total Investor Base</p>
                                    <h3 className="text-2xl font-bold text-slate-900">{investorStats.total}</h3>
                                    <p className="text-xs text-indigo-700 mt-2 flex items-center gap-1">
                                        <Users size={12} /> {investorStats.activeInvestors} Active Portfolios
                                    </p>
                                </div>
                                <div className="p-3 bg-indigo-100 rounded-lg text-indigo-600">
                                    <Users size={24} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-purple-50/50 border-purple-100">
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm font-medium text-purple-600 mb-1">Premium Members</p>
                                    <h3 className="text-2xl font-bold text-slate-900">{investorStats.premium}</h3>
                                    <p className="text-xs text-purple-700 mt-2 flex items-center gap-1">
                                        <ShieldCheck size={12} /> {((investorStats.premium / (investorStats.total || 1)) * 100).toFixed(0)}% of total users
                                    </p>
                                </div>
                                <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
                                    <ShieldCheck size={24} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-emerald-50/50 border-emerald-100">
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm font-medium text-emerald-600 mb-1">Total Assets Managed</p>
                                    <h3 className="text-2xl font-bold text-slate-900">{formatMoney(adminStats.totalAUM)}</h3>
                                    <p className="text-xs text-emerald-700 mt-2 flex items-center gap-1">
                                        <Briefcase size={12} /> Avg {formatMoney(adminStats.totalAUM / (investorStats.activeInvestors || 1))} / investor
                                    </p>
                                </div>
                                <div className="p-3 bg-emerald-100 rounded-lg text-emerald-600">
                                    <Wallet size={24} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters and Actions */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-end md:items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                        <div className="relative max-w-sm w-full md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <Input 
                                placeholder="Search by name or email..." 
                                className="pl-9" 
                                value={investorSearch}
                                onChange={e => setInvestorSearch(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                             <Filter size={16} className="text-slate-500"/>
                             <select 
                                className="h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-green-700"
                                value={investorPlanFilter}
                                onChange={e => setInvestorPlanFilter(e.target.value as any)}
                             >
                                <option value="All">All Plans</option>
                                <option value="Standard">Standard</option>
                                <option value="Premium">Premium</option>
                             </select>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" className="gap-2 text-slate-600">
                             <Download size={16} /> Export CSV
                        </Button>
                        <Button onClick={() => setIsAddInvestorOpen(true)} className="gap-2 bg-slate-900 hover:bg-slate-800 text-white">
                            <Plus size={16}/> Add Investor
                        </Button>
                    </div>
                </div>

                {/* Directory Table */}
                <Card>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-4 font-medium">Investor Details</th>
                                    <th className="px-6 py-4 font-medium">Joined Date</th>
                                    <th className="px-6 py-4 font-medium">Status</th>
                                    <th className="px-6 py-4 font-medium text-center">Portfolio Size</th>
                                    <th className="px-6 py-4 font-medium text-right">Total Value (AUM)</th>
                                    <th className="px-6 py-4 font-medium text-right"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredInvestors.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                            No investors found matching your filters.
                                        </td>
                                    </tr>
                                ) : filteredInvestors.map(inv => {
                                    const stats = getInvestorStats(inv.id);
                                    return (
                                        <tr key={inv.id} className="group hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                                                        {inv.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-slate-900">{inv.name}</div>
                                                        <div className="text-xs text-slate-500">{inv.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-slate-500 text-xs">
                                                {new Date(inv.joinedDate).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant={inv.plan === 'Premium' ? 'success' : 'secondary'} className="font-normal">{inv.plan}</Badge>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-600">
                                                    <span title="Livestock" className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded"><Briefcase size={12}/> {stats.livestockCount}</span>
                                                    <span title="Infrastructure" className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded"><TrendingUp size={12}/> {stats.infraCount}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right font-medium font-mono text-slate-900">
                                                {formatMoney(stats.totalValue)}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button 
                                                        size="sm" 
                                                        variant="ghost"
                                                        onClick={() => setViewingInvestorId(inv.id)}
                                                        className="h-8 w-8 p-0"
                                                        title="View Profile"
                                                    >
                                                        <Eye size={16}/>
                                                    </Button>
                                                    <Button 
                                                        size="sm" 
                                                        variant="ghost"
                                                        onClick={(e) => { e.stopPropagation(); openAllocationModal(inv.id); }}
                                                        className="h-8 w-8 p-0 text-green-700 hover:text-green-800 hover:bg-green-50"
                                                        title="Allocate Asset"
                                                    >
                                                        <Plus size={16}/>
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <div className="border-t border-slate-100 p-4 bg-slate-50/50 flex justify-between items-center text-xs text-slate-500">
                        <span>Showing {filteredInvestors.length} investors</span>
                        <div className="flex gap-2">
                             <Button variant="outline" size="sm" disabled className="h-7 text-xs">Previous</Button>
                             <Button variant="outline" size="sm" disabled className="h-7 text-xs">Next</Button>
                        </div>
                    </div>
                </Card>
            </div>
          )}
        </>
      )}

      {/* Add Investor Modal */}
      {isAddInvestorOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsAddInvestorOpen(false)}>
            <Card className="w-full max-w-md" onClick={e => e.stopPropagation()}>
                <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
                        <CardTitle className="text-lg">Register New Investor</CardTitle>
                        <button onClick={() => setIsAddInvestorOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleCreateInvestor} className="space-y-4">
                        <div>
                            <label className="text-sm font-medium mb-1 block">Full Name</label>
                            <Input value={newInvestorName} onChange={e => setNewInvestorName(e.target.value)} placeholder="e.g. John Doe" required />
                        </div>
                        <div>
                            <label className="text-sm font-medium mb-1 block">Email Address</label>
                            <Input type="email" value={newInvestorEmail} onChange={e => setNewInvestorEmail(e.target.value)} placeholder="john@example.com" required />
                        </div>
                        <div className="pt-2">
                            <Button className="w-full bg-slate-900 hover:bg-slate-800">Create Account</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
         </div>
      )}

      {/* Allocation Modal */}
      {isAllocationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsAllocationModalOpen(false)}>
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <CardHeader className="flex flex-row items-center justify-between sticky top-0 bg-white z-10 border-b border-slate-100">
                    <CardTitle className="text-lg">Allocate Asset to {investors.find(i => i.id === selectedInvestorId)?.name}</CardTitle>
                    <button onClick={() => setIsAllocationModalOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleCreateInvestment} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium mb-1 block">Investor</label>
                                <select 
                                className={cn("flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-green-700", !isInvestorSelectable && "bg-slate-100 opacity-70 cursor-not-allowed")}
                                value={selectedInvestorId}
                                disabled={!isInvestorSelectable}
                                onChange={e => setSelectedInvestorId(e.target.value)}
                                >
                                {investors.map(inv => <option key={inv.id} value={inv.id}>{inv.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-1 block">Investment Category</label>
                                <select 
                                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-green-700"
                                value={investmentType}
                                onChange={e => setInvestmentType(e.target.value as any)}
                                >
                                <option value="livestock">Livestock</option>
                                <option value="infrastructure">Infrastructure</option>
                                </select>
                            </div>
                        </div>

                        <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                            {investmentType === 'livestock' ? (
                            <div className="space-y-4 animate-fade-in">
                                <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium mb-1 block">Animal Type</label>
                                    <select className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                                    value={animalType} onChange={e => setAnimalType(e.target.value as AnimalType)}>
                                        {Object.values(AnimalType).map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-1 block">Animal Name/Tag</label>
                                    <Input value={animalName} onChange={e => setAnimalName(e.target.value)} placeholder="e.g. Bessie 2.0" required />
                                </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium mb-1 block">Currency</label>
                                    <select 
                                        className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                                        value={animalCurrency}
                                        onChange={e => setAnimalCurrency(e.target.value)}
                                    >
                                        <option value="NGN">NGN (₦)</option>
                                        <option value="USD">USD ($)</option>
                                        <option value="EUR">EUR (€)</option>
                                        <option value="GBP">GBP (£)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-1 block">Purchase Price</label>
                                    <Input type="number" value={animalPrice} onChange={e => setAnimalPrice(Number(e.target.value))} min="0" required />
                                </div>
                                </div>
                            </div>
                            ) : (
                            <div className="space-y-4 animate-fade-in">
                                <div>
                                <label className="text-sm font-medium mb-1 block">Project Name</label>
                                <Input value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="e.g. Solar Grid Alpha" required />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium mb-1 block">Currency</label>
                                    <select 
                                        className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                                        value={projectCurrency}
                                        onChange={e => setProjectCurrency(e.target.value)}
                                    >
                                        <option value="NGN">NGN (₦)</option>
                                        <option value="USD">USD ($)</option>
                                        <option value="EUR">EUR (€)</option>
                                        <option value="GBP">GBP (£)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-1 block">Invested Amount</label>
                                    <Input type="number" value={projectAmount} onChange={e => setProjectAmount(Number(e.target.value))} min="0" required />
                                </div>
                                </div>
                            </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <Button type="button" variant="outline" onClick={() => setIsAllocationModalOpen(false)}>Cancel</Button>
                            <Button type="submit">
                                Confirm {investmentType === 'livestock' ? 'Livestock Allocation' : 'Infrastructure Funding'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
      )}

      {/* Opportunity Modal */}
      {isAddOpportunityOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsAddOpportunityOpen(false)}>
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <CardHeader className="flex flex-row items-center justify-between sticky top-0 bg-white z-10 border-b border-slate-100">
                    <CardTitle className="text-lg">{editingOppId ? 'Edit Listing' : 'Create New Listing'}</CardTitle>
                    <button onClick={() => setIsAddOpportunityOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleCreateOrUpdateOpportunity} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="text-sm font-medium mb-1 block">Listing Title</label>
                                <Input value={oppTitle} onChange={e => setOppTitle(e.target.value)} placeholder="e.g. Batch #55: Premium Cattle" required />
                            </div>
                            
                            <div>
                                <label className="text-sm font-medium mb-1 block">Asset Type</label>
                                <select 
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-green-700"
                                    value={oppType}
                                    onChange={e => setOppType(e.target.value as any)}
                                >
                                    <option value="LIVESTOCK">Livestock</option>
                                    <option value="INFRASTRUCTURE">Infrastructure</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1 block">Risk Level</label>
                                <select 
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-green-700"
                                    value={oppRisk}
                                    onChange={e => setOppRisk(e.target.value as any)}
                                >
                                    <option value="Low">Low Risk</option>
                                    <option value="Medium">Medium Risk</option>
                                    <option value="High">High Risk</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1 block">Estimated ROI</label>
                                <Input value={oppRoi} onChange={e => setOppRoi(e.target.value)} placeholder="e.g. 20-25%" required />
                            </div>
                             <div>
                                <label className="text-sm font-medium mb-1 block">Duration</label>
                                <Input value={oppDuration} onChange={e => setOppDuration(e.target.value)} placeholder="e.g. 12 Months" required />
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1 block">Unit Price (₦)</label>
                                <Input type="number" value={oppPrice} onChange={e => setOppPrice(Number(e.target.value))} min="0" required />
                            </div>
                             <div>
                                <label className="text-sm font-medium mb-1 block">Total Units</label>
                                <Input type="number" value={oppUnits} onChange={e => setOppUnits(Number(e.target.value))} min="1" required />
                            </div>

                             <div>
                                <label className="text-sm font-medium mb-1 block">Closing Date</label>
                                <Input type="date" value={oppClosingDate} onChange={e => setOppClosingDate(e.target.value)} required />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium mb-1 block">Description</label>
                            <textarea 
                                className="flex min-h-[100px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                value={oppDesc}
                                onChange={e => setOppDesc(e.target.value)}
                                placeholder="Detailed description of the investment opportunity..."
                                required
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <Button type="button" variant="outline" onClick={() => setIsAddOpportunityOpen(false)}>Cancel</Button>
                            <Button type="submit">{editingOppId ? 'Update Listing' : 'Publish Listing'}</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
         </div>
      )}
    </div>
  );
};

export default AdminView;