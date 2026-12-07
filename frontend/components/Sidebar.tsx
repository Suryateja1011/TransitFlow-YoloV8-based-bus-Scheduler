import React from 'react';
import { LayoutDashboard, Users, UserCheck, Bus, History } from 'lucide-react';

interface SidebarProps {
  activeTab: 'dashboard' | 'drivers' | 'conductors' | 'buses' | 'trip_history';
  setActiveTab: (tab: 'dashboard' | 'drivers' | 'conductors' | 'buses' | 'trip_history') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'drivers', label: 'Drivers', icon: Users },
    { id: 'conductors', label: 'Conductors', icon: UserCheck },
    { id: 'buses', label: 'Buses', icon: Bus },
    { id: 'trip_history', label: 'Trip History', icon: History },
  ] as const;

  return (
    <aside className="w-64 bg-slate-950 text-slate-100 flex flex-col h-screen shrink-0 border-r border-slate-800">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-900 flex items-center gap-3">
        <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-md">
          <Bus size={20} />
        </div>
        <div>
          <h1 className="text-lg font-black tracking-tight leading-none text-white">
            Metro<span className="text-indigo-400">Flow</span>
          </h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Admin Portal</p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200
                ${isActive 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }
              `}
            >
              <Icon size={16} className={isActive ? 'text-white' : 'text-slate-400'} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-900 flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
        <span>v3.0 (Active)</span>
        <span className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded text-slate-400">
          🟢 Connected
        </span>
      </div>
    </aside>
  );
};
