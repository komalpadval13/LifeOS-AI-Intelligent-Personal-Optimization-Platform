'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { api } from '@/utils/api';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, ReferenceLine, Cell
} from 'recharts';
import { 
  Sparkles, Award, AlertTriangle, ShieldCheck, HelpCircle, ArrowRight
} from 'lucide-react';

export default function Predictions() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Predictions payload
  const [academic, setAcademic] = useState<any>(null);
  const [career, setCareer] = useState<any>(null);
  const [financial, setFinancial] = useState<any>(null);
  const [productivity, setProductivity] = useState<any>(null);

  useEffect(() => {
    const fetchPredictions = async () => {
      setLoading(true);
      setError(null);
      try {
        // Run all predict pipelines concurrently
        const [acadRes, careerRes, finRes, prodRes] = await Promise.all([
          api.predictAcademic(),
          api.predictCareer(),
          api.predictFinancial(),
          api.predictProductivity()
        ]);
        
        setAcademic(acadRes);
        setCareer(careerRes);
        setFinancial(finRes);
        setProductivity(prodRes);
      } catch (err: any) {
        setError("Please ensure you have loaded all telemetry logging files in the Dashboard first!");
      } finally {
        setLoading(false);
      }
    };

    fetchPredictions();
  }, []);

  // Format SHAP data for Recharts
  const formatShapData = (shapDict: any) => {
    if (!shapDict) return [];
    return Object.entries(shapDict).map(([key, val]) => ({
      name: key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      value: Number(val)
    })).sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  };

  // Format financial savings for Recharts
  const formatFinancialData = (savingsArray: any[]) => {
    if (!savingsArray) return [];
    return savingsArray.map((val, idx) => ({
      month: `Month ${idx + 1}`,
      Savings: val
    }));
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96 text-slate-400 font-mono">
          <span>Running predict models and calculating SHAP weights...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-96 gap-4 text-center">
          <AlertTriangle className="w-12 h-12 text-accentAmber animate-pulse" />
          <h2 className="text-xl font-bold">Logs Required</h2>
          <p className="text-sm text-slate-400 max-w-sm">{error}</p>
          <a href="/dashboard" className="glass-panel px-4 py-2 border-accentCyan text-accentCyan text-xs font-mono rounded-xl bg-accentCyan/5 hover:bg-accentCyan/15 transition-all">
            Return to Telemetry Hub
          </a>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-10 pb-24">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">AI Predictions Engine</h1>
          <p className="text-sm text-slate-400">Explainable insights derived from your operational logs</p>
        </div>

        {/* 1. Academic Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="glass-panel rounded-3xl p-6 lg:p-8 border-glassBorder flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accentCyan" />
                Academic Forecasts
              </h2>
              <span className="text-xs font-mono text-slate-400">Confidence: {academic.confidence_score}%</span>
            </div>

            <div className="grid grid-cols-3 gap-4 border-b border-glassBorder/10 pb-6">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-mono uppercase">Semester GPA</span>
                <span className="text-3xl font-extrabold text-accentCyan">{academic.semester_gpa_prediction}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-mono uppercase">Backlog Risk</span>
                <span className="text-3xl font-extrabold text-accentRose">{(academic.backlog_risk * 100).toFixed(0)}%</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-mono uppercase">High Perform Prob</span>
                <span className="text-3xl font-extrabold text-accentEmerald">{(academic.exam_performance_prob * 100).toFixed(0)}%</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Improvement Suggestions</span>
              <ul className="flex flex-col gap-2">
                {academic.improvement_suggestions.map((sug: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <ShieldCheck className="w-4 h-4 text-accentEmerald shrink-0 mt-0.5" />
                    <span>{sug}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Academic SHAP Chart */}
          <div className="glass-panel rounded-3xl p-6 border-glassBorder flex flex-col gap-4">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Academic SHAP Variable Impacts</span>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={formatShapData(academic.shap_importance)}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <XAxis type="number" stroke="#64748b" fontSize={10} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={100} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0d1423', borderColor: 'rgba(255,255,255,0.08)', borderRadius: 12 }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <ReferenceLine x={0} stroke="#475569" />
                  <Bar dataKey="value" fill="#06b6d4" radius={[0, 4, 4, 0]}>
                    {formatShapData(academic.shap_importance).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.value >= 0 ? '#06b6d4' : '#f43f5e'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* 2. Career Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="glass-panel rounded-3xl p-6 lg:p-8 border-glassBorder flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accentViolet" />
                Career Readiness & Salary Matrix
              </h2>
              <span className="text-xs font-mono text-slate-400">Confidence: {career.confidence_score}%</span>
            </div>

            <div className="grid grid-cols-3 gap-4 border-b border-glassBorder/10 pb-6">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-mono uppercase">Placement Prob</span>
                <span className="text-3xl font-extrabold text-accentViolet">{(career.placement_probability * 100).toFixed(0)}%</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-mono uppercase">Readiness index</span>
                <span className="text-3xl font-extrabold text-accentCyan">{career.job_readiness_score}%</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-mono uppercase">Estimated Package</span>
                <span className="text-lg font-bold text-accentEmerald">₹{career.salary_range_min.toLocaleString()} - ₹{career.salary_range_max.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Identified skill Gaps</span>
              {career.missing_skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {career.missing_skills.map((skill: string) => (
                    <span key={skill} className="px-2.5 py-1 text-xs rounded-lg bg-accentRose/10 border border-accentRose/20 text-accentRose font-semibold">
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-accentEmerald font-mono">No skills gaps detected. Outstanding alignment!</span>
              )}
            </div>
          </div>

          {/* Career SHAP */}
          <div className="glass-panel rounded-3xl p-6 border-glassBorder flex flex-col gap-4">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Career SHAP Variable Impacts</span>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={formatShapData(career.shap_importance)}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <XAxis type="number" stroke="#64748b" fontSize={10} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={100} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0d1423', borderColor: 'rgba(255,255,255,0.08)', borderRadius: 12 }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <ReferenceLine x={0} stroke="#475569" />
                  <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]}>
                    {formatShapData(career.shap_importance).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.value >= 0 ? '#8b5cf6' : '#f43f5e'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* 3. Financial Forecast & Recharts Trajectory */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="glass-panel rounded-3xl p-6 lg:p-8 border-glassBorder flex flex-col justify-between gap-6 lg:col-span-1">
            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accentEmerald" />
                Financial Projections
              </h2>
              <span className="text-xs font-mono text-slate-400">12-Month Net Assets Forecast</span>
            </div>

            <div className="flex flex-col">
              <span className="text-xs text-slate-400 uppercase tracking-wider font-mono">Financial Health Score</span>
              <span className="text-4xl font-extrabold text-accentEmerald">{financial.financial_health_score}/100</span>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Spending Pattern Alerts</span>
              <ul className="flex flex-col gap-2">
                {financial.spending_pattern_alerts.map((alert: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <AlertTriangle className="w-4 h-4 text-accentAmber shrink-0 mt-0.5" />
                    <span>{alert}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 border-glassBorder lg:col-span-2 flex flex-col gap-4">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">12-Month Compound Assets Projection Chart (₹)</span>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={formatFinancialData(financial.future_savings_12m)}
                  margin={{ top: 10, right: 30, left: 20, bottom: 5 }}
                >
                  <XAxis dataKey="month" stroke="#64748b" fontSize={10} />
                  <YAxis stroke="#64748b" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0d1423', borderColor: 'rgba(255,255,255,0.08)', borderRadius: 12 }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <Line type="monotone" dataKey="Savings" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* 4. Productivity Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="glass-panel rounded-3xl p-6 lg:p-8 border-glassBorder flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accentRose" />
                Productivity & Burnout Analytics
              </h2>
              <span className="text-xs font-mono text-slate-400">Confidence: {productivity.confidence_score}%</span>
            </div>

            <div className="grid grid-cols-2 gap-4 border-b border-glassBorder/10 pb-6">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-mono uppercase">Burnout Risk Factor</span>
                <span className="text-3xl font-extrabold text-accentRose">{productivity.burnout_risk}%</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-mono uppercase">Productivity Trend Score</span>
                <span className="text-3xl font-extrabold text-accentCyan">{productivity.productivity_trend_score}/100</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Optimization suggestions</span>
              <ul className="flex flex-col gap-2">
                {productivity.daily_optimization_suggestions.map((sug: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <ShieldCheck className="w-4 h-4 text-accentCyan shrink-0 mt-0.5" />
                    <span>{sug}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 border-glassBorder flex flex-col gap-4">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Productivity SHAP Variable Impacts</span>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={formatShapData(productivity.shap_importance)}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <XAxis type="number" stroke="#64748b" fontSize={10} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={100} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0d1423', borderColor: 'rgba(255,255,255,0.08)', borderRadius: 12 }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <ReferenceLine x={0} stroke="#475569" />
                  <Bar dataKey="value" fill="#f43f5e" radius={[0, 4, 4, 0]}>
                    {formatShapData(productivity.shap_importance).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.value >= 0 ? '#f43f5e' : '#06b6d4'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
