'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { api } from '@/utils/api';
import { 
  Target, Plus, Calendar, CheckSquare, Square, Save, ClipboardList, Clock, Sparkles
} from 'lucide-react';

export default function Goals() {
  const [loading, setLoading] = useState(true);
  
  // Goals & Tasks arrays
  const [goals, setGoals] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);

  // Modal displays
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);

  // New Goal Form
  const [goalForm, setGoalForm] = useState({
    title: 'Achieve AWS Certification',
    goal_type: 'placement',
    target_value: 'AWS Solutions Architect Badge',
    deadline: '',
    milestones: [
      { milestone: 'Watch Cloud Practitioner videos', completed: false },
      { milestone: 'Build 3 mock servers on EC2', completed: false },
      { milestone: 'Pass certification practice exams', completed: false }
    ]
  });

  // New Task Form
  const [taskForm, setTaskForm] = useState({
    title: 'Code React components for LifeOS',
    focus_hours: 2.5,
    screen_time_mins: 180,
    sleep_hours: 7.5,
    exercise: true,
    water_intake_ml: 2000
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const goalsList = await api.getGoals();
      setGoals(goalsList);

      const tasksList = await api.getTasks();
      setTasks(tasksList);

      // Fetch recommendations matching profile
      try {
        const recsList = await api.getRecommendations();
        setRecommendations(recsList);
      } catch (e) {}
    } catch (err) {
      console.error("Error fetching goal items", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleMilestoneToggle = async (goalId: string, milestoneIndex: number) => {
    const targetGoal = goals.find((g: any) => g.id === goalId);
    if (!targetGoal) return;

    // Deep copy milestones
    const updatedMilestones = targetGoal.milestones_json.map((m: any, idx: number) => {
      if (idx === milestoneIndex) {
        return { ...m, completed: !m.completed };
      }
      return m;
    });

    try {
      await api.updateGoalMilestones(goalId, updatedMilestones);
      fetchData();
    } catch (e: any) {
      alert("Failed updating milestone: " + e.message);
    }
  };

  const handleCreateGoal = async () => {
    try {
      if (!goalForm.deadline) {
        alert("Please set a target deadline.");
        return;
      }
      await api.createGoal({
        title: goalForm.title,
        goal_type: goalForm.goal_type,
        target_value: goalForm.target_value,
        milestones: goalForm.milestones,
        deadline: new Date(goalForm.deadline).toISOString()
      });
      setShowAddGoal(false);
      fetchData();
    } catch (e: any) {
      alert("Error creating goal: " + e.message);
    }
  };

  const handleAddTaskMilestone = () => {
    setGoalForm({
      ...goalForm,
      milestones: [...goalForm.milestones, { milestone: 'New milestone step', completed: false }]
    });
  };

  const handleCreateTask = async () => {
    try {
      await api.createTask({
        title: taskForm.title,
        focus_hours: taskForm.focus_hours,
        screen_time_mins: taskForm.screen_time_mins,
        habits: {
          sleep_hours: taskForm.sleep_hours,
          exercise: taskForm.exercise,
          water_intake_ml: taskForm.water_intake_ml
        }
      });
      setShowAddTask(false);
      fetchData();
    } catch (e: any) {
      alert("Error creating task log: " + e.message);
    }
  };

  const handleTaskToggle = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    try {
      await api.updateTask(taskId, newStatus);
      fetchData();
    } catch (e: any) {
      alert("Error updating task: " + e.message);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96 text-slate-400 font-mono">
          <span>Loading Goal Matrix & Task Logs...</span>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 pb-24">
        
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Goal Hub & Task Logger</h1>
            <p className="text-sm text-slate-400">Track dynamic plans and log daily habit files</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowAddTask(true)}
              className="glass-panel px-4 py-2 text-xs font-mono border-accentCyan text-accentCyan bg-accentCyan/5 hover:bg-accentCyan/15 rounded-lg flex items-center gap-1.5 transition-all shadow-accent-glow-cyan"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Log Task & Habit</span>
            </button>
            <button 
              onClick={() => setShowAddGoal(true)}
              className="glass-panel px-4 py-2 text-xs font-mono border-accentViolet text-accentViolet bg-accentViolet/5 hover:bg-accentViolet/15 rounded-lg flex items-center gap-1.5 transition-all shadow-accent-glow-violet"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Goal</span>
            </button>
          </div>
        </div>

        {/* Goals Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Active Goals Board */}
          <div className="flex flex-col gap-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Target className="w-5 h-5 text-accentViolet" />
              Active Goals
            </h2>

            {goals.length > 0 ? (
              <div className="flex flex-col gap-4">
                {goals.map((goal: any) => (
                  <div key={goal.id} className="glass-panel rounded-2xl p-6 border-glassBorder flex flex-col gap-4 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">{goal.goal_type}</span>
                        <h3 className="text-md font-bold">{goal.title}</h3>
                      </div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-accentCyan/10 border border-accentCyan/20 text-accentCyan">
                        {goal.progress.toFixed(0)}% Done
                      </span>
                    </div>

                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-accentCyan to-accentViolet rounded-full" style={{ width: `${goal.progress}%` }} />
                    </div>

                    <div className="flex flex-col gap-2 pt-2 border-t border-glassBorder/10">
                      {goal.milestones_json.map((milestone: any, idx: number) => (
                        <button
                          key={idx}
                          onClick={() => handleMilestoneToggle(goal.id, idx)}
                          className="flex items-center gap-2 text-xs text-slate-300 hover:text-white text-left transition-colors"
                        >
                          {milestone.completed ? (
                            <CheckSquare className="w-4 h-4 text-accentCyan shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                          <span className={milestone.completed ? 'line-through text-slate-500' : ''}>
                            {milestone.milestone}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono mt-2">
                      <Calendar className="w-3.5 h-3.5" />
                      Target: {new Date(goal.deadline).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-panel rounded-2xl p-10 border-glassBorder border-dashed text-center text-slate-500 text-xs">
                No active targets logged. Set up a Placement, startup, or Higher study goal.
              </div>
            )}
          </div>

          {/* Daily Task List Log */}
          <div className="flex flex-col gap-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-accentCyan" />
              Daily Routine Task History
            </h2>

            {tasks.length > 0 ? (
              <div className="glass-panel rounded-2xl p-6 border-glassBorder flex flex-col gap-4">
                {tasks.map((task: any) => (
                  <div key={task.id} className="flex items-center justify-between py-2 border-b border-glassBorder/10 last:border-0">
                    <div className="flex items-center gap-3">
                      <button onClick={() => handleTaskToggle(task.id, task.status)}>
                        {task.status === 'completed' ? (
                          <CheckSquare className="w-4.5 h-4.5 text-accentCyan" />
                        ) : (
                          <Square className="w-4.5 h-4.5 text-slate-500" />
                        )}
                      </button>
                      <div className="flex flex-col">
                        <span className={`text-xs ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                          {task.title}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          Focus: {task.focus_hours} hrs | Sleep: {task.habits_json.sleep_hours} hrs
                        </span>
                      </div>
                    </div>
                    {task.habits_json.exercise && (
                      <span className="px-2 py-0.5 rounded bg-accentEmerald/10 border border-accentEmerald/20 text-accentEmerald text-[9px] font-mono">
                        Active
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-panel rounded-2xl p-10 border-glassBorder border-dashed text-center text-slate-500 text-xs">
                No daily tasks logged. Log tasks to track burnout patterns.
              </div>
            )}

            {/* Hybrid recommendations suggestions */}
            {recommendations.length > 0 && (
              <div className="flex flex-col gap-3">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-accentAmber" /> Suggested certifications matching goals
                </span>
                <div className="flex flex-col gap-2">
                  {recommendations.slice(0, 2).map((rec: any, idx: number) => (
                    <div key={idx} className="glass-panel p-4 rounded-xl border-glassBorder flex flex-col gap-1.5 bg-accentAmber/5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-200">{rec.title}</span>
                        <span className="text-[10px] text-accentAmber font-mono">Match: {rec.match_score}%</span>
                      </div>
                      <p className="text-[10px] text-slate-400">{rec.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Create Goal Modal */}
        {showAddGoal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md px-4">
            <div className="glass-panel max-w-lg w-full rounded-3xl p-8 border-glassBorder shadow-glass">
              <div className="flex justify-between items-center border-b border-glassBorder pb-4 mb-6">
                <h3 className="text-xl font-bold uppercase tracking-wider">Initialize Life Goal</h3>
                <button onClick={() => setShowAddGoal(false)} className="text-xs text-slate-500 hover:text-white">[Close]</button>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 font-mono">Goal Title</label>
                  <input 
                    type="text" value={goalForm.title} onChange={(e: any) => setGoalForm({...goalForm, title: e.target.value})}
                    className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2 text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 font-mono">Goal Category</label>
                    <select 
                      value={goalForm.goal_type} onChange={(e: any) => setGoalForm({...goalForm, goal_type: e.target.value})}
                      className="bg-slate-900 border border-glassBorder rounded-xl px-4 py-2 text-xs focus:outline-none text-white"
                    >
                      <option value="placement">Placement Readiness</option>
                      <option value="higher_studies">Higher Studies</option>
                      <option value="startup">Startup Launch</option>
                      <option value="financial_independence">Financial Independence</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 font-mono">Target milestone Package/CGPA</label>
                    <input 
                      type="text" value={goalForm.target_value} onChange={(e: any) => setGoalForm({...goalForm, target_value: e.target.value})}
                      className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 font-mono">Target Date Deadline</label>
                  <input 
                    type="date" value={goalForm.deadline} onChange={(e: any) => setGoalForm({...goalForm, deadline: e.target.value})}
                    className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2 text-xs focus:outline-none text-white"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center text-xs text-slate-400 font-mono">
                    <span>Milestones Steps</span>
                    <button onClick={handleAddTaskMilestone} className="text-accentCyan hover:underline">+ Add step</button>
                  </div>
                  {goalForm.milestones.map((m: any, idx: number) => (
                    <input
                      key={idx} type="text" value={m.milestone}
                      onChange={(e: any) => {
                        const updated = goalForm.milestones.map((item: any, mIdx: number) => {
                          if (mIdx === idx) return { ...item, milestone: e.target.value };
                          return item;
                        });
                        setGoalForm({ ...goalForm, milestones: updated });
                      }}
                      className="bg-slate-900 border border-glassBorder rounded-xl px-3 py-1.5 text-xs text-white"
                    />
                  ))}
                </div>

                <button 
                  onClick={handleCreateGoal}
                  className="glass-panel py-3 rounded-xl border-accentCyan bg-accentCyan/10 hover:bg-accentCyan/20 font-bold transition-all shadow-accent-glow-cyan flex items-center justify-center gap-2 mt-4"
                >
                  <Save className="w-4 h-4" />
                  Save Goal & Milestones
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create Task Modal */}
        {showAddTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md px-4">
            <div className="glass-panel max-w-md w-full rounded-3xl p-8 border-glassBorder shadow-glass">
              <div className="flex justify-between items-center border-b border-glassBorder pb-4 mb-6">
                <h3 className="text-xl font-bold uppercase tracking-wider">Log Task & Habit</h3>
                <button onClick={() => setShowAddTask(false)} className="text-xs text-slate-500 hover:text-white">[Close]</button>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs text-slate-400 font-mono">Task description / Title</label>
                  <input 
                    type="text" value={taskForm.title} onChange={(e: any) => setTaskForm({...taskForm, title: e.target.value})}
                    className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 font-mono">Focus Hours</label>
                    <input 
                      type="number" step="0.5" value={taskForm.focus_hours} 
                      onChange={(e: any) => setTaskForm({...taskForm, focus_hours: Number(e.target.value)})}
                      className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 font-mono">Screen Time (Mins)</label>
                    <input 
                      type="number" value={taskForm.screen_time_mins} 
                      onChange={(e: any) => setTaskForm({...taskForm, screen_time_mins: Number(e.target.value)})}
                      className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-glassBorder/10 pt-4 mt-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-slate-400 font-mono">Sleep Hours</label>
                    <input 
                      type="number" step="0.5" value={taskForm.sleep_hours} 
                      onChange={(e: any) => setTaskForm({...taskForm, sleep_hours: Number(e.target.value)})}
                      className="w-full bg-slate-900 border border-glassBorder rounded-xl px-4 py-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-2 justify-center">
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input 
                        type="checkbox" checked={taskForm.exercise} 
                        onChange={(e: any) => setTaskForm({...taskForm, exercise: e.target.checked})}
                        className="rounded bg-slate-900 border border-glassBorder text-accentCyan focus:ring-0 w-4 h-4 cursor-pointer"
                      />
                      <span>Active Exercise Log</span>
                    </label>
                  </div>
                </div>

                <button 
                  onClick={handleCreateTask}
                  className="glass-panel py-3 rounded-xl border-accentCyan bg-accentCyan/10 hover:bg-accentCyan/20 font-bold transition-all shadow-accent-glow-cyan flex items-center justify-center gap-2 mt-4"
                >
                  <Save className="w-4 h-4" />
                  Save Task Log
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
