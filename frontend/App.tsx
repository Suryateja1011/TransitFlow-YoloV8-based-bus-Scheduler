import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { Drivers } from './pages/Drivers';
import { Conductors } from './pages/Conductors';
import { Buses } from './pages/Buses';
import { TripHistory } from './pages/TripHistory';

import { Route, BackendResponse, RouteStats } from './types';
import { AlertTriangle } from 'lucide-react';
import './index.css';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'drivers' | 'conductors' | 'buses' | 'trip_history'>('dashboard');

  // Manual Mode State
  const [sourceId, setSourceId] = useState<string>('B1');
  const [targetId, setTargetId] = useState<string>('B7');
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Backend & Simulation State
  const [customImages, setCustomImages] = useState<Record<string, string>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File>>({});
  const [peopleCounts, setPeopleCounts] = useState<Record<string, number>>({});
  const [totalBuses, setTotalBuses] = useState<number>(5);
  const [totalCycles, setTotalCycles] = useState<number>(60); 
  const [isPredicting, setIsPredicting] = useState<boolean>(false);
  const [completeBusId, setCompleteBusId] = useState<string>('');
  const [leaveStaffId, setLeaveStaffId] = useState<string>('');
  
  // New Analytics Data
  const [simulationData, setSimulationData] = useState<BackendResponse | null>(null);
  const [simulationTime, setSimulationTime] = useState<number>(0);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [busStats, setBusStats] = useState<Record<string, RouteStats>>({});
  
  // Common UI State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedNodeRef = useRef<string | null>(null);

  // ------------------------------------------------------------------
  // GLOBAL SIMULATION TIMER
  // ------------------------------------------------------------------
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isSimulating) {
        interval = setInterval(() => {
            setSimulationTime(prev => {
                if (prev >= totalCycles) {
                    setIsSimulating(false);
                    return prev;
                }
                return prev + 1;
            });
        }, 1000); 
    }
    return () => clearInterval(interval);
  }, [isSimulating, totalCycles]);

  // Toast effect
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // ------------------------------------------------------------------
  // HANDLERS
  // ------------------------------------------------------------------
  const handleStartAnimation = () => {
    if (isAnimating) return;
    setIsAnimating(true);
  };

  const handleAnimationComplete = () => {
    setIsAnimating(false);
  };

  const handleNodeClick = (nodeId: string) => {
    if (isAnimating || isSimulating) return;
    selectedNodeRef.current = nodeId;
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && selectedNodeRef.current) {
      setUploadedFiles(prev => ({ ...prev, [selectedNodeRef.current!]: file }));
      const reader = new FileReader();
      reader.onload = (e) => {
        setCustomImages(prev => ({ ...prev, [selectedNodeRef.current!]: e.target?.result as string }));
        setToastMessage(`Image staged for ${selectedNodeRef.current}`);
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePredict = async () => {
      setIsPredicting(true);
      const formData = new FormData();
      formData.append('total_buses', totalBuses.toString());
      formData.append('total_cycles', totalCycles.toString());
      Object.entries(uploadedFiles).forEach(([nodeId, file]) => {
        if (file instanceof File) {
          formData.append(nodeId, file);
        }
      });

      try {
          const response = await fetch("http://16.178.146.1/count_people", {
              method: 'POST',
              body: formData,
          });

          if (!response.ok) {
              const errData = await response.json();
              throw new Error(errData.error || 'Prediction failed');
          }

          const data: BackendResponse = await response.json();
          
          setPeopleCounts(data.slot_counts);
          setSimulationData(data);
          setBusStats({}); 
          
          setToastMessage("Analysis complete! Starting System Simulation...");
          
          setSimulationTime(0);
          setIsSimulating(true);
          setIsAnimating(false); 

      } catch (error: any) {
          console.error("Backend Error:", error);
          setToastMessage(error.message || "Failed to connect to prediction server.");
      } finally {
          setIsPredicting(false);
      }
  };

  const handleSimulationUpdate = (stats: Record<string, RouteStats>) => {
      setBusStats(stats);
  };

  const handleStopSimulation = () => {
      setIsSimulating(false);
      setSimulationTime(0);
      setSimulationData(null); 
      setCustomImages({});
      setUploadedFiles({});
      setPeopleCounts({});
      setBusStats({});
      setToastMessage("Simulation stopped. System reset to manual mode.");
  };

  const handleCompleteTrip = async () => {
    if (!completeBusId.trim()) {
        setToastMessage("Please enter Bus ID");
        return;
    }
    try {
        const response = await fetch("http://16.178.146.1/complete_trip", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bus_id: completeBusId }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Failed");

        setToastMessage(`Trip ${data.trip_id} completed successfully`);
        setSimulationData((prev: any) => {
            if (!prev) return prev;
            return {
                ...prev,
                created_trips: prev.created_trips.filter((trip: any) => trip.trip_id !== data.trip_id)
            };
        });
        setCompleteBusId('');
    } catch (error: any) {
        setToastMessage(error.message || "Trip completion failed");
    }
  };

  const handleMarkLeave = async () => {
    if (!leaveStaffId.trim()) {
        setToastMessage("Please enter Driver/Conductor ID");
        return;
    }
    try {
        const response = await fetch("http://16.178.146.1/mark_leave", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ staff_id: leaveStaffId }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Failed");

        setToastMessage(data.message);
        setLeaveStaffId('');
    } catch (error: any) {
        setToastMessage(error.message || "Leave update failed");
    }
  };

  const handleResetSystem = async () => {
    setIsResetting(true);
    try {
        const response = await fetch("http://16.178.146.1/reset_system", {
            method: "POST",
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Reset failed");

        // Clear simulation and data lists
        setSimulationData(null);
        setSimulationTime(0);
        setIsSimulating(false);
        setBusStats({});
        setPeopleCounts({});
        setCustomImages({});
        setUploadedFiles({});
        setCompleteBusId('');
        setLeaveStaffId('');

        setToastMessage("System reset successfully!");
    } catch (error: any) {
        console.error("Reset Error:", error);
        setToastMessage(error.message || "Failed to reset system database.");
    } finally {
        setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-800 font-sans antialiased overflow-hidden">
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />

      {/* Toast Alert Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
            <div className="bg-slate-950 text-white px-6 py-4 rounded-full shadow-2xl flex items-center gap-3 border border-slate-800">
                <AlertTriangle size={20} className="text-amber-400" />
                <span className="font-semibold text-sm tracking-wide">{toastMessage}</span>
            </div>
        </div>
      )}

      {/* Left Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Pages Render */}
      <div className="flex-1 h-screen overflow-hidden">
        {activeTab === 'dashboard' && (
          <Dashboard
            sourceId={sourceId}
            setSourceId={setSourceId}
            targetId={targetId}
            setTargetId={setTargetId}
            isAnimating={isAnimating}
            customImages={customImages}
            peopleCounts={peopleCounts}
            totalBuses={totalBuses}
            setTotalBuses={setTotalBuses}
            totalCycles={totalCycles}
            setTotalCycles={setTotalCycles}
            isPredicting={isPredicting}
            completeBusId={completeBusId}
            setCompleteBusId={setCompleteBusId}
            leaveStaffId={leaveStaffId}
            setLeaveStaffId={setLeaveStaffId}
            simulationData={simulationData}
            simulationTime={simulationTime}
            isSimulating={isSimulating}
            busStats={busStats}
            handleStartAnimation={handleStartAnimation}
            handleAnimationComplete={handleAnimationComplete}
            handleNodeClick={handleNodeClick}
            handlePredict={handlePredict}
            handleSimulationUpdate={handleSimulationUpdate}
            handleStopSimulation={handleStopSimulation}
            handleCompleteTrip={handleCompleteTrip}
            handleMarkLeave={handleMarkLeave}
            handleResetSystem={handleResetSystem}
            isResetting={isResetting}
          />
        )}
        {activeTab === 'drivers' && <Drivers />}
        {activeTab === 'conductors' && <Conductors />}
        {activeTab === 'buses' && <Buses />}
        {activeTab === 'trip_history' && <TripHistory />}
      </div>
    </div>
  );
}

