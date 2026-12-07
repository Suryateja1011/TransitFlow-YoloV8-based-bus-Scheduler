import React, { useEffect, useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { DataTable, Column } from '../components/DataTable';
import { AddDriverModal } from '../components/AddDriverModal';

interface Driver {
  driver_id: string;
  name: string;
  phone: string;
  total_trips_today: number;
  availability: boolean | number;
  on_leave: boolean | number;
  last_trip_end: string | null;
  is_resting?: boolean;
  rest_remaining_minutes?: number;
}

export const Drivers: React.FC = () => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchDrivers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('http://16.178.146.1/drivers');
      if (!res.ok) throw new Error('Failed to fetch drivers data');
      const data = await res.json();
      setDrivers(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred while loading drivers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const handleSaveDriver = async (driverData: { driver_id: string; name: string; phone: string }) => {
    const res = await fetch('http://16.178.146.1/drivers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(driverData),
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || 'Failed to register driver.');
    }
    
    // Refresh list
    await fetchDrivers();
  };

  const columns: Column<Driver>[] = [
    { header: 'Driver ID', accessor: 'driver_id', className: 'font-mono font-bold text-slate-800' },
    { header: 'Name', accessor: 'name', className: 'text-slate-900 font-bold' },
    { header: 'Phone', accessor: 'phone' },
    { header: 'Trips Today', accessor: 'total_trips_today', className: 'text-center font-mono font-bold' },
    {
      header: 'Availability',
      accessor: (row) => {
        if (row.is_resting) {
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
              <span>🟡</span>
              <span>Resting ({row.rest_remaining_minutes}m left)</span>
            </span>
          );
        }
        return (
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
            ${row.availability 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
              : 'bg-rose-50 text-rose-700 border border-rose-200'
            }
          `}>
            <span>{row.availability ? '🟢' : '🔴'}</span>
            <span>{row.availability ? 'Available' : 'Busy'}</span>
          </span>
        );
      },
      className: 'text-center'
    },
    {
      header: 'On Leave',
      accessor: (row) => (
        <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider
          ${row.on_leave 
            ? 'bg-rose-100 text-rose-700' 
            : 'bg-slate-100 text-slate-600'
          }
        `}>
          {row.on_leave ? 'YES' : 'NO'}
        </span>
      ),
      className: 'text-center'
    },
    {
      header: 'Last Trip End',
      accessor: (row) => row.last_trip_end || '—',
      className: 'font-mono font-semibold text-slate-500'
    },
  ];

  return (
    <div className="p-6 space-y-6 flex flex-col h-screen overflow-hidden text-left bg-slate-50/50">
      {/* Header Panel */}
      <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 p-2.5 rounded-xl text-indigo-600">
            <Users size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Driver Fleet Directory</h2>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">Manage operational operators and schedules</p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 py-3 font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-lg shadow-emerald-600/10 flex items-center gap-2"
        >
          <Plus size={16} />
          <span>Add Driver</span>
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-2xl text-xs font-semibold shrink-0">
          {error}
        </div>
      )}

      {/* Table Data */}
      <DataTable columns={columns} data={drivers} loading={loading} emptyMessage="No registered drivers found in database." />

      {/* Add Modal */}
      <AddDriverModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveDriver} />
    </div>
  );
};

