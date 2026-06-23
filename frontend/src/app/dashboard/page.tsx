'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { api } from '@/utils/api';
import { 
  Award, BookOpen, Briefcase, DollarSign, Activity, HelpCircle, Save, Plus, Trash2, Cpu, Zap
} from 'lucide-react';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  
  // Dashboard Metrics
  const [academicRec, setAcademicRec] = useState<any>(null);
  const [careerProf, setCareerProf] = useState<any>(null);
  const [financialRec, setFinancialRec] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);

  // Scores
  const [scores, setScores] = useState({
    academic: 0,
    career: 0,
    financial: 0,
    productivity: 0,
    overall: 0
  });

  // Logging Modals Open/Close
  const [showLogModal, setShowLogModal] = useState<string | null>(null);

  // Form states
  const [academicForm, setAcademicForm] = useState({
    attendance: 85,
    cgpa: 8.0,
    study_hours: 4,
    assignment_rate: 90,
    subjects: [{ subject: 'DSA', marks: 80, credits: 4 }]
  });

  const [careerForm, setCareerForm] = useState({
    skills: 'Python, Git',
    certifications: 'AWS Certified Cloud Practitioner',
    projects: [{ title: 'E-Commerce Website', description: 'React application', complexity: 'Intermediate' }],
    internships: [{ company: 'TCS', role: 'SDE Intern', duration_months: 3 }],
    commits: 20
  });

  const [financialForm, setFinancialForm] = useState({
    income: 50000,
    expenses: 25000,
    savings: 15000,
    investments: 10000,
    rent: 10000,
    food: 6000,
    entertainment: 4000
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const prof = await api.getProfile();
      setProfile(prof);

      // Try fetching academic
      let acad = null;
      try { acad = await api.getAcademicRecord(); setAcademicRec(acad); } catch (e) {}

      // Try fetching career
      let career = null;
      try { career = await api.getCareerProfile(); setCareerProf(career); } catch (e) {}

      // Try fetching financial
      let fin = null;
      try { fin = await api.getFinancialRecord(); setFinancialRec(fin); } catch (e) {}

      // Fetch tasks
      let taskList: any[] = [];
      try { taskList = await api.getTasks(); setTasks(taskList); } catch (e) {}

      // Trigger predictions if records exist
      let acadScore = 0;
      let careerScore = 0;
      let finScore = 0;
      let prodScore = 0;

      if (acad) {
        try {
          const res = await api.predictAcademic();
          acadScore = res.semester_gpa_prediction * 10;
        } catch (e) {}
      }
      if (career) {
        try {
          const res = await api.predictCareer();
          careerScore = res.job_readiness_score;
        } catch (e) {}
      }
      if (fin) {
        try {
          const res = await api.predictFinancial();
          finScore = res.financial_health_score;
        } catch (e) {}
      }
      if (taskList.length > 0) {
        try {
          const res = await api.predictProductivity();
          prodScore = res.productivity_trend_score;
        } catch (e) {}
      } else {
        prodScore = 50.0; // standard default
      }

      const activeScores = [];
      if (acadScore > 0) activeScores.push(acadScore);
      if (careerScore > 0) activeScores.push(careerScore);
      if (finScore > 0) activeScores.push(finScore);
      if (prodScore > 0) activeScores.push(prodScore);

      const overall = activeScores.length > 0 
        ? activeScores.reduce((a, b) => a + b, 0) / activeScores.length 
        : 0;

      setScores({
        academic: acadScore,
        career: careerScore,
        financial: finScore,
        productivity: prodScore,
        overall: overall
      });

    } catch (err) {
      console.error("Dashboard Loading error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveAcademic = async () => {
    try {
      await api.saveAcademicRecord({
        attendance: academicForm.attendance,
        cgpa: academicForm.cgpa,
        study_hours_per_day: academicForm.study_hours,
        assignment_completion_rate: academicForm.assignment_rate,
        subjects: academicForm.subjects
      });
      setShowLogModal(null);
      fetchData();
    } catch (e: any) {
      alert("Error saving: " + e.message);
    }
  };

  const handleSaveCareer = async () => {
    try {
      const skillsArray = careerForm.skills.split(',').map((s: string) => s.trim()).filter(Boolean);
      const certsArray = careerForm.certifications.split(',').map((c: string) => c.trim()).filter(Boolean);
      await api.saveCareerProfile({
        skills: skillsArray,
        certifications: certsArray,
        projects: careerForm.projects,
        internships: careerForm.internships,
        coding_commits_per_month: careerForm.commits
      });
      setShowLogModal(null);
      fetchData();
    } catch (e: any) {
      alert("Error saving career: " + e.message);
    }
  };

  const handleSaveFinancial = async () => {
    try {
      await api.saveFinancialRecord({
        monthly_income: financialForm.income,
        monthly_expenses: financialForm.expenses,
        savings: financialForm.savings,
        investments: financialForm.investments,
        spending_categories: {
          Rent: financialForm.rent,
          Food: financialForm.food,
          Entertainment: financialForm.entertainment
        }
      });
      setShowLogModal(null);
      fetchData();
    } catch (e: any) {
      alert("Error saving financials: " + e.message);
    }
  };

  const handleSeedDB = async () => {
    if (confirm("This will log default mock telemetry to train models. Proceed?")) {
      try {
        await api.retrainML();
        alert("ML Models calibrated successfully on standard seed datasets!");
        fetchData();
      } catch (e: any) {
        alert("Calibration requires seeding. You can run 'python seed_data.py' on the backend terminal directly to build dataset records!");
      }
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96 text-slate-400 font-mono">
          <span>Loading Engine Telemetry...</span>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 pb-20">
        
        {/* Top Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Telemetry Hub</h1>
            <p className="text-sm text-slate-400">Deploy logging parameters to configure predictions</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleSeedDB}
              className="glass-panel px-4 py-2 text-xs font-mono border-accentViolet text-accentViolet bg-accentViolet/5 hover:bg-accentViolet/10 rounded-lg flex items-center gap-1.5 transition-all shadow-accent-glow-violet"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Calibrate ML models</span>
            </button>
          </div>
        </div>

        {/* Overall Life Index Widget */}
        <div className="glass-panel rounded-3xl p-6 lg:p-8 border-glassBorder shadow-glass flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
          <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] bg-glow-violet rounded-full blur-[80px] pointer-events-none" />
          
          <div className="flex flex-col gap-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-panel border-glassBorder text-xs text-accentCyan w-fit">
              <Award className="w-3.5 h-3.5" />
              <span>Composite Life Score Index</span>
            </div>
            <h2 className="text-4xl font-extrabold">
              Your overall Future LQI is{" "}
              <span className="bg-gradient-to-r from-accentCyan to-accentViolet bg-clip-text text-transparent">
                {scores.overall > 0 ? `${scores.overall.toFixed(1)}%` : 'Pending Logs'}
              </span>
            </h2>
            <p className="text-sm text-slate-400 max-w-md">
              {scores.overall > 0 
                ? "This index weights your academic probability, financial buffers, and placement ratios. Keep updating logs weekly."
                : "No telemetry metrics are logged yet. Please use the log actions below to input academic, career, and asset files."}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center shrink-0">
            <div className="w-32 h-32 rounded-full border-4 border-slate-800 flex items-center justify-center relative">
              <div className="absolute inset-2 rounded-full border border-dashed border-slate-700" />
              <span className="text-3xl font-extrabold text-white">
                {scores.overall > 0 ? scores.overall.toFixed(0) : '00'}
              </span>
              {/* Spinning progress trace */}
              <div 
                className="absolute inset-0 rounded-full border-4 border-accentCyan border-t-transparent animate-spin" 
                style={{ animationDuration: '3s', opacity: scores.overall > 0 ? 1 : 0 }} 
              />
            </div>
          </div>
        </div>

        {/* Dynamic Log Actions & Score Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Academic Card */}
          <div className="glass-panel rounded-2xl p-6 border-glassBorder flex flex-col justify-between gap-4">
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-xl bg-accentCyan/10 flex items-center justify-center text-accentCyan">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-xs font-mono text-slate-400">Score: {scores.academic > 0 ? `${scores.academic.toFixed(0)}%` : 'N/A'}</span>
            </div>
            <div>
              <h3 className="text-lg font-bold">Academic Performance</h3>
              <p className="text-xs text-slate-400 mt-1">GPA, attendance, exam logs</p>
            </div>
            {academicRec ? (
              <div className="text-xs font-mono text-slate-300">
                CGPA: {academicRec.cgpa} | Att: {academicRec.attendance}%
              </div>
            ) : (
              <span className="text-xs text-accentRose font-mono">No data logged</span>
            )}
            <button 
              onClick={() => setShowLogModal('academic')}
              className="glass-panel py-2 rounded-xl text-xs font-bold text-center border-glassBorder hover:bg-white/5 transition-all"
            >
              {academicRec ? 'Modify Log' : 'Initialize Log'}
            </button>
          </div>

          {/* Career Card */}
          <div className="glass-panel rounded-2xl p-6 border-glassBorder flex flex-col justify-between gap-4">
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-xl bg-accentViolet/10 flex items-center justify-center text-accentViolet">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="text-xs font-mono text-slate-400">Score: {scores.career > 0 ? `${scores.career.toFixed(0)}%` : 'N/A'}</span>
            </div>
            <div>
              <h3 className="text-lg font-bold">Career Readiness</h3>
              <p className="text-xs text-slate-400 mt-1">Skills, certs, GitHub commits</p>
            </div>
            {careerProf ? (
              <div className="text-xs font-mono text-slate-300 truncate">
                Skills: {careerProf.skills_json.slice(0, 3).join(', ')}...
              </div>
            ) : (
              <span className="text-xs text-accentRose font-mono">No data logged</span>
            )}
            <button 
              onClick={() => setShowLogModal('career')}
              className="glass-panel py-2 rounded-xl text-xs font-bold text-center border-glassBorder hover:bg-white/5 transition-all"
            >
              {careerProf ? 'Modify Log' : 'Initialize Log'}
            </button>
          </div>

          {/* Financial Card */}
          <div className="glass-panel rounded-2xl p-6 border-glassBorder flex flex-col justify-between gap-4">
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-xl bg-accentEmerald/10 flex items-center justify-center text-accentEmerald">
                <DollarSign className="w-5 h-5" />
              </div>
              <span className="text-xs font-mono text-slate-400">Score: {scores.financial > 0 ? `${scores.financial.toFixed(0)}%` : 'N/A'}</span>
            </div>
            <div>
              <h3 className="text-lg font-bold">Financial Health</h3>
              <p className="text-xs text-slate-400 mt-1">Income, expenses, investments</p>
            </div>
            {financialRec ? (
              <div className="text-xs font-mono text-slate-300">
                Income: ₹{financialRec.monthly_income.toLocaleString()}
              </div>
            ) : (
              <span className="text-xs text-accentRose font-mono">No data logged</span>
            )}
            <button 
              onClick={() => setShowLogModal('financial')}
              className="glass-panel py-2 rounded-xl text-xs font-bold text-center border-glassBorder hover:bg-white/5 transition-all"
            >
              {financialRec ? 'Modify Log' : 'Initialize Log'}
            </button>
          </div>

          {/* Productivity Card */}
          <div className="glass-panel rounded-2xl p-6 border-glassBorder flex flex-col justify-between gap-4">
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-xl bg-accentRose/10 flex items-center justify-center text-accentRose">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-xs font-mono text-slate-400">Score: {scores.productivity > 0 ? `${scores.productivity.toFixed(0)}%` : 'N/A'}</span>
            </div>
            <div>
              <h3 className="text-lg font-bold">Productivity & Habits</h3>
              <p className="text-xs text-slate-400 mt-1">Task completions, sleep hours</p>
            </div>
            <div className="text-xs font-mono text-slate-300">
              Tasks Logged: {tasks.length}
            </div>
            <a 
              href="/goals" 
              className="glass-panel py-2 rounded-xl text-xs font-bold text-center border-glassBorder hover:bg-white/5 transition-all block"
            >
              Log Tasks
            </a>
          </div>

        </div>

        {/* Onboarding Dialog Modal Layer */}
        {showLogModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md px-4">
            <div className="glass-panel max-w-xl w-full rounded-3xl p-8 border-glassBorder shadow-glass max-h-[85vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b border-glassBorder pb-4 mb-6">
                <h3 className="text-2xl font-extrabold uppercase tracking-wide">
                  Log {showLogModal} Parameters
                </h3>
                <button 
                  onClick={() => setShowLogModal(null)}
                  className="text-xs font-mono text-slate-400 hover:text-white"
                >
                  [Esc / Close]
                </button>
              </div>

              {/* Academic Form */}
              {showLogModal === 'academic' && (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Attendance %</label>
                      <input 
                        type="number" max="100" min="0" value={academicForm.attendance} 
                        onChange={(e: any) => setAcademicForm({...academicForm, attendance: Number(e.target.value)})}
                        className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Current CGPA (0.0 - 10.0)</label>
                      <input 
                        type="number" max="10" min="0" step="0.1" value={academicForm.cgpa} 
                        onChange={(e: any) => setAcademicForm({...academicForm, cgpa: Number(e.target.value)})}
                        className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Self study (hours/day)</label>
                      <input 
                        type="number" max="24" min="0" value={academicForm.study_hours} 
                        onChange={(e: any) => setAcademicForm({...academicForm, study_hours: Number(e.target.value)})}
                        className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Assignment completion %</label>
                      <input 
                        type="number" max="100" min="0" value={academicForm.assignment_rate} 
                        onChange={(e: any) => setAcademicForm({...academicForm, assignment_rate: Number(e.target.value)})}
                        className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <button 
                    onClick={handleSaveAcademic}
                    className="glass-panel py-3 rounded-xl border-accentCyan bg-accentCyan/10 hover:bg-accentCyan/20 font-bold transition-all shadow-accent-glow-cyan flex items-center justify-center gap-2 mt-4"
                  >
                    <Save className="w-4 h-4" />
                    Save Academic File
                  </button>
                </div>
              )}

              {/* Career Form */}
              {showLogModal === 'career' && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Skills (comma separated)</label>
                    <input 
                      type="text" placeholder="Python, Git, Docker, TypeScript" value={careerForm.skills} 
                      onChange={(e: any) => setCareerForm({...careerForm, skills: e.target.value})}
                      className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Certifications (comma separated)</label>
                    <input 
                      type="text" placeholder="AWS Solution Architect, CompTIA Security+" value={careerForm.certifications} 
                      onChange={(e: any) => setCareerForm({...careerForm, certifications: e.target.value})}
                      className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">GitHub Commits/Month</label>
                    <input 
                      type="number" value={careerForm.commits} 
                      onChange={(e: any) => setCareerForm({...careerForm, commits: Number(e.target.value)})}
                      className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                    />
                  </div>

                  <button 
                    onClick={handleSaveCareer}
                    className="glass-panel py-3 rounded-xl border-accentCyan bg-accentCyan/10 hover:bg-accentCyan/20 font-bold transition-all shadow-accent-glow-cyan flex items-center justify-center gap-2 mt-4"
                  >
                    <Save className="w-4 h-4" />
                    Save Career File
                  </button>
                </div>
              )}

              {/* Financial Form */}
              {showLogModal === 'financial' && (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Monthly Income (₹)</label>
                      <input 
                        type="number" value={financialForm.income} 
                        onChange={(e: any) => setFinancialForm({...financialForm, income: Number(e.target.value)})}
                        className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Monthly Expenses (₹)</label>
                      <input 
                        type="number" value={financialForm.expenses} 
                        onChange={(e: any) => setFinancialForm({...financialForm, expenses: Number(e.target.value)})}
                        className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Liquid Savings Balance (₹)</label>
                      <input 
                        type="number" value={financialForm.savings} 
                        onChange={(e: any) => setFinancialForm({...financialForm, savings: Number(e.target.value)})}
                        className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-slate-400 uppercase tracking-wider font-mono">Investments Balance (₹)</label>
                      <input 
                        type="number" value={financialForm.investments} 
                        onChange={(e: any) => setFinancialForm({...financialForm, investments: Number(e.target.value)})}
                        className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="border-t border-glassBorder pt-4 mt-2">
                    <span className="text-xs text-slate-400 font-mono block mb-3">Audit Categories Spend Breakdown (₹)</span>
                    <div className="grid grid-cols-3 gap-2">
                      <input 
                        type="number" placeholder="Rent" value={financialForm.rent} 
                        onChange={(e: any) => setFinancialForm({...financialForm, rent: Number(e.target.value)})}
                        className="bg-slate-900 border border-glassBorder rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input 
                        type="number" placeholder="Food" value={financialForm.food} 
                        onChange={(e: any) => setFinancialForm({...financialForm, food: Number(e.target.value)})}
                        className="bg-slate-900 border border-glassBorder rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <input 
                        type="number" placeholder="Entertainment" value={financialForm.entertainment} 
                        onChange={(e: any) => setFinancialForm({...financialForm, entertainment: Number(e.target.value)})}
                        className="bg-slate-900 border border-glassBorder rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <button 
                    onClick={handleSaveFinancial}
                    className="glass-panel py-3 rounded-xl border-accentCyan bg-accentCyan/10 hover:bg-accentCyan/20 font-bold transition-all shadow-accent-glow-cyan flex items-center justify-center gap-2 mt-4"
                  >
                    <Save className="w-4 h-4" />
                    Save Financial File
                  </button>
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
