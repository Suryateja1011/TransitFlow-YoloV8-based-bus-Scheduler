import React, { useMemo } from 'react';
import { BusMap } from '../components/BusMap';
import { NODES, EDGES } from '../constants';
import { Route, BackendResponse, RouteStats } from '../types';
import { findPath } from '../utils/graph';
import { Bus, Play, AlertTriangle, Navigation, CheckCircle, Info, ChevronDown, BarChart3, Calculator, ScanEye, Clock, TrendingUp, Users, RotateCcw, ShieldCheck, UserX } from 'lucide-react';

interface DashboardProps {
  // Manual Mode State
  sourceId: string;
  setSourceId: (id: string) => void;
  targetId: string;
  setTargetId: (id: string) => void;
  isAnimating: boolean;
  
  // Backend & Simulation State
  customImages: Record<string, string>;
  peopleCounts: Record<string, number>;
  totalBuses: number;
  setTotalBuses: (n: number) => void;
  totalCycles: number;
  setTotalCycles: (n: number) => void;
  isPredicting: boolean;
  completeBusId: string;
  setCompleteBusId: (s: string) => void;
  leaveStaffId: string;
  setLeaveStaffId: (s: string) => void;
  
  // Analytics Data
  simulationData: BackendResponse | null;
  simulationTime: number;
  isSimulating: boolean;
  busStats: Record<string, RouteStats>;
  
  // Handlers
  handleStartAnimation: () => void;
  handleAnimationComplete: () => void;
  handleNodeClick: (nodeId: string) => void;
  handlePredict: () => void;
  handleSimulationUpdate: (stats: Record<string, RouteStats>) => void;
  handleStopSimulation: () => void;
  handleCompleteTrip: () => void;
  handleMarkLeave: () => void;
  
  // Reset System Handler
  handleResetSystem: () => Promise<void>;
  isResetting: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({
  sourceId,
  setSourceId,
  targetId,
  setTargetId,
  isAnimating,
  customImages,
  peopleCounts,
  totalBuses,
  setTotalBuses,
  totalCycles,
  setTotalCycles,
  isPredicting,
  completeBusId,
  setCompleteBusId,
  leaveStaffId,
  setLeaveStaffId,
  simulationData,
  simulationTime,
  isSimulating,
  busStats,
  handleStartAnimation,
  handleAnimationComplete,
  handleNodeClick,
  handlePredict,
  handleSimulationUpdate,
  handleStopSimulation,
  handleCompleteTrip,
  handleMarkLeave,
  handleResetSystem,
  isResetting,
}) => {

  const totalPassengers = useMemo(() => {
    return Object.values(peopleCounts).reduce(
      (acc: number, count: number) => acc + count,
      0
    );
  }, [peopleCounts]);

  const activeRoute = useMemo<Route | null>(() => {
    const path = findPath(sourceId, targetId, EDGES);
    if (!path && sourceId !== targetId) return null;
    if (!path) return null;
    return {
      id: 999,
      name: `Express: ${sourceId} to ${targetId}`,
      path: path,
      color: '#3b82f6',
    };
  }, [sourceId, targetId]);

  const manualRoutePeopleCount = useMemo(() => {
    if (!activeRoute) return 0;
    return activeRoute.path.reduce((sum, nodeId) => sum + (peopleCounts[nodeId] || 0), 0);
  }, [activeRoute, peopleCounts]);

  const nodeList = Object.values(NODES);

  return (
    <div className="h-full flex flex-col md:flex-row bg-slate-100 text-slate-800 font-sans antialiased overflow-hidden">
      {/* Left Column: Dashboard Control & Metric Overviews */}
      <aside className="w-full md:w-[440px] bg-white border-r border-slate-200 shadow-xl z-20 flex flex-col h-screen shrink-0">
        
        {/* Scrollable Configuration Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/50">
          
          {/* Section: Config Parameters */}
          <section className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3.5">
             <div className="flex justify-between items-center">
                <h2 className="text-[11px] font-bold uppercase text-slate-400 flex items-center gap-1.5 tracking-wider"><BarChart3 size={15} /> Parameters</h2>
                <div className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md">
                    <Users size={12} className="text-slate-500"/>
                    <span className="text-[11px] font-bold text-slate-600">Demand: {totalPassengers}</span>
                </div>
             </div>
             <div className="grid grid-cols-2 gap-3">
                 <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Total Buses</label>
                    <div className="bg-slate-50 rounded-lg border border-slate-200 flex items-center px-3 py-1.5 group focus-within:border-indigo-500 transition-colors">
                        <Calculator className="text-slate-400 mr-2 shrink-0" size={15} />
                        <input type="number" value={totalBuses} onChange={(e) => setTotalBuses(parseInt(e.target.value) || 0)} className="w-full bg-transparent border-none focus:ring-0 font-bold text-base text-slate-700 p-0" />
                    </div>
                 </div>
                 <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Cycle Duration</label>
                    <div className="bg-slate-50 rounded-lg border border-slate-200 flex items-center px-3 py-1.5 group focus-within:border-indigo-500 transition-colors">
                        <Clock className="text-slate-400 mr-2 shrink-0" size={15} />
                        <input type="number" value={totalCycles} onChange={(e) => setTotalCycles(parseInt(e.target.value) || 0)} className="w-full bg-transparent border-none focus:ring-0 font-bold text-base text-slate-700 p-0" /><span className="text-xs text-slate-400 font-bold ml-1">s</span>
                    </div>
                 </div>
             </div>
          </section>

          {/* Dynamic Render Context Switch: Analytics Output OR Manual Entry Selection */}
          {simulationData ? (
             <div className="space-y-4 animate-fade-in">
                
                {/* Visual Simulation Clock Timer Breakdown */}
                <div className="bg-slate-900 rounded-xl p-4 text-white relative overflow-hidden shadow-inner">
                    <div className="flex justify-between items-center z-10 relative">
                        <div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Simulation Timeline</span>
                            <div className="text-3xl font-black font-mono tracking-tight tabular-nums text-indigo-400">
                                {simulationTime.toString().padStart(2, '0')}<span className="text-sm text-slate-500"> / {totalCycles}s</span>
                            </div>
                        </div>
                        {isSimulating ? (
                             <div className="h-6 w-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                             <CheckCircle className="text-emerald-400 w-6 h-6" />
                        )}
                    </div>
                    <div className="absolute bottom-0 left-0 h-1 bg-indigo-500 transition-all duration-1000 ease-linear" style={{ width: `${(simulationTime / totalCycles) * 100}%` }}></div>
                </div>

                {/* Performance Yield Indicator */}
                {simulationData.saved_buses > 0 && (
                     <div className="bg-emerald-50 border border-emerald-500/20 p-3 rounded-xl flex items-center gap-3">
                        <div className="bg-emerald-500 p-1.5 rounded-lg text-white shadow-sm"><TrendingUp size={16} /></div>
                        <div>
                            <span className="block text-emerald-900 font-bold text-xs">Resource Efficiency Active</span>
                            <span className="text-emerald-700 font-medium text-[11px]">Conserved {simulationData.saved_buses} transit system assets.</span>
                        </div>
                     </div>
                )}

                {/* Data Collection View Grid: System Analytics Block Table */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Route Optimization Analytics</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-50 text-[9px] uppercase text-slate-400 font-bold border-b border-slate-200">
                                <tr>
                                    <th className="px-3 py-2">Route</th>
                                    <th className="px-2 py-2 text-center">Ppl</th>
                                    <th className="px-2 py-2 text-center">Prob</th>
                                    <th className="px-2 py-2 text-center">Alloc</th>
                                    <th className="px-2 py-2 text-center text-indigo-600">Actv</th>
                                    <th className="px-3 py-2 text-center text-emerald-600">Done</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {simulationData.routes.map((route) => {
                                    const stats = busStats[route.route_id] || { active: 0, completed: 0 };
                                    return (
                                        <tr key={route.route_id} className="hover:bg-slate-50/80 transition-colors text-xs font-medium text-slate-600">
                                            <td className="px-3 py-2 font-bold text-slate-900">
                                                {route.route_name.split(':')[0]}
                                            </td>
                                            <td className="px-2 py-2 text-center font-semibold">{route.total_people}</td>
                                            <td className="px-2 py-2 text-center">
                                                <span className="bg-indigo-50 text-indigo-700 px-1 py-0.5 rounded text-[10px] font-bold">
                                                    {route.probability.toFixed(0)}%
                                                </span>
                                            </td>
                                            <td className="px-2 py-2 text-center font-bold text-slate-700">{route.buses_allocated}</td>
                                            <td className="px-2 py-2 text-center font-bold text-indigo-600 bg-indigo-50/30">{stats.active}</td>
                                            <td className="px-3 py-2 text-center font-bold text-emerald-600 bg-emerald-50/30">{stats.completed}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
             </div>
          ) : (
              <section className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3.5">
                  <div className="flex justify-between items-center">
                    <h2 className="text-[11px] font-bold uppercase text-slate-400 flex items-center gap-1.5 tracking-wider">
                        <Navigation size={15} /> Manual Path Planner
                    </h2>
                    {activeRoute && (
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-md">
                            Wait Count: {manualRoutePeopleCount}
                        </span>
                    )}
                  </div>
                  
                  <div className="space-y-2.5">
                      <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Origin Node</label>
                          <div className="relative">
                            <select 
                                value={sourceId} 
                                onChange={(e) => setSourceId(e.target.value)}
                                className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg p-2.5 pr-8 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
                            >
                                {nodeList.map(n => <option key={n.id} value={n.id}>{n.label} – {n.fullName}{peopleCounts[n.id] > 0 ? ` (${peopleCounts[n.id]} waiting)` : ''}</option>)}
                            </select>
                             <ChevronDown className="absolute right-2.5 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                          </div>
                      </div>

                      <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Node Connection</label>
                          <div className="relative">
                             <select 
                                value={targetId} 
                                onChange={(e) => setTargetId(e.target.value)}
                                className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg p-2.5 pr-8 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
                            >
                                {nodeList.map(n => <option key={n.id} value={n.id}>{n.label} – {n.fullName}</option>)}
                            </select>
                            <ChevronDown className="absolute right-2.5 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                          </div>
                      </div>
                  </div>
                  
                  {activeRoute && (
                     <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-start gap-2">
                        <Info size={14} className="text-slate-400 mt-0.5 shrink-0" />
                        <div>
                            <p className="text-[10px] font-bold text-slate-700">Calculated Shortest Trajectory</p>
                             <p className="text-[10px] text-indigo-600 font-mono mt-0.5">
                               {activeRoute.path.map((id, i) => (
                                 <span key={id}>{i > 0 && ' → '}{id}</span>
                               ))}
                             </p>
                             <p className="text-[9px] text-slate-400 mt-1">
                               {activeRoute.path.map((id, i) => {
                                 const node = NODES[id];
                                 return <span key={id}>{i > 0 && ' › '}{node?.fullName?.split(' ').slice(0,2).join(' ')}</span>;
                               })}
                             </p>
                        </div>
                     </div>
                  )}
              </section>
          )}

        </div>

        {/* Global Footer Controls */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-col gap-3 shrink-0">
           <div className="grid grid-cols-2 gap-3">
             <button
                onClick={handlePredict}
                disabled={isPredicting || isSimulating}
                className={`py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wide flex items-center justify-center gap-2 border shadow-sm transition-all
                   ${isPredicting || isSimulating
                      ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed' 
                      : 'bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50/50'
                   }
                `}
             >
                {isPredicting ? <span className="w-4 h-4 border-2 border-slate-300 border-t-indigo-600 rounded-full animate-spin"></span> : <ScanEye size={16} />}
                {isPredicting ? 'Processing' : 'Predict & Run'}
             </button>

             <button
              onClick={handleStartAnimation}
              disabled={!activeRoute || isAnimating || isSimulating || !!simulationData}
              className={`py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wide flex items-center justify-center gap-2 shadow-sm transition-all
                ${!!simulationData ? 'hidden' : 'bg-slate-900 hover:bg-slate-800 text-white disabled:opacity-50'}
              `}
            >
              <Play fill="currentColor" size={12} />
              <span>Manual Trip</span>
            </button>
             
             {simulationData && (
                  <button
                      onClick={handleStopSimulation}
                      className="col-span-2 bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100/70 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wide flex items-center justify-center gap-2 transition-colors"
                  >
                      <RotateCcw size={14} />
                      Reset & Halt Simulation
                  </button>
             )}
           </div>

           {/* Reset System Danger Button */}
           <button
              onClick={handleResetSystem}
              disabled={isResetting}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wide flex items-center justify-center gap-2 transition-colors shadow-md"
           >
              {isResetting ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <RotateCcw size={14} />
              )}
              <span>Reset System</span>
           </button>
        </div>
      </aside>

      {/* Right Column: Main GIS Mapping & DBA Record Modifiers Grid Layout */}
      <main className="flex-1 p-5 bg-slate-100 h-screen flex flex-col gap-4 relative overflow-hidden">
        
        {/* Dynamic Canvas Area Container */}
        <div className="flex-1 w-full h-full min-h-[500px] relative z-10 shadow-lg rounded-2xl overflow-hidden border border-slate-200 bg-white">
            <BusMap 
                activeRoute={activeRoute}
                isAnimating={isAnimating}
                onAnimationComplete={handleAnimationComplete}
                onStopReached={() => {}}
                customImages={customImages}
                onNodeClick={handleNodeClick}
                peopleCounts={peopleCounts}
                simulationMode={isSimulating || !!simulationData}
                simulationTime={simulationTime}
                totalCycles={totalCycles}
                routesAnalytics={simulationData?.routes || []}
                onSimulationUpdate={handleSimulationUpdate}
            />

            {/* FLOATING ACTION OVERLAY PANEL: Admin Database Entry Modifiers */}
            <div className="absolute top-4 right-4 w-80 max-h-[calc(100vh-60px)] overflow-y-auto space-y-3 pointer-events-none" style={{ zIndex: 1000 }}>
                
                {/* Panel Module: Database Management Section Header */}
                <div className="bg-slate-950/95 backdrop-blur text-white p-3 rounded-xl shadow-xl border border-slate-800 pointer-events-auto flex items-center gap-2.5">
                    <div className="p-1 bg-indigo-500 rounded-md"><ShieldCheck size={16} /></div>
                    <div>
                        <h3 className="text-xs font-black uppercase tracking-wider">DB Admin Terminal</h3>
                        <p className="text-[10px] text-slate-400 font-medium">Real-time state overrides</p>
                    </div>
                </div>

                {/* Sub-Panel: Trip Record Completion Interface */}
                <div className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl p-3.5 shadow-xl pointer-events-auto space-y-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Finalize active trip</label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Bus ID (e.g. B001)"
                            value={completeBusId}
                            onChange={(e) => setCompleteBusId(e.target.value)}
                            className="flex-1 min-w-0 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                        <button
                            onClick={handleCompleteTrip}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-bold text-xs transition-colors shrink-0"
                        >
                            Complete
                        </button>
                    </div>
                </div>

                {/* Sub-Panel: Operations Personnel Modification */}
                <div className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl p-3.5 shadow-xl pointer-events-auto space-y-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1"><UserX size={12} className="text-rose-500" /> Flag Staff Out-Of-Office</label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Staff ID (D001 / C001)"
                            value={leaveStaffId}
                            onChange={(e) => setLeaveStaffId(e.target.value)}
                            className="flex-1 min-w-0 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-rose-500 transition-colors"
                        />
                        <button
                            onClick={handleMarkLeave}
                            className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg font-bold text-xs transition-colors shrink-0"
                        >
                            Set Leave
                        </button>
                    </div>
                </div>

                {/* Sub-Panel: Live Operational Activity Tracking Feed */}
                {simulationData && simulationData.created_trips && simulationData.created_trips.length > 0 && (
                    <div className="bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl shadow-xl pointer-events-auto overflow-hidden">
                        <div className="bg-slate-800/50 px-3 py-2 border-b border-slate-800 flex justify-between items-center">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Active System Registry</span>
                            <span className="bg-indigo-950 text-indigo-400 border border-indigo-900 text-[9px] font-mono px-1.5 rounded font-bold">{simulationData.created_trips.length} Trips</span>
                        </div>
                        <div className="max-h-44 overflow-y-auto divide-y divide-slate-800">
                            {simulationData.created_trips.map((trip) => (
                                <div key={trip.trip_id} className="p-2.5 text-[11px] hover:bg-slate-800/30 transition-colors">
                                    <div className="flex justify-between font-mono text-slate-200 mb-0.5">
                                        <span className="font-bold text-indigo-400">{trip.trip_id}</span>
                                        <span className="text-slate-400">Bus: {trip.bus_id}</span>
                                    </div>
                                    <div className="text-[10px] text-slate-400 space-y-1">
                                        <div>
                                            <span className="font-semibold text-slate-300">Route:</span>{' '}
                                            {trip.route_name || trip.route_id}
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span>
                                                D: {trip.driver_id} | C: {trip.conductor_id}
                                            </span>
                                            <span className="text-[9px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-900/50 px-1 rounded">
                                                EN ROUTE
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
      </main>
    </div>
  );
};
