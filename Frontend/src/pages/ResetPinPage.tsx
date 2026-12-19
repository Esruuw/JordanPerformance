import React, { useState } from 'react';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { epmsApi } from '../services/api';

interface ResetPinPageProps {
  user: { id: string; username: string; fullName?: string | null } | null;
  onBack: () => void;
}

export const ResetPinPage: React.FC<ResetPinPageProps> = ({ user, onBack }) => {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;
    if (pin.length < 6) {
      setError('PIN must be at least 6 characters.');
      return;
    }
    if (pin !== confirmPin) {
      setError('PIN entries do not match.');
      return;
    }

    setError(null);
    setSaving(true);
    try {
      await epmsApi.resetUserPin(user.id, pin);
      setSaved(true);
      setPin('');
      setConfirmPin('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset PIN.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="card-surface p-6 space-y-4">
        <p className="text-sm text-[#576f5c]">Select a user from System Users to reset their PIN.</p>
        <button onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f8a3b]">
          <ArrowLeft className="w-4 h-4" /> Back to System Users
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-5 pb-8">
      <button onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f8a3b] hover:text-[#185128]">
        <ArrowLeft className="w-4 h-4" /> Back to System Users
      </button>
      <div className="card-surface overflow-hidden">
        <div className="card-header-forest px-5 py-4 flex items-center gap-2">
          <KeyRound className="w-5 h-5" />
          <h2 className="font-semibold">Reset PIN</h2>
        </div>
        <form onSubmit={(event) => void handleSubmit(event)} className="p-5 space-y-4">
          <div className="p-3 rounded-lg bg-[#f6faf5] text-sm text-[#3a513f]">
            Resetting PIN for <strong>{user.fullName || user.username}</strong> ({user.username})
          </div>
          {error && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>}
          {saved && <div className="p-3 rounded-lg bg-[#e6f6ea] border border-[#cdebd3] text-[#1c7c34] text-sm">PIN reset successfully.</div>}
          <div>
            <label className="block text-sm font-semibold text-[#3a513f] mb-1">New PIN (minimum 6 characters)</label>
            <input required minLength={6} type="password" value={pin} onChange={(event) => setPin(event.target.value)} className="w-full px-3 py-2 border border-[#d5e0d2] rounded-lg" autoComplete="new-password" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#3a513f] mb-1">Confirm new PIN</label>
            <input required minLength={6} type="password" value={confirmPin} onChange={(event) => setConfirmPin(event.target.value)} className="w-full px-3 py-2 border border-[#d5e0d2] rounded-lg" autoComplete="new-password" />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-semibold text-white bg-[#1f8a3b] hover:bg-[#197230] disabled:opacity-60 rounded-lg">
              {saving ? 'Saving…' : 'Reset PIN'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
