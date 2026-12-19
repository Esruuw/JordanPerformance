import React, { useState } from 'react';
import { AlertCircle, Leaf, Lock, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await login(username.trim(), password);
    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f3f6f2] p-4 relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-15"
        style={{ backgroundImage: "url('/images/hero-farm.jpg')" }}
      />
      <div className="relative z-10 w-full max-w-md card-surface overflow-hidden">
        <div className="bg-[#114621] p-6 text-center text-white">
          <div className="w-12 h-12 rounded-full bg-white text-[#1b7a32] flex items-center justify-center mx-auto shadow-md mb-3">
            <Leaf className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">Jordan River Herbs Plc</h1>
          <p className="text-xs text-[#c7ebd0] mt-1">
            Employee Performance Management System
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#3a513f] mb-1">Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#6d8271] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username (e.g. admin)"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#d5e0d2] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#28853a]/30"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3a513f] mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6d8271] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#d5e0d2] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#28853a]/30"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#1f8a3b] hover:bg-[#197230] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <p className="text-[11px] text-center text-[#617665]">
            Default seeded admin: <span className="font-mono font-semibold">admin</span> /{' '}
            <span className="font-mono font-semibold">Admin@123</span>
          </p>
        </form>
      </div>
    </div>
  );
};
