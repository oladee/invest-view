import React, { useState, useMemo } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import LivestockView from './components/LivestockView';
import InfrastructureView from './components/InfrastructureView';
import AdminView from './components/AdminView';
import OpportunitiesView from './components/OpportunitiesView';
import LoginScreen from './components/LoginScreen';
import { MOCK_ANIMALS, MOCK_INFRASTRUCTURE, MOCK_INVESTORS, MOCK_OPPORTUNITIES, MOCK_INTERESTS, MOCK_LIQUIDATIONS } from './services/mockData';
import { DashboardStats, Investor, Animal, InfrastructureProject, Opportunity, InvestmentInterest, LiquidationRequest, Announcement, UpdateLog } from './types';
import { ChevronLeft } from 'lucide-react';
import { Button } from './components/ui';

const App: React.FC = () => {
  // Auth & View State
  const [userRole, setUserRole] = useState<'guest' | 'investor' | 'admin'>('guest');
  const [currentView, setCurrentView] = useState('dashboard');
  
  // Data State
  const [investors, setInvestors] = useState<Investor[]>(MOCK_INVESTORS);
  const [animals, setAnimals] = useState<Animal[]>(MOCK_ANIMALS);
  const [projects, setProjects] = useState<InfrastructureProject[]>(MOCK_INFRASTRUCTURE);
  const [opportunities, setOpportunities] = useState<Opportunity[]>(MOCK_OPPORTUNITIES);
  const [investmentInterests, setInvestmentInterests] = useState<InvestmentInterest[]>(MOCK_INTERESTS);
  const [liquidationRequests, setLiquidationRequests] = useState<LiquidationRequest[]>(MOCK_LIQUIDATIONS);
  const [announcements, setAnnouncements] = useState<Announcement[]>([
    {
        id: 'ann-1',
        title: 'Q3 Performance Report Available',
        message: 'The quarterly performance breakdown for all infrastructure assets has been finalized. Please review your updated portfolio values.',
        date: new Date().toISOString(),
        priority: 'Normal'
    }
  ]);
  const [updateLogs, setUpdateLogs] = useState<UpdateLog[]>([
      {
        id: 'log-init',
        type: 'REVENUE',
        title: 'System Initialization',
        details: 'Initial revenue data loaded for GreenValley Plant.',
        timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
        user: 'System'
      }
  ]);
  
  // Hardcoded current investor ID for demo purposes
  const currentInvestorId = 'investor-1';

  // Derived State
  const myAnimals = useMemo(() => animals.filter(a => a.ownerId === currentInvestorId), [animals]);
  const myProjects = useMemo(() => projects.filter(p => p.ownerId === currentInvestorId), [projects]);

  const stats: DashboardStats = useMemo(() => {
    // Livestock Stats
    const livestockCost = myAnimals.reduce((acc, curr) => acc + curr.purchasePrice, 0);
    const livestockCurrentValue = myAnimals.reduce((acc, curr) => acc + (curr.isSold ? curr.soldPrice || 0 : curr.currentValue), 0);
    
    // Infrastructure Stats
    const infraInvested = myProjects.reduce((acc, curr) => acc + curr.investedAmount, 0);
    
    // Simplified infra value calculation (Principal + 5% annual interest)
    const infraCurrentValue = myProjects.reduce((acc, curr) => {
        const annualReturn = curr.investedAmount * 0.05;
        const accrued = annualReturn * curr.currentYear;
        return acc + curr.investedAmount + accrued;
    }, 0);

    const totalInvested = livestockCost + infraInvested;
    const totalCurrentValue = livestockCurrentValue + infraCurrentValue;
    const unrealizedGain = totalCurrentValue - totalInvested;
    const unrealizedGainPercent = totalInvested > 0 ? (unrealizedGain / totalInvested) * 100 : 0;

    return {
      totalInvested,
      totalCurrentValue,
      livestockValue: livestockCurrentValue,
      infrastructureValue: infraCurrentValue,
      unrealizedGain,
      unrealizedGainPercent,
      activeAnimals: myAnimals.filter(a => !a.isSold && a.healthStatus !== 'Deceased').length,
      activeProjects: myProjects.filter(p => p.status === 'Active').length
    };
  }, [myAnimals, myProjects]);

  // Auth Handlers
  const handleLogin = (role: 'investor' | 'admin') => {
    setUserRole(role);
    // Set default view based on role
    setCurrentView(role === 'investor' ? 'dashboard' : 'admin-dashboard');
  };

  const handleLogout = () => {
    setUserRole('guest');
    setCurrentView('dashboard');
  };

  // Logging Helper
  const logAction = (type: 'REVENUE' | 'VALUATION' | 'ANNOUNCEMENT', title: string, details: string) => {
    const newLog: UpdateLog = {
        id: `log-${Date.now()}`,
        type,
        title,
        details,
        timestamp: new Date().toISOString(),
        user: 'System Admin'
    };
    setUpdateLogs(prev => [newLog, ...prev]);
  };

  // Actions
  const addInvestor = (investor: Investor) => setInvestors([...investors, investor]);
  const addAnimal = (animal: Animal) => setAnimals([...animals, animal]);
  const addProject = (project: InfrastructureProject) => setProjects([...projects, project]);
  
  const addRevenue = (projectId: string, month: string, revenue: number) => {
    const project = projects.find(p => p.id === projectId);
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        const newPerformance = [...(p.salesPerformance || []), { month, revenue }];
        return { ...p, salesPerformance: newPerformance };
      }
      return p;
    }));
    logAction('REVENUE', 'Infrastructure Revenue Update', `Added ${month} revenue of ₦${revenue.toLocaleString()} for ${project?.name || projectId}`);
  };

  const updateAnimalValue = (animalId: string, newValue: number) => {
    const animal = animals.find(a => a.id === animalId);
    setAnimals(prev => prev.map(a => {
        if (a.id === animalId) {
            return { ...a, currentValue: newValue };
        }
        return a;
    }));
    logAction('VALUATION', 'Livestock Market Value Adjustment', `Updated ${animal?.name || animalId} value to ₦${newValue.toLocaleString()}`);
  };

  const addAnnouncement = (announcement: Announcement) => {
    setAnnouncements([announcement, ...announcements]);
    logAction('ANNOUNCEMENT', 'Global Announcement', `Published "${announcement.title}" (${announcement.priority})`);
  };

  const addOpportunity = (opportunity: Opportunity) => setOpportunities([opportunity, ...opportunities]);

  const updateOpportunity = (updatedOpp: Opportunity) => {
    setOpportunities(prev => prev.map(o => o.id === updatedOpp.id ? updatedOpp : o));
  };

  const deleteOpportunity = (oppId: string) => {
    setOpportunities(prev => prev.filter(o => o.id !== oppId));
  };

  const handleInvestInterest = (oppId: string) => {
    const newInterest: InvestmentInterest = {
        id: `int-${Date.now()}`,
        investorId: currentInvestorId,
        opportunityId: oppId,
        timestamp: new Date().toISOString(),
        status: 'Pending'
    };
    setInvestmentInterests([newInterest, ...investmentInterests]);
  };
  
  const handleUpdateInterestStatus = (interestId: string, newStatus: 'Pending' | 'Contacted' | 'Converted') => {
      setInvestmentInterests(prev => prev.map(i => i.id === interestId ? { ...i, status: newStatus } : i));
  };

  const handleRequestLiquidation = (assetId: string, assetType: 'LIVESTOCK' | 'INFRASTRUCTURE', amount: number, type: 'MATURITY' | 'EARLY_RELEASE') => {
      const newRequest: LiquidationRequest = {
          id: `liq-${Date.now()}`,
          investorId: currentInvestorId,
          assetId,
          assetType,
          requestDate: new Date().toISOString(),
          requestType: type,
          amount,
          status: 'PENDING'
      };
      setLiquidationRequests([...liquidationRequests, newRequest]);
  };

  const handleUpdateLiquidationStatus = (id: string, status: 'APPROVED' | 'COMPLETED' | 'REJECTED') => {
      setLiquidationRequests(prev => prev.map(req => req.id === id ? { ...req, status } : req));
  };

  // 1. Guest View
  if (userRole === 'guest') {
    return <LoginScreen onLogin={handleLogin} />;
  }

  // 2. Main App View (Investor or Admin)
  return (
    <Layout 
      currentView={currentView} 
      onNavigate={setCurrentView} 
      role={userRole}
      onLogout={handleLogout}
    >
      {/* INVESTOR ROUTES */}
      {userRole === 'investor' && currentView === 'dashboard' && (
        <>
          <header className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Portfolio Overview</h2>
            <p className="text-gray-500 mt-1">Consolidated view of your Fudfarmer investments and real-time alerts.</p>
          </header>
          <Dashboard stats={stats} announcements={announcements} onViewOpportunities={() => setCurrentView('opportunities')} />
        </>
      )}
      
      {userRole === 'investor' && currentView === 'livestock' && (
        <>
          <header className="mb-6 flex justify-between items-end">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Livestock Portfolio</h2>
              <p className="text-gray-500 mt-1">Real-time data synced from RanchOs</p>
            </div>
            <div className="hidden md:block text-right">
              <span className="text-xs text-gray-400">Total Animals</span>
              <p className="text-xl font-bold text-green-700">{myAnimals.length}</p>
            </div>
          </header>
          <LivestockView 
            animals={myAnimals} 
            liquidationRequests={liquidationRequests} 
            onRequestLiquidation={handleRequestLiquidation}
          />
        </>
      )}

      {userRole === 'investor' && currentView === 'infrastructure' && (
        <>
          <header className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Infrastructure Funding</h2>
            <p className="text-gray-500 mt-1">Long-term projects, performance tracking, and projections</p>
          </header>
          <InfrastructureView 
            projects={myProjects} 
            liquidationRequests={liquidationRequests}
            onRequestLiquidation={handleRequestLiquidation}
          />
        </>
      )}

      {userRole === 'investor' && currentView === 'opportunities' && (
        <>
          <header className="mb-6 flex items-center gap-4">
             <Button variant="outline" size="sm" onClick={() => setCurrentView('dashboard')}>
               <ChevronLeft size={16} className="mr-1"/> Back
             </Button>
             <div>
                <h2 className="text-2xl font-bold text-gray-900">Investment Opportunities</h2>
                <p className="text-gray-500 mt-1">Available batches and projects for immediate funding.</p>
             </div>
          </header>
          <OpportunitiesView opportunities={opportunities} onInvestInterest={handleInvestInterest} />
        </>
      )}

      {/* ADMIN ROUTES */}
      {userRole === 'admin' && (
         <AdminView 
           currentView={currentView}
           onNavigate={setCurrentView}
           investors={investors} 
           animals={animals}
           projects={projects}
           opportunities={opportunities}
           interests={investmentInterests}
           liquidationRequests={liquidationRequests}
           updateLogs={updateLogs}
           addInvestor={addInvestor}
           addAnimal={addAnimal}
           addProject={addProject}
           addRevenue={addRevenue}
           updateAnimalValue={updateAnimalValue}
           addAnnouncement={addAnnouncement}
           addOpportunity={addOpportunity}
           updateOpportunity={updateOpportunity}
           deleteOpportunity={deleteOpportunity}
           updateLiquidationStatus={handleUpdateLiquidationStatus}
           updateInterestStatus={handleUpdateInterestStatus}
         />
      )}
    </Layout>
  );
};

export default App;