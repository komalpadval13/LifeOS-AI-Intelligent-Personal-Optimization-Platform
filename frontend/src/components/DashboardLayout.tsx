'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Brain, LayoutDashboard, Cpu, Compass, Target, Settings, LogOut, User, Menu, X, Sparkles
} from 'lucide-react';
import { api } from '@/utils/api';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    // Validate authentication status
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    api.getProfile()
      .then(setProfile)
      .catch(() => {
        localStorage.removeItem('token');
        router.push('/login');
      });
  }, [router]);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Predictions', path: '/predictions', icon: Sparkles },
    { name: 'Future Simulator', path: '/simulator', icon: Compass },
    { name: 'Life Copilot', path: '/copilot', icon: Cpu },
    { name: 'Goal Intelligence', path: '/goals', icon: Target },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-slate-400 font-mono">
        <div className="flex flex-col items-center gap-3">
          <Brain className="w-10 h-10 text-accentCyan animate-bounce" />
          <span>Decoding LifeOS Kernels...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex relative">
      {/* Background glowing decorations */}
      <div className="absolute top-[5%] left-[5%] w-[400px] h-[400px] bg-glow-violet rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[5%] right-[5%] w-[400px] h-[400px] bg-glow-cyan rounded-full blur-[100px] pointer-events-none" />

      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 glass-panel border-r border-glassBorder p-6 shrink-0 z-30">
        <div className="flex items-center gap-2 mb-10">
          <Brain className="w-8 h-8 text-accentCyan animate-pulse" />
          <span className="text-lg font-bold bg-gradient-to-r from-accentCyan to-accentViolet bg-clip-text text-transparent">
            LifeOS AI
          </span>
        </div>

        <nav className="flex-1 flex flex-col gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path;
            return (
              <Link 
                key={item.path} href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all border ${
                  active 
                    ? 'bg-accentCyan/10 border-accentCyan text-white shadow-accent-glow-cyan' 
                    : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Card in Sidebar */}
        <div className="border-t border-glassBorder pt-6 mt-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accentViolet/20 border border-accentViolet/30 flex items-center justify-center text-accentViolet font-bold uppercase">
              {profile.full_name.slice(0, 2)}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold truncate">{profile.full_name}</span>
              <span className="text-xs text-slate-400 truncate">{profile.email}</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-accentRose hover:bg-accentRose/10 border border-transparent hover:border-accentRose/20 transition-all"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 glass-panel border-b border-glassBorder px-6 flex items-center justify-between z-40">
        <div className="flex items-center gap-2">
          <Brain className="w-6 h-6 text-accentCyan" />
          <span className="text-md font-bold tracking-wider bg-gradient-to-r from-accentCyan to-accentViolet bg-clip-text text-transparent">
            LifeOS AI
          </span>
        </div>
        <button onClick={() => setSidebarOpen(true)} className="p-2 text-slate-300 hover:text-white">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-background/80 backdrop-blur-sm">
          <div className="w-64 glass-panel border-r border-glassBorder p-6 flex flex-col justify-between h-full animate-slide-in">
            <div className="flex flex-col gap-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Brain className="w-7 h-7 text-accentCyan" />
                  <span className="font-bold">LifeOS AI</span>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="p-1 text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex flex-col gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      onClick={() => {
                        setSidebarOpen(false);
                        router.push(item.path);
                      }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all border w-full text-left ${
                        active 
                          ? 'bg-accentCyan/10 border-accentCyan text-white shadow-accent-glow-cyan' 
                          : 'border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="border-t border-glassBorder pt-4 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-accentViolet/20 flex items-center justify-center text-accentViolet font-bold uppercase">
                  {profile.full_name.slice(0, 2)}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-bold truncate">{profile.full_name}</span>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-2 rounded-xl text-xs font-bold text-accentRose hover:bg-accentRose/10 transition-all border border-transparent"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace Frame */}
      <main className="flex-1 min-w-0 pt-16 lg:pt-0 p-6 lg:p-10 overflow-y-auto z-10">
        {children}
      </main>
    </div>
  );
}
