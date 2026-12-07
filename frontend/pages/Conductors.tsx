import React, { useEffect, useState } from 'react';
import { Plus, UserCheck } from 'lucide-react';
import { DataTable, Column } from '../components/DataTable';
import { AddConductorModal } from '../components/AddConductorModal';

interface Conductor {
  conductor_id: string;
  name: string;
  phone: string | null;
  cond_availability: boolean | number;
  assigned_bus: string | null;
  on_leave: boolean | number;
}

export const Conductors: React.FC = () => {
  const [conductors, setConductors] = useState<Conductor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchConductors = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('http://16.178.146.1/conductors');
      if (!res.ok) throw new Error('Failed to fetch conductors data');
      const data = await res.json();
      setConductors(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred while loading conductors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConductors();
  }, []);

  const handleSaveConductor = async (conductorData: { conductor_id: string; name: string; phone: string }) => {
    const res = await fetch('http://16.178.146.1/conductors', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(conductorData),
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || 'Failed to register conductor.');
    }
    
    // Refresh list
    await fetchConductors();
  };

  const columns: Column<Conductor>[] = [
    { header: 'Conductor ID', accessor: 'conductor_id', className: 'font-mono font-bold text-slate-800' },
    { header: 'Name', accessor: 'name', className: 'text-slate-900 font-bold' },
    { header: 'Phone', accessor: (row) => row.phone || '—' },
    {
      header: 'Availability',
      accessor: (row) => (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
          ${row.cond_availability 
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
            : 'bg-rose-50 text-rose-700 border border-rose-200'
          }
        `}>
          <span>{row.cond_availability ? '🟢' : '🔴'}</span>
          <span>{row.cond_availability ? 'Available' : 'Busy'}</span>
        </span>
      ),
      className: 'text-center'
    },
    { 
      header: 'Assigned Bus', 
      accessor: (row) => row.assigned_bus ? (
        <span className="font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded">
          {row.assigned_bus}
        </span>
      ) : 'Not Assigned',
      className: 'text-center font-medium'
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
  ];

  return (
    <div className="p-6 space-y-6 flex flex-col h-screen overflow-hidden text-left bg-slate-50/50">
      {/* Header Panel */}
      <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 p-2.5 rounded-xl text-indigo-600">
            <UserCheck size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Conductor Fleet Directory</h2>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">Manage operational ticketing staff and bus schedules</p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 py-3 font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-lg shadow-emerald-600/10 flex items-center gap-2"
        >
          <Plus size={16} />
          <span>Add Conductor</span>
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-2xl text-xs font-semibold shrink-0">
          {error}
        </div>
      )}

      {/* Table Data */}
      <DataTable columns={columns} data={conductors} loading={loading} emptyMessage="No registered conductors found in database." />

      {/* Add Modal */}
      <AddConductorModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveConductor} />
    </div>
  );
};

