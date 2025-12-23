import React, { useState } from 'react';
import { LayoutDashboard, Beef, Factory, Menu, X, User, ShieldCheck, LogOut, Users, Briefcase, TrendingUp, Lightbulb, CreditCard, Radio } from 'lucide-react';
import { cn } from './ui';

interface LayoutProps {
  children: React.ReactNode;
  currentView: string;
  onNavigate: (view: string) => void;
  role: 'investor' | 'admin';
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate, role, onLogout }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // distinct navigation items based on role
  const navItems = role === 'investor' 
    ? [
        { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
        { id: 'livestock', label: 'Livestock', icon: Beef },
        { id: 'infrastructure', label: 'Infrastructure', icon: Factory },
      ]
    : [
        { id: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'admin-investors', label: 'Investors', icon: Users },
        { id: 'admin-updates', label: 'Updates', icon: Radio },
        { id: 'admin-opportunities', label: 'Listings', icon: Lightbulb },
        { id: 'admin-payouts', label: 'Payouts', icon: CreditCard },
      ];

  // Theme configurations
  const isInvestor = role === 'investor';
  const headerBg = isInvestor ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800';
  const logoText = isInvestor ? 'text-green-700' : 'text-white';
  const logoBadge = isInvestor ? 'bg-green-100 text-green-800' : 'bg-blue-900 text-blue-200';
  const poweredBy = isInvestor ? 'text-slate-400 border-slate-200' : 'text-slate-500 border-slate-700';
  
  // Refined Button Styles
  const navItemActive = isInvestor 
    ? 'bg-green-100 text-green-800 shadow-sm ring-1 ring-green-200 font-semibold' 
    : 'bg-blue-900 text-blue-100 ring-1 ring-blue-700 shadow-inner font-semibold';
  
  const navItemInactive = isInvestor
    ? 'text-slate-600 bg-transparent hover:bg-slate-100 hover:text-slate-900'
    : 'text-slate-400 bg-transparent hover:bg-slate-800 hover:text-slate-200';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Navigation */}
      <header className={cn("sticky top-0 z-40 w-full border-b shadow-sm transition-colors", headerBg)}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate(navItems[0].id)}>
              <h1 className={cn("text-xl font-bold tracking-tight flex items-center gap-2", logoText)}>
                Investview <span className={cn("text-xs px-2 py-0.5 rounded-full font-semibold", logoBadge)}>{isInvestor ? 'Pro' : 'Admin'}</span>
              </h1>
              <span className={cn("hidden sm:block text-xs mt-1 pl-3 border-l ml-2", poweredBy)}>Powered by Fudfarmer</span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={cn(
                    "flex items-center gap-2 px-5 py-2.5 rounded-full text-sm transition-all duration-200",
                    currentView === item.id ? navItemActive : navItemInactive
                  )}
                >
                  <item.icon size={18} />
                  {item.label}
                </button>
              ))}
            </nav>

            {/* User Profile / Logout */}
            <div className="flex items-center gap-4">
               <div className={cn("hidden md:flex items-center gap-3 pl-4 border-l", isInvestor ? 'border-slate-200' : 'border-slate-700')}>
                  <div className="text-right">
                    <p className={cn("text-sm font-medium leading-none", isInvestor ? 'text-slate-900' : 'text-slate-200')}>
                      {isInvestor ? 'Investor One' : 'System Admin'}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">
                      {isInvestor ? 'Premium Plan' : 'Super User'}
                    </p>
                  </div>
                  <div className={cn("h-9 w-9 rounded-full flex items-center justify-center shadow-sm border", 
                      isInvestor ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-slate-800 text-slate-400 border-slate-700')}>
                    {isInvestor ? <User size={18} /> : <ShieldCheck size={18} />}
                  </div>
               </div>
               
               <button 
                 onClick={onLogout}
                 className={cn("p-2 rounded-md transition-colors", 
                   isInvestor ? "text-slate-400 hover:bg-slate-100 hover:text-red-600" : "text-slate-500 hover:bg-slate-800 hover:text-red-400"
                 )}
                 title="Logout"
               >
                 <LogOut size={20} />
               </button>

               {/* Mobile Menu Button */}
               <button 
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
                  className={cn("md:hidden p-2 rounded-md", isInvestor ? "text-slate-500 hover:bg-slate-100" : "text-slate-400 hover:bg-slate-800")}
               >
                 {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
               </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 bg-slate-900/50 z-30" onClick={() => setMobileMenuOpen(false)}>
          <div className={cn("w-full shadow-lg p-4 border-b rounded-b-xl", isInvestor ? "bg-white border-slate-200" : "bg-slate-900 border-slate-800")} onClick={e => e.stopPropagation()}>
             <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { onNavigate(item.id); setMobileMenuOpen(false); }}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                    currentView === item.id 
                    ? (isInvestor ? 'bg-green-50 text-green-700' : 'bg-slate-800 text-blue-400')
                    : (isInvestor ? 'text-slate-600 hover:bg-slate-50' : 'text-slate-400 hover:bg-slate-800')
                  )}
                >
                  <item.icon size={20} />
                  {item.label}
                </button>
              ))}
              <div className={cn("mt-4 pt-4 border-t flex items-center justify-between px-2", isInvestor ? "border-slate-100" : "border-slate-800")}>
                  <div className="flex items-center gap-3">
                    <div className={cn("h-10 w-10 rounded-full flex items-center justify-center", isInvestor ? "bg-slate-100 text-slate-500" : "bg-slate-800 text-slate-400")}>
                        {isInvestor ? <User size={20} /> : <ShieldCheck size={20} />}
                    </div>
                    <div>
                        <p className={cn("text-sm font-medium", isInvestor ? "text-slate-900" : "text-slate-200")}>
                          {isInvestor ? 'Investor One' : 'System Admin'}
                        </p>
                        <p className="text-xs text-slate-500">Logged In</p>
                    </div>
                  </div>
                  <button onClick={onLogout} className="text-xs font-medium text-red-500 border border-red-200 px-3 py-1.5 rounded-md hover:bg-red-50">
                    Sign Out
                  </button>
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8 animate-fade-in">
          {children}
      </main>
    </div>
  );
};

export default Layout;