import React, { useEffect, useState } from 'react';
import { History, RefreshCw } from 'lucide-react';
import { DataTable, Column } from '../components/DataTable';

interface TripHistoryRecord {
  trip_id: string;
  bus_id: string;
  driver_id: string;
  conductor_id: string;
  route_id: string;
  trip_start_time: string | null;
  trip_end_time: string | null;
  trip_completed: boolean;
}

export const TripHistory: React.FC = () => {
  const [history, setHistory] = useState<TripHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('http://16.178.146.1/trip_history');
      if (!res.ok) throw new Error('Failed to fetch trip history');
      const data = await res.json();
      setHistory(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred while loading trip history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const columns: Column<TripHistoryRecord>[] = [
    {
      header: 'Trip ID',
      accessor: 'trip_id',
      className: 'font-mono font-bold text-indigo-700',
    },
    {
      header: 'Bus ID',
      accessor: 'bus_id',
      className: 'font-mono font-bold text-slate-800',
    },
    {
      header: 'Driver ID',
      accessor: 'driver_id',
      className: 'font-mono text-slate-600',
    },
    {
      header: 'Conductor ID',
      accessor: 'conductor_id',
      className: 'font-mono text-slate-600',
    },
    {
      header: 'Route',
      accessor: (row) => (
        <span className="font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded text-[10px]">
          {row.route_id}
        </span>
      ),
      className: 'text-center',
    },
    {
      header: 'Start Time',
      accessor: (row) => row.trip_start_time || '—',
      className: 'font-mono text-[11px] text-slate-500',
    },
    {
      header: 'End Time',
      accessor: (row) => row.trip_end_time || '—',
      className: 'font-mono text-[11px] text-slate-500',
    },
    {
      header: 'Status',
      accessor: (row) => (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
          ${row.trip_completed
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : 'bg-amber-50 text-amber-700 border border-amber-200'
          }
        `}>
          <span>{row.trip_completed ? '✅' : '🔄'}</span>
          <span>{row.trip_completed ? 'Completed' : 'Active'}</span>
        </span>
      ),
      className: 'text-center',
    },
  ];

  return (
    <div className="p-6 space-y-6 flex flex-col h-screen overflow-hidden text-left bg-slate-50/50">
      {/* Header Panel */}
      <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 p-2.5 rounded-xl text-indigo-600">
            <History size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Trip History</h2>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">
              Permanent log of all trips allocated — never cleared by system reset
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Record count badge */}
          {!loading && (
            <div className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5">
              <History size={13} />
              <span>{history.length} Records</span>
            </div>
          )}

          <button
            onClick={fetchHistory}
            disabled={loading}
            className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 py-3 font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-md flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      {!loading && history.length > 0 && (
        <div className="grid grid-cols-3 gap-4 shrink-0">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center gap-3">
            <div className="text-2xl font-black text-indigo-600">{history.length}</div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Trips</div>
              <div className="text-xs font-semibold text-slate-600">Ever allocated</div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center gap-3">
            <div className="text-2xl font-black text-emerald-600">
              {history.filter(t => t.trip_completed).length}
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completed</div>
              <div className="text-xs font-semibold text-slate-600">Successfully finished</div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center gap-3">
            <div className="text-2xl font-black text-amber-600">
              {history.filter(t => !t.trip_completed).length}
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active / Pending</div>
              <div className="text-xs font-semibold text-slate-600">Currently running</div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-2xl text-xs font-semibold shrink-0">
          {error}
        </div>
      )}

      {/* Table Data */}
      <DataTable
        columns={columns}
        data={history}
        loading={loading}
        emptyMessage="No trip history found. Trips will appear here once the system allocates them."
      />
    </div>
  );
};

