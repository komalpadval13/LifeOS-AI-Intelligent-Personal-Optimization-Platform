'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { api } from '@/utils/api';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  Compass, Play, Award, HelpCircle, ArrowRight, ShieldCheck, AlertCircle
} from 'lucide-react';

export default function Simulator() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form parameters
  const [query, setQuery] = useState('What if I study 2 extra hours daily and save ₹300 more each day?');
  const [extraStudy, setExtraStudy] = useState(2.0);
  const [extraSavings, setExtraSavings] = useState(300.0);
  const [addedCerts, setAddedCerts] = useState('AWS Solutions Architect');
  const [addedSkills, setAddedSkills] = useState('Docker, FastAPI');

  // Simulation Results
  const [result, setResult] = useState<any>(null);

  const handleSimulate = async () => {
    setLoading(true);
    setError(null);
    try {
      const certsArray = addedCerts.split(',').map((c: string) => c.trim()).filter(Boolean);
      const skillsArray = addedSkills.split(',').map((s: string) => s.trim()).filter(Boolean);

      const res = await api.simulateScenario({
        scenario_query: query,
        extra_study_hours: extraStudy,
        extra_savings_daily: extraSavings,
        add_certifications: certsArray,
        add_skills: skillsArray
      });

      setResult(res);
    } catch (err: any) {
      setError(err.message || 'Please log your baseline Academic, Career, and Financial files first before running simulations.');
    } finally {
      setLoading(false);
    }
  };

  // Format data for Recharts grouped bar chart
  const formatChartData = () => {
    if (!result) return [];
    const base = result.base_outcomes;
    const sim = result.simulated_outcomes;

    return [
      { name: 'Academic (GPA)', Base: base.academic_score, Simulated: sim.academic_score },
      { name: 'Career Readiness', Base: base.career_score, Simulated: sim.career_score },
      { name: 'Financial Health', Base: base.financial_score, Simulated: sim.financial_score },
      { name: 'Overall Index', Base: base.overall_score, Simulated: sim.overall_score }
    ];
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-10 pb-24">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Future Simulator</h1>
          <p className="text-sm text-slate-400">Map hypothetical choices onto future timeline outcomes</p>
        </div>

        {/* Input Parameters panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="glass-panel rounded-3xl p-6 lg:p-8 border-glassBorder flex flex-col gap-6 lg:col-span-1 shadow-glass">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Configure Scenario Coefficients</span>

            <div className="flex flex-col gap-4">
              
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-300 font-mono">Scenario Description</label>
                <input 
                  type="text" value={query} onChange={(e: any) => setQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                />
              </div>

              {/* Sliders */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs text-slate-300 font-mono">
                  <span>Study Hours Delta</span>
                  <span className="text-accentCyan">+{extraStudy} hrs/day</span>
                </div>
                <input 
                  type="range" min="0" max="6" step="0.5" value={extraStudy} onChange={(e: any) => setExtraStudy(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-accentCyan"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs text-slate-300 font-mono">
                  <span>Savings Delta (Daily)</span>
                  <span className="text-accentEmerald">+₹{extraSavings}</span>
                </div>
                <input 
                  type="range" min="0" max="1500" step="50" value={extraSavings} onChange={(e: any) => setExtraSavings(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-accentEmerald"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-300 font-mono">Add Certifications (comma separated)</label>
                <input 
                  type="text" value={addedCerts} onChange={(e: any) => setAddedCerts(e.target.value)}
                  className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-300 font-mono">Add Skill tags (comma separated)</label>
                <input 
                  type="text" value={addedSkills} onChange={(e: any) => setAddedSkills(e.target.value)}
                  className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                />
              </div>

              <button 
                onClick={handleSimulate} disabled={loading}
                className="glass-panel py-3 rounded-xl border-accentCyan bg-accentCyan/10 hover:bg-accentCyan/20 text-center font-bold transition-all shadow-accent-glow-cyan flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-current" />
                {loading ? 'Simulating Future Paths...' : 'Simulate Future'}
              </button>
            </div>
          </div>

          {/* Results Output panel */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            {error && (
              <div className="glass-panel p-6 rounded-3xl border-glassBorder bg-accentRose/5 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-accentRose shrink-0 mt-0.5" />
                <span className="text-sm text-slate-300 leading-relaxed">{error}</span>
              </div>
            )}

            {result ? (
              <div className="flex flex-col gap-8">
                
                {/* Improvement Banner */}
                <div className="glass-panel p-6 rounded-3xl border-accentEmerald/20 bg-accentEmerald/5 flex justify-between items-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-glow-emerald rounded-full blur-xl opacity-30 pointer-events-none" />
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-slate-400 font-mono uppercase">Simulation Resolution</span>
                    <h3 className="text-xl font-bold">Composite LQI Delta</h3>
                  </div>
                  <span className="text-3xl font-extrabold text-accentEmerald">+{result.percentage_improvement}%</span>
                </div>

                {/* Recharts Grouped Bar Chart */}
                <div className="glass-panel rounded-3xl p-6 border-glassBorder flex flex-col gap-4">
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Grouped Base vs Simulated Metrics Chart</span>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={formatChartData()}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      >
                        <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={10} domain={[0, 100]} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0d1423', borderColor: 'rgba(255,255,255,0.08)', borderRadius: 12 }}
                          itemStyle={{ color: '#f8fafc' }}
                        />
                        <Legend wrapperStyle={{ fontSize: 10 }} />
                        <Bar dataKey="Base" fill="#475569" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Simulated" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Text Impact statements */}
                <div className="glass-panel rounded-3xl p-6 border-glassBorder flex flex-col gap-4">
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Impact Statements & Telemetry Analysis</span>
                  <ul className="flex flex-col gap-3">
                    {result.explainable_impacts.map((imp: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                        <ShieldCheck className="w-4.5 h-4.5 text-accentEmerald shrink-0 mt-0.5" />
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            ) : (
              <div className="glass-panel rounded-3xl p-12 border-glassBorder border-dashed flex flex-col items-center justify-center text-center gap-4 text-slate-400 h-full">
                <Compass className="w-12 h-12 text-slate-600 animate-spin" style={{ animationDuration: '6s' }} />
                <h3 className="text-md font-bold">Simulator Standby</h3>
                <p className="text-xs text-slate-500 max-w-xs">Submit scenario choices on the left to compute hypothetical future states.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
