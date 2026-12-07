import React, { useState } from 'react';
import { X, Check } from 'lucide-react';

interface AddBusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (busData: { bus_id: string; bus_number: string; capacity: number }) => Promise<void>;
}

export const AddBusModal: React.FC<AddBusModalProps> = ({ isOpen, onClose, onSave }) => {
  const [busId, setBusId] = useState('');
  const [busNumber, setBusNumber] = useState('');
  const [capacity, setCapacity] = useState<number>(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!busId.trim() || !busNumber.trim() || !capacity) {
      setError('All fields are required.');
      return;
    }

    if (capacity <= 0) {
      setError('Capacity must be a positive integer.');
      return;
    }

    setLoading(true);
    try {
      await onSave({ bus_id: busId.trim(), bus_number: busNumber.trim(), capacity });
      // Reset form
      setBusId('');
      setBusNumber('');
      setCapacity(30);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add bus.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-slate-950 p-4 text-white flex justify-between items-center">
          <h3 className="text-sm font-black uppercase tracking-wider">Register New Bus</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-left">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-600 px-3 py-2 rounded-lg text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Bus ID</label>
            <input
              type="text"
              placeholder="e.g. B031"
              value={busId}
              onChange={(e) => setBusId(e.target.value)}
              disabled={loading}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Bus Plate Number</label>
            <input
              type="text"
              placeholder="e.g. KA03MB1234"
              value={busNumber}
              onChange={(e) => setBusNumber(e.target.value)}
              disabled={loading}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Capacity</label>
            <input
              type="number"
              placeholder="e.g. 30"
              value={capacity}
              onChange={(e) => setCapacity(parseInt(e.target.value) || 0)}
              disabled={loading}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Footer Controls */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 font-bold text-xs uppercase transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-4 py-2 font-bold text-xs uppercase transition-colors flex items-center gap-1.5"
            >
              {loading ? (
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <Check size={14} />
              )}
              <span>Save Bus</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
