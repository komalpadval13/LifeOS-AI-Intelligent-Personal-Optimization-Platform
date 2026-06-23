'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Brain, Mail, Lock, User, ArrowRight, ShieldAlert } from 'lucide-react';
import { api } from '@/utils/api';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Register User
      await api.register({
        email,
        password,
        full_name: fullName
      });

      // 2. Auto-login immediately
      const loginRes = await api.login({ email, password });
      localStorage.setItem('token', loginRes.access_token);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground flex items-center justify-center px-4 overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-[10%] left-[10%] w-[500px] h-[500px] bg-glow-violet rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[10%] w-[500px] h-[500px] bg-glow-cyan rounded-full blur-[120px] pointer-events-none" />

      <div className="glass-panel max-w-md w-full rounded-3xl p-8 border-glassBorder shadow-glass z-10 flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-accentCyan/10 flex items-center justify-center text-accentCyan mb-2">
            <Brain className="w-7 h-7" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight">Register Engine</h2>
          <p className="text-sm text-slate-400">Initialize your personal life operating system</p>
        </div>

        {error && (
          <div className="glass-panel p-4 rounded-xl bg-accentRose/5 border-accentRose/20 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-accentRose shrink-0 mt-0.5" />
            <span className="text-xs text-slate-300">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type="text" required placeholder="Alex Mercer" value={fullName} onChange={(e: any) => setFullName(e.target.value)}
                className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type="email" required placeholder="you@lifeos.ai" value={email} onChange={(e: any) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Create Secure Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type="password" required placeholder="••••••••••••" value={password} onChange={(e: any) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none transition-colors"
              />
            </div>
          </div>

          <button 
            type="submit" disabled={loading}
            className="glass-panel py-3 rounded-xl border-accentCyan bg-accentCyan/10 hover:bg-accentCyan/20 text-center font-bold transition-all shadow-accent-glow-cyan flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
          >
            {loading ? 'Initializing Engine...' : 'Compile & Launch'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 font-mono mt-2">
          Already registered?{" "}
          <Link href="/login" className="text-accentCyan hover:underline">
            Login here
          </Link>
        </div>
      </div>
    </div>
  );
}
