import React, { useEffect, useState } from 'react';
import { Plus, Bus as BusIcon } from 'lucide-react';
import { DataTable, Column } from '../components/DataTable';
import { AddBusModal } from '../components/AddBusModal';

interface Bus {
  bus_id: string;
  bus_number: string;
  capacity: number;
  service_status: string;
  assigned_route: string | null;
}

export const Buses: React.FC = () => {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchBuses = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('http://16.178.146.1/buses');
      if (!res.ok) throw new Error('Failed to fetch buses data');
      const data = await res.json();
      setBuses(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred while loading buses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuses();
  }, []);

  const handleSaveBus = async (busData: { bus_id: string; bus_number: string; capacity: number }) => {
    const res = await fetch('http://16.178.146.1/buses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(busData),
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || 'Failed to register bus.');
    }
    
    // Refresh list
    await fetchBuses();
  };

  const columns: Column<Bus>[] = [
    { header: 'Bus ID', accessor: 'bus_id', className: 'font-mono font-bold text-slate-800' },
    { header: 'Bus Number', accessor: 'bus_number', className: 'font-mono font-bold text-indigo-700' },
    { header: 'Capacity', accessor: 'capacity', className: 'text-center font-mono font-bold' },
    {
      header: 'Service Status',
      accessor: (row) => (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
          ${row.service_status === 'Active' 
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
            : row.service_status === 'On Trip'
            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
            : 'bg-rose-50 text-rose-700 border border-rose-200'
          }
        `}>
          <span>{row.service_status === 'Active' ? '🟢' : row.service_status === 'On Trip' ? '🔵' : '🔴'}</span>
          <span>{row.service_status}</span>
        </span>
      ),
      className: 'text-center'
    },
    {
      header: 'Current Route',
      accessor: (row) => row.assigned_route ? (
        <span className="font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded">
          {row.assigned_route}
        </span>
      ) : (
        <span className="text-slate-400 font-medium">None</span>
      ),
      className: 'text-center'
    },
  ];

  return (
    <div className="p-6 space-y-6 flex flex-col h-screen overflow-hidden text-left bg-slate-50/50">
      {/* Header Panel */}
      <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 p-2.5 rounded-xl text-indigo-600">
            <BusIcon size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Active Bus Fleet Registry</h2>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">Manage operational vehicles, status tracking, and active assignments</p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 py-3 font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-lg shadow-emerald-600/10 flex items-center gap-2"
        >
          <Plus size={16} />
          <span>Add Bus</span>
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-2xl text-xs font-semibold shrink-0">
          {error}
        </div>
      )}

      {/* Table Data */}
      <DataTable columns={columns} data={buses} loading={loading} emptyMessage="No registered buses found in database." />

      {/* Add Modal */}
      <AddBusModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveBus} />
    </div>
  );
};

