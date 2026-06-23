'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Cpu, Shield, TrendingUp, Compass, Award, Target, MessageSquare, 
  ChevronDown, HelpCircle, Mail, DollarSign, BookOpen, Briefcase, Zap, UserCheck
} from 'lucide-react';

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState('academic');
  const [studyHours, setStudyHours] = useState(2);
  const [savingsDaily, setSavingsDaily] = useState(200);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Simulated Demo Outcomes
  const baseCareerScore = 65;
  const baseFinancialSavings = 120000;
  const baseGPA = 7.4;

  const simGPA = Math.min(9.5, baseGPA + studyHours * 0.35);
  const simSavings = baseFinancialSavings + (savingsDaily * 365);
  const simCareerScore = Math.min(98, baseCareerScore + (studyHours * 4) + 10);

  const overallImprovement = Math.round(
    (((simGPA*10 + simCareerScore + (simSavings/10000)) - 
      (baseGPA*10 + baseCareerScore + (baseFinancialSavings/10000))) / 
      (baseGPA*10 + baseCareerScore + (baseFinancialSavings/10000))) * 100
  );

  const faqItems = [
    {
      q: "How does the AI predict my future outcomes?",
      a: "LifeOS AI trains custom machine learning models (XGBoost & LightGBM) on correlated academic, career, and habit datasets. When you log details, the system runs local inference and outputs target forecasts."
    },
    {
      q: "Are the predictions explainable, or is it a black box?",
      a: "Every prediction is fully explainable. We implement SHAP (SHapley Additive exPlanations) values to output the exact mathematical contribution of each input variable (e.g., how much your 7.5 hours of sleep lowered your burnout risk)."
    },
    {
      q: "What is the Future Simulator?",
      a: "It is our flagship counterfactual simulation engine. You can create hypothetical scenarios (e.g., 'What if I study 2 hours more?' or 'What if I complete a Cloud cert?') and see how it impacts your career, grades, and savings trajectories side-by-side."
    },
    {
      q: "Is my personal financial data secure?",
      a: "Yes. All database entries are encrypted, user authentication is managed via secure JWT tokens, and we implement strict input validation and SQL injection preventions."
    }
  ];

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-hidden">
      {/* Background glowing decorations */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-glow-violet rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-glow-cyan rounded-full blur-[100px] pointer-events-none" />

      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass-panel border-b border-glassBorder px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-8 h-8 text-accentCyan animate-pulse" />
          <span className="text-xl font-bold tracking-wider bg-gradient-to-r from-accentCyan to-accentViolet bg-clip-text text-transparent">
            LifeOS AI
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#features" className="hover:text-accentCyan transition-colors">Features</a>
          <a href="#predictions" className="hover:text-accentCyan transition-colors">Predictions</a>
          <a href="#simulator" className="hover:text-accentCyan transition-colors">Simulator</a>
          <a href="#pricing" className="hover:text-accentCyan transition-colors">Pricing</a>
          <a href="#faq" className="hover:text-accentCyan transition-colors">FAQ</a>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm hover:text-accentCyan transition-colors">
            Sign In
          </Link>
          <Link href="/register" className="glass-panel px-4 py-2 rounded-lg text-sm border-accentCyan bg-accentCyan/10 hover:bg-accentCyan/20 transition-all font-semibold shadow-accent-glow-cyan">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative pt-24 pb-20 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col gap-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel border-glassBorder text-xs text-accentCyan w-fit">
            <Zap className="w-3.5 h-3.5" />
            <span>Next-Gen Machine Learning Prediction Engine</span>
          </div>
          <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Take Control of Your Future with{" "}
            <span className="bg-gradient-to-r from-accentCyan via-accentViolet to-accentRose bg-clip-text text-transparent">
              Predictive Life Analytics
            </span>
          </h1>
          <p className="text-lg text-slate-300 max-w-lg leading-relaxed">
            Act as the CEO of your own life. Analyze grades, careers, finances, and habits with explainable ML algorithms, then simulate choices before making them.
          </p>
          <div className="flex items-center gap-4 mt-4">
            <Link href="/register" className="glass-panel px-6 py-3.5 rounded-xl border-accentCyan bg-accentCyan/10 hover:bg-accentCyan/20 text-white font-bold transition-all shadow-accent-glow-cyan">
              Deploy Your Engine
            </Link>
            <a href="#simulator" className="glass-panel px-6 py-3.5 rounded-xl border-glassBorder hover:bg-white/5 text-slate-300 font-semibold transition-all">
              Try Interactive Simulator
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative glass-panel rounded-3xl p-6 lg:p-8 shadow-glass"
        >
          {/* Decorative grid lines */}
          <div className="absolute inset-0 rounded-3xl opacity-10 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
          
          <div className="flex justify-between items-center border-b border-glassBorder pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-accentRose" />
              <div className="w-3 h-3 rounded-full bg-accentAmber" />
              <div className="w-3 h-3 rounded-full bg-accentEmerald" />
            </div>
            <div className="text-xs text-slate-400 font-mono">predictive_engine_v1.0.bin</div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="glass-panel p-4 rounded-2xl flex flex-col gap-1 border-glassBorder">
              <span className="text-xs text-slate-400 font-mono">Academic CGPA</span>
              <span className="text-2xl font-bold text-accentCyan">9.24 / 10.0</span>
              <span className="text-xs text-accentEmerald">Top 5% Performance</span>
            </div>
            <div className="glass-panel p-4 rounded-2xl flex flex-col gap-1 border-glassBorder">
              <span className="text-xs text-slate-400 font-mono">Job Readiness</span>
              <span className="text-2xl font-bold text-accentViolet">88.5 %</span>
              <span className="text-xs text-accentCyan">Highly Placed Category</span>
            </div>
            <div className="glass-panel p-4 rounded-2xl flex flex-col gap-1 border-glassBorder">
              <span className="text-xs text-slate-400 font-mono">12-Month Net Savings</span>
              <span className="text-2xl font-bold text-accentEmerald">₹2,84,500</span>
              <span className="text-xs text-accentViolet">8% Compound Yield</span>
            </div>
            <div className="glass-panel p-4 rounded-2xl flex flex-col gap-1 border-glassBorder">
              <span className="text-xs text-slate-400 font-mono">Burnout Risk Factor</span>
              <span className="text-2xl font-bold text-accentRose">18.4 %</span>
              <span className="text-xs text-accentEmerald">Healthy Routine Buffer</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-2xl mt-4 border-glassBorder flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs font-mono text-slate-300">
              <span>Overall Life Quality Index</span>
              <span>85.4/100</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-accentCyan to-accentViolet rounded-full" style={{ width: '85.4%' }} />
            </div>
          </div>
        </motion.div>
      </header>

      {/* Features Matrix Grid */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto relative">
        <div className="text-center flex flex-col gap-4 mb-16">
          <h2 className="text-4xl font-extrabold">Deep Engine Capabilities</h2>
          <p className="text-slate-400 max-w-lg mx-auto">
            Our platform contains specialized sub-processors that communicate model coefficients in real-time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Academic Card */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl border-glassBorder transition-all flex flex-col gap-4">
            <div className="w-12 h-12 rounded-xl bg-accentCyan/10 flex items-center justify-center text-accentCyan">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Academic Analytics</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Predict semester GPA, estimate assignment risk bounds, and calculate exact exam probability metrics.
            </p>
          </div>

          {/* Career Card */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl border-glassBorder transition-all flex flex-col gap-4">
            <div className="w-12 h-12 rounded-xl bg-accentViolet/10 flex items-center justify-center text-accentViolet">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Career Architect</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Calculate placement readiness, estimate initial starting salary, and identify missing technical competencies.
            </p>
          </div>

          {/* Financial Forecast */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl border-glassBorder transition-all flex flex-col gap-4">
            <div className="w-12 h-12 rounded-xl bg-accentEmerald/10 flex items-center justify-center text-accentEmerald">
              <DollarSign className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Financial Compounding</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Map compounding assets, establish budget suggestions, and monitor spend category deviations.
            </p>
          </div>

          {/* Productivity Tracker */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl border-glassBorder transition-all flex flex-col gap-4">
            <div className="w-12 h-12 rounded-xl bg-accentRose/10 flex items-center justify-center text-accentRose">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Productivity & Burnout</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Compute mental fatigue triggers, analyze daily sleep vectors, and build deep focus blocks.
            </p>
          </div>

          {/* Life Copilot */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl border-glassBorder transition-all flex flex-col gap-4">
            <div className="w-12 h-12 rounded-xl bg-accentCyan/10 flex items-center justify-center text-accentCyan">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Life Copilot RAG AI</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Query the system directly. The copilot pulls your specific dashboard numbers to output contextual advice.
            </p>
          </div>

          {/* Future Simulator */}
          <div className="glass-panel glass-panel-hover p-6 rounded-2xl border-glassBorder transition-all flex flex-col gap-4">
            <div className="w-12 h-12 rounded-xl bg-accentAmber/10 flex items-center justify-center text-accentAmber">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Future Simulator</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Set up hypothetical decisions and evaluate projected gains on visual charts before taking real action.
            </p>
          </div>
        </div>
      </section>

      {/* AI Predictions Feature Demo */}
      <section id="predictions" className="py-20 px-6 max-w-7xl mx-auto border-t border-glassBorder">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6">
            <h2 className="text-4xl font-extrabold tracking-tight">
              Real-Time Explainable AI Insights
            </h2>
            <p className="text-slate-300 leading-relaxed">
              We extract mathematical coefficients directly. Click the tabs to see representative metrics showing feature importance weights.
            </p>

            <div className="flex flex-wrap gap-2">
              {['academic', 'career', 'financial'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg font-semibold border text-sm transition-all ${
                    activeTab === tab 
                      ? 'bg-accentCyan/10 border-accentCyan text-white shadow-accent-glow-cyan' 
                      : 'border-glassBorder text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.toUpperCase()} ENGINE
                </button>
              ))}
            </div>

            <div className="glass-panel p-4 rounded-xl border-glassBorder flex flex-col gap-2">
              <span className="text-xs text-slate-400 uppercase tracking-wider font-mono">Prediction Explainability (SHAP Value weights)</span>
              {activeTab === 'academic' && (
                <div className="flex flex-col gap-3 mt-2">
                  <div className="flex justify-between text-xs text-slate-300 font-mono"><span>Study Hours</span><span>+42% Impact</span></div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden"><div className="h-full bg-accentCyan rounded-full" style={{ width: '42%' }} /></div>
                  <div className="flex justify-between text-xs text-slate-300 font-mono"><span>Attendance Record</span><span>+38% Impact</span></div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden"><div className="h-full bg-accentViolet rounded-full" style={{ width: '38%' }} /></div>
                  <div className="flex justify-between text-xs text-slate-300 font-mono"><span>Assignment rate</span><span>+20% Impact</span></div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden"><div className="h-full bg-accentEmerald rounded-full" style={{ width: '20%' }} /></div>
                </div>
              )}
              {activeTab === 'career' && (
                <div className="flex flex-col gap-3 mt-2">
                  <div className="flex justify-between text-xs text-slate-300 font-mono"><span>Completed Internship</span><span>+48% Impact</span></div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden"><div className="h-full bg-accentViolet rounded-full" style={{ width: '48%' }} /></div>
                  <div className="flex justify-between text-xs text-slate-300 font-mono"><span>GitHub Commits</span><span>+28% Impact</span></div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden"><div className="h-full bg-accentCyan rounded-full" style={{ width: '28%' }} /></div>
                  <div className="flex justify-between text-xs text-slate-300 font-mono"><span>Technical Projects</span><span>+24% Impact</span></div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden"><div className="h-full bg-accentEmerald rounded-full" style={{ width: '24%' }} /></div>
                </div>
              )}
              {activeTab === 'financial' && (
                <div className="flex flex-col gap-3 mt-2">
                  <div className="flex justify-between text-xs text-slate-300 font-mono"><span>Net Monthly Savings</span><span>+62% Impact</span></div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden"><div className="h-full bg-accentEmerald rounded-full" style={{ width: '62%' }} /></div>
                  <div className="flex justify-between text-xs text-slate-300 font-mono"><span>Invested Capital</span><span>+22% Impact</span></div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden"><div className="h-full bg-accentCyan rounded-full" style={{ width: '22%' }} /></div>
                  <div className="flex justify-between text-xs text-slate-300 font-mono"><span>Entertainment Spill</span><span>-16% Negative</span></div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden"><div className="h-full bg-accentRose rounded-full" style={{ width: '16%' }} /></div>
                </div>
              )}
            </div>
          </div>

          <div className="glass-panel p-6 lg:p-8 rounded-3xl border-glassBorder shadow-glass flex flex-col gap-4">
            <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Dynamic Simulator Output Panel</span>
            <div className="flex flex-col gap-2">
              <h3 className="text-xl font-bold">Simulate Choice Paths</h3>
              <p className="text-sm text-slate-400">Apply counterfactual changes on sliders below to project improvements:</p>
            </div>

            <div className="flex flex-col gap-4 mt-2">
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs text-slate-300 font-mono"><span>Extra Daily Study Hours</span><span>+{studyHours} hrs</span></div>
                <input 
                  type="range" min="0" max="6" value={studyHours} onChange={(e: any) => setStudyHours(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-accentCyan"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs text-slate-300 font-mono"><span>Extra Daily Savings</span><span>+₹{savingsDaily}</span></div>
                <input 
                  type="range" min="0" max="1000" step="50" value={savingsDaily} onChange={(e: any) => setSavingsDaily(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-accentEmerald"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-glassBorder">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-400">Projected GPA</span>
                <span className="text-lg font-bold text-accentCyan">{simGPA.toFixed(2)}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-400">Job Readiness</span>
                <span className="text-lg font-bold text-accentViolet">{simCareerScore.toFixed(0)}%</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-400">Savings Target</span>
                <span className="text-lg font-bold text-accentEmerald">₹{simSavings.toLocaleString()}</span>
              </div>
            </div>

            <div className="glass-panel p-3.5 rounded-xl bg-accentEmerald/5 border-accentEmerald/20 flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-accentEmerald" />
                <span className="text-xs font-semibold text-slate-300">Composite Future Improvement</span>
              </div>
              <span className="text-lg font-bold text-accentEmerald">+{overallImprovement}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 max-w-7xl mx-auto border-t border-glassBorder">
        <div className="text-center flex flex-col gap-4 mb-16">
          <h2 className="text-4xl font-extrabold">Validated by High Achievers</h2>
          <p className="text-slate-400 max-w-lg mx-auto">
            Read how students and engineers leverage simulator telemetry to guide choices.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel p-6 rounded-2xl border-glassBorder flex flex-col gap-4">
            <p className="text-sm text-slate-300 leading-relaxed italic">
              "The Future Simulator predicted my placement probability accurately. Raising my daily coding commits from 5 to 40 per month boosted my job readiness score by 22 points. Ended up getting hired by Amazon!"
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accentCyan flex items-center justify-center font-bold text-sm">SK</div>
              <div className="flex flex-col">
                <span className="text-sm font-bold">Siddharth Kumar</span>
                <span className="text-xs text-slate-400">SDE-1 at Amazon</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-glassBorder flex flex-col gap-4">
            <p className="text-sm text-slate-300 leading-relaxed italic">
              "I used to overspend on food and gaming. The Financial Forecast engine showed me that saving ₹300 less each day was delaying my startup runway goal by 18 months. The visual timeline change forced me to audit."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accentViolet flex items-center justify-center font-bold text-sm">AP</div>
              <div className="flex flex-col">
                <span className="text-sm font-bold">Ananya Patel</span>
                <span className="text-xs text-slate-400">Co-Founder, DevFlux</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-glassBorder flex flex-col gap-4">
            <p className="text-sm text-slate-300 leading-relaxed italic">
              "The productivity dashboard highlighted my sleep cycles (5.2 hours) as the major factor inflating my burnout index. Integrating 20 minutes of daily runs reduced my fatigue levels by 40%."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accentEmerald flex items-center justify-center font-bold text-sm">RD</div>
              <div className="flex flex-col">
                <span className="text-sm font-bold">Rohan Das</span>
                <span className="text-xs text-slate-400">Computer Science Sophomore</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Structure */}
      <section id="pricing" className="py-20 px-6 max-w-7xl mx-auto border-t border-glassBorder">
        <div className="text-center flex flex-col gap-4 mb-16">
          <h2 className="text-4xl font-extrabold">Simple Transparent Tiers</h2>
          <p className="text-slate-400 max-w-sm mx-auto">
            Choose the telemetry model resolution that fits your predictive constraints.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">
          {/* Basic Tier */}
          <div className="glass-panel p-8 rounded-3xl border-glassBorder flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-3">
              <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Telemetry Core</span>
              <h3 className="text-3xl font-bold">Basic</h3>
              <p className="text-sm text-slate-400">Perfect for logging habits and basic tracking metrics.</p>
              <div className="text-4xl font-bold mt-4">Free</div>
              <ul className="flex flex-col gap-2 text-sm text-slate-300 mt-4">
                <li className="flex items-center gap-2"><UserCheck className="w-4 h-4 text-accentCyan" /> Habits Log & Task Tracker</li>
                <li className="flex items-center gap-2"><UserCheck className="w-4 h-4 text-accentCyan" /> Core GPA Estimates</li>
                <li className="flex items-center gap-2"><UserCheck className="w-4 h-4 text-accentCyan" /> Financial Net Savings Track</li>
              </ul>
            </div>
            <Link href="/register" className="glass-panel py-3 rounded-xl border-glassBorder text-center font-semibold hover:bg-white/5 transition-all">
              Initialize Engine
            </Link>
          </div>

          {/* Premium Tier */}
          <div className="glass-panel p-8 rounded-3xl border-accentCyan/40 bg-accentCyan/5 flex flex-col justify-between gap-6 shadow-accent-glow-cyan">
            <div className="flex flex-col gap-3">
              <span className="text-xs text-accentCyan font-mono uppercase tracking-wider">Predictive Telemetry</span>
              <h3 className="text-3xl font-bold text-white">Pro</h3>
              <p className="text-sm text-slate-300">Unlock fully explainable XGBoost forecasting and simulations.</p>
              <div className="text-4xl font-bold mt-4 text-white">₹499 <span className="text-sm text-slate-400">/ month</span></div>
              <ul className="flex flex-col gap-2 text-sm text-slate-200 mt-4">
                <li className="flex items-center gap-2"><Zap className="w-4 h-4 text-accentCyan" /> Standard XGBoost & SHAP Explanations</li>
                <li className="flex items-center gap-2"><Zap className="w-4 h-4 text-accentCyan" /> Flagship Future Decision Simulator</li>
                <li className="flex items-center gap-2"><Zap className="w-4 h-4 text-accentCyan" /> Life Copilot Chat Assistant RAG Access</li>
                <li className="flex items-center gap-2"><Zap className="w-4 h-4 text-accentCyan" /> Hybrid Collaborative Recommendations</li>
              </ul>
            </div>
            <Link href="/register" className="glass-panel py-3 rounded-xl border-accentCyan bg-accentCyan/10 hover:bg-accentCyan/20 text-center font-bold transition-all shadow-accent-glow-cyan">
              Unlock Pro Engine
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="py-20 px-6 max-w-4xl mx-auto border-t border-glassBorder">
        <div className="text-center flex flex-col gap-4 mb-12">
          <h2 className="text-4xl font-extrabold">FAQ</h2>
          <p className="text-slate-400">Common structural operations and engine questions.</p>
        </div>

        <div className="flex flex-col gap-4">
          {faqItems.map((faq: any, idx: number) => (
            <div key={idx} className="glass-panel rounded-xl border-glassBorder overflow-hidden">
              <button
                onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                className="w-full px-6 py-5 flex items-center justify-between text-left font-semibold text-slate-200 hover:text-white"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${expandedFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {expandedFaq === idx && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 text-sm text-slate-400 leading-relaxed border-t border-glassBorder/5 pt-4">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-6 max-w-3xl mx-auto border-t border-glassBorder pb-32">
        <div className="glass-panel p-8 rounded-3xl border-glassBorder flex flex-col gap-6 relative shadow-glass">
          <div className="flex flex-col gap-2">
            <h2 className="text-3xl font-extrabold">Deploy Feedback Link</h2>
            <p className="text-sm text-slate-400">Submit requests for custom model architectures or parameter scopes.</p>
          </div>

          <form onSubmit={(e: any) => e.preventDefault()} className="flex flex-col gap-4 mt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Email Address</label>
                <input 
                  type="email" placeholder="you@domain.com"
                  className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Subject</label>
                <input 
                  type="text" placeholder="Telemetry Request"
                  className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Message</label>
              <textarea 
                rows={4} placeholder="Brief details about your custom parameter request..."
                className="w-full bg-slate-900 border border-glassBorder focus:border-accentCyan rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors resize-none"
              />
            </div>

            <button className="glass-panel py-3 rounded-xl border-glassBorder bg-white/5 hover:bg-white/10 text-center font-semibold transition-all mt-2">
              Send Message
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-glassBorder/40 py-8 px-6 text-center text-xs text-slate-500 font-mono">
        &copy; {new Date().getFullYear()} LifeOS AI. Built for full scale telemetry modeling.
      </footer>
    </div>
  );
}
