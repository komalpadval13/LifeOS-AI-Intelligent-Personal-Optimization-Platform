'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { api } from '@/utils/api';
import { 
  Settings as SettingsIcon, Save, RefreshCw, Trash2, Cpu, AlertTriangle, ShieldCheck
} from 'lucide-react';

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(false);
  const [trainStatus, setTrainStatus] = useState<string | null>(null);

  // Form states
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    role: '',
    age: 21,
    college: 'IIT Madras',
    graduation_year: 2026
  });

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await api.getProfile();
      setProfile({
        full_name: data.full_name,
        email: data.email,
        role: data.role,
        age: data.metadata?.age || 21,
        college: data.metadata?.college || 'IIT Madras',
        graduation_year: data.metadata?.graduation_year || 2026
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSaveProfile = async () => {
    try {
      await api.updateProfile({
        age: profile.age,
        college: profile.college,
        graduation_year: profile.graduation_year
      });
      alert("Profile parameters updated successfully!");
    } catch (e: any) {
      alert("Error: " + e.message);
    }
  };

  const handleRetrain = async () => {
    setTraining(true);
    setTrainStatus(null);
    try {
      const res = await api.retrainML();
      setTrainStatus(`✅ Calibration complete: ${res.message}`);
    } catch (e: any) {
      setTrainStatus(`⚠️ Error triggering retraining: ${e.message}`);
    } finally {
      setTraining(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96 text-slate-400 font-mono">
          <span>Retrieving system parameters...</span>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-10 pb-24">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">System Settings</h1>
          <p className="text-sm text-slate-400">Manage user configuration registries and train models</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Profile metadata config */}
          <div className="glass-panel rounded-3xl p-6 lg:p-8 border-glassBorder flex flex-col gap-6 lg:col-span-2 shadow-glass">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <SettingsIcon className="w-5 h-5 text-accentCyan" />
              Operational Parameters
            </h2>

            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Full Operator Name</label>
                  <input 
                    type="text" disabled value={profile.full_name}
                    className="w-full bg-slate-950/60 border border-glassBorder/60 rounded-xl px-4 py-2.5 text-xs text-slate-500 cursor-not-allowed focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Registered Email</label>
                  <input 
                    type="text" disabled value={profile.email}
                    className="w-full bg-slate-950/60 border border-glassBorder/60 rounded-xl px-4 py-2.5 text-xs text-slate-500 cursor-not-allowed focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-glassBorder/10 pt-4 mt-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Operator Age</label>
                  <input 
                    type="number" value={profile.age} onChange={(e: any) => setProfile({...profile, age: Number(e.target.value)})}
                    className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">College / University</label>
                  <input 
                    type="text" value={profile.college} onChange={(e: any) => setProfile({...profile, college: e.target.value})}
                    className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Graduation Year</label>
                  <input 
                    type="number" value={profile.graduation_year} onChange={(e: any) => setProfile({...profile, graduation_year: Number(e.target.value)})}
                    className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <button 
                onClick={handleSaveProfile}
                className="glass-panel py-3 rounded-xl border-accentCyan bg-accentCyan/10 hover:bg-accentCyan/20 font-bold transition-all shadow-accent-glow-cyan flex items-center justify-center gap-2 mt-4 w-fit px-6"
              >
                <Save className="w-4 h-4" />
                Update Profile metadata
              </button>
            </div>
          </div>

          {/* Machine Learning Model Versioning & Calibration */}
          <div className="glass-panel rounded-3xl p-6 border-glassBorder flex flex-col gap-6 lg:col-span-1">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Cpu className="w-5 h-5 text-accentViolet" />
              ML Model Registry
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Models are calibrated using XGBoost classifiers and regressors. In case parameters change, retrain models dynamically here.
            </p>

            {trainStatus && (
              <div className="glass-panel p-4 rounded-xl border-glassBorder bg-slate-900 text-xs font-mono text-slate-300">
                {trainStatus}
              </div>
            )}

            <button 
              onClick={handleRetrain} disabled={training}
              className="glass-panel py-3 rounded-xl border-accentViolet bg-accentViolet/10 hover:bg-accentViolet/20 font-bold transition-all shadow-accent-glow-violet flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${training ? 'animate-spin' : ''}`} />
              {training ? 'Re-calibrating Matrix...' : 'Retrain System Models'}
            </button>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}
