
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Task, Project, GroupMode, TaskStatus, TeamMember, AttendanceRecord, WeeklySchedule, Announcement } from './types';
import { PROJECTS as INITIAL_PROJECTS, INITIAL_TASKS, INITIAL_TEAM, INITIAL_SCHEDULES, INITIAL_ANNOUNCEMENTS } from './constants';
import Board from './components/Board';
import Timeline from './components/Timeline';
import ActionForm from './components/ActionForm';
import GeminiAssistant from './components/GeminiAssistant';
import AdminPage from './components/AdminPage';
import AttendanceMonitor from './components/AttendanceMonitor';

type ViewMode = 'attendance' | 'board' | 'admin';

// Date utility functions
export const parseDDMMYYYY = (str: string) => {
  if (!str || !str.includes('-')) return new Date();
  const parts = str.split('-');
  if (parts.length !== 3) return new Date();
  const [d, m, y] = parts.map(Number);
  return new Date(y, m - 1, d);
};

export const formatToDDMMYYYY = (date: Date) => {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}-${m}-${y}`;
};

// Utility to get a consistent color for a member badge based on their name
export const getMemberColorClass = (name: string) => {
  const colors = [
    'bg-indigo-600', 'bg-emerald-600', 'bg-rose-600', 'bg-amber-600',
    'bg-cyan-600', 'bg-violet-600', 'bg-pink-600', 'bg-orange-600',
    'bg-teal-600', 'bg-blue-600'
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

const App: React.FC = () => {
  // Persistence Helper
  const getSaved = (key: string, fallback: any) => {
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    try {
      const parsed = JSON.parse(saved);
      // Migration: if key is 'engflow_announcements' and it's a string, wrap it in the new format
      if (key === 'engflow_announcements' && typeof parsed === 'string') {
        return [{ id: 'init', text: parsed, color: 'yellow', createdAt: new Date().toISOString() }];
      }
      return parsed;
    } catch (e) {
      console.error("Failed to parse saved data for", key, e);
      return fallback;
    }
  };

  const [view, setView] = useState<ViewMode>(() => (localStorage.getItem('ef_last_view') as ViewMode) || 'attendance');
  const [tasks, setTasks] = useState<Task[]>(() => getSaved('engflow_tasks', INITIAL_TASKS));
  const [projects, setProjects] = useState<Project[]>(() => getSaved('engflow_projects', INITIAL_PROJECTS));
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() => getSaved('engflow_team', INITIAL_TEAM));
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => getSaved('engflow_records', []));
  const [schedules, setSchedules] = useState<WeeklySchedule[]>(() => getSaved('engflow_schedules', INITIAL_SCHEDULES));
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => getSaved('engflow_announcements', INITIAL_ANNOUNCEMENTS));
  const [memberNotes, setMemberNotes] = useState<Record<string, string>>(() => getSaved('engflow_notes', {}));
  
  const [groupMode, setGroupMode] = useState<GroupMode>('owner');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Sync view choice
  useEffect(() => { localStorage.setItem('ef_last_view', view); }, [view]);

  // Sync to localStorage on any change
  useEffect(() => { localStorage.setItem('engflow_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('engflow_projects', JSON.stringify(projects)); }, [projects]);
  useEffect(() => { localStorage.setItem('engflow_team', JSON.stringify(teamMembers)); }, [teamMembers]);
  useEffect(() => { localStorage.setItem('engflow_records', JSON.stringify(attendanceRecords)); }, [attendanceRecords]);
  useEffect(() => { localStorage.setItem('engflow_schedules', JSON.stringify(schedules)); }, [schedules]);
  useEffect(() => { localStorage.setItem('engflow_announcements', JSON.stringify(announcements)); }, [announcements]);
  useEffect(() => { localStorage.setItem('engflow_notes', JSON.stringify(memberNotes)); }, [memberNotes]);

  const handleImportAll = useCallback((data: any) => {
    if (!data || typeof data !== 'object') {
      alert("❌ Critical Error: The backup file is corrupted or invalid.");
      return;
    }

    try {
      // 1. Immediate Disk Write (Ensures persistence even if React cycles are interrupted)
      const persistenceMap: Record<string, string> = {
        tasks: 'engflow_tasks',
        projects: 'engflow_projects',
        teamMembers: 'engflow_team',
        attendanceRecords: 'engflow_records',
        schedules: 'engflow_schedules',
        announcements: 'engflow_announcements',
        memberNotes: 'engflow_notes'
      };

      Object.entries(persistenceMap).forEach(([dataKey, storageKey]) => {
        if (data[dataKey] !== undefined) {
          localStorage.setItem(storageKey, JSON.stringify(data[dataKey]));
        }
      });

      // 2. Set view to something safe for reboot
      localStorage.setItem('ef_last_view', 'attendance');

      // 3. Inform user and hard reload to boot from new localStorage
      alert("✅ Data Restored Successfully! The board will now refresh.");
      window.location.reload();
    } catch (err) {
      console.error("Import failed:", err);
      alert("❌ Restore Failed: " + (err instanceof Error ? err.message : "Unknown error"));
    }
  }, []);

  const addTask = useCallback((taskData: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...taskData,
      id: Math.random().toString(36).substring(2, 9),
      requiresApproval: true
    };
    setTasks(prev => [...prev, newTask]);
    setIsFormOpen(false);
  }, []);

  const handleProposeUpdate = useCallback((taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, proposedChanges: updates, requiresApproval: true };
      }
      return t;
    }));
    setEditingTask(null);
  }, []);

  const handleDirectUpdate = useCallback((taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { 
          ...t, 
          ...updates, 
          proposedChanges: undefined, 
          requiresApproval: false 
        };
      }
      return t;
    }));
  }, []);

  const approveChanges = useCallback((taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const proposedStatus = t.proposedChanges?.status || t.status;
        const isNowCompleted = proposedStatus === 'Completed' && t.status !== 'Completed';
        
        const merged: Task = { 
          ...t, 
          ...t.proposedChanges, 
          proposedChanges: undefined, 
          requiresApproval: false,
          completedAt: isNowCompleted ? formatToDDMMYYYY(new Date()) : t.completedAt
        };
        return merged;
      }
      return t;
    }));
  }, []);

  const rejectChanges = useCallback((taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, proposedChanges: undefined, requiresApproval: false };
      }
      return t;
    }));
  }, []);

  const updateStatus = useCallback((taskId: string, newStatus: TaskStatus) => {
    handleProposeUpdate(taskId, { status: newStatus });
  }, [handleProposeUpdate]);

  const deleteTask = useCallback((taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    setEditingTask(null);
  }, []);

  const updateAttendanceRecord = useCallback((newRecord: AttendanceRecord) => {
    setAttendanceRecords(prev => {
      const exists = prev.find(r => r.memberId === newRecord.memberId && r.date === newRecord.date);
      if (exists) {
        return prev.map(r => r.memberId === newRecord.memberId && r.date === newRecord.date ? newRecord : r);
      }
      return [...prev, newRecord];
    });
  }, []);

  const updateMemberNote = useCallback((memberId: string, note: string) => {
    setMemberNotes(prev => ({ ...prev, [memberId]: note }));
  }, []);

  const activeTasks = useMemo(() => {
    return tasks.filter(t => {
      const isCompleted = t.status === 'Completed';
      const needsReview = !!t.proposedChanges || t.requiresApproval;
      return !(isCompleted && !needsReview);
    });
  }, [tasks]);

  const successes = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return tasks.filter(t => {
      if (t.status !== 'Completed') return false;
      if (t.proposedChanges || t.requiresApproval) return false;
      const completionDate = t.completedAt ? parseDDMMYYYY(t.completedAt) : parseDDMMYYYY(t.dueDate);
      return completionDate >= thirtyDaysAgo;
    }).sort((a, b) => {
      const dateA = a.completedAt ? parseDDMMYYYY(a.completedAt).getTime() : parseDDMMYYYY(a.dueDate).getTime();
      const dateB = b.completedAt ? parseDDMMYYYY(b.completedAt).getTime() : parseDDMMYYYY(b.dueDate).getTime();
      return dateB - dateA;
    });
  }, [tasks]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    const now = new Date();
    now.setHours(0,0,0,0);
    const overdue = tasks.filter(t => parseDDMMYYYY(t.dueDate) < now && t.status !== 'Completed').length;
    return { total, completed, overdue, percent: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }, [tasks]);

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-[100] bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-slate-900 text-white p-2 rounded-lg font-black text-xl">EF</div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">EngFlow Board</h1>
            <p className="text-xs font-medium text-slate-500">Daily Management Cycle • Manufacturing Engineering</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <nav className="flex items-center bg-slate-100 p-1 rounded-xl mr-4">
            <button onClick={() => setView('attendance')} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${view === 'attendance' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}>DAILY MONITOR</button>
            <button onClick={() => setView('board')} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${view === 'board' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}>ACCOUNTABILITY BOARD</button>
            <button onClick={() => setView('admin')} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${view === 'admin' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}>ADMIN</button>
          </nav>

          <div className="hidden lg:flex gap-8 border-l border-slate-200 pl-8">
            <div className="text-right"><div className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Velocity</div><div className="text-lg font-bold text-slate-900">{stats.percent}%</div></div>
            <div className="text-right"><div className="text-xs font-bold text-slate-400 uppercase tracking-tighter">At Risk</div><div className="text-lg font-bold text-red-600">{stats.overdue}</div></div>
          </div>
          
          <button onClick={() => { setEditingTask(null); setIsFormOpen(true); }} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add Action
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {view === 'board' && (
          <>
            <Timeline tasks={activeTasks} projects={projects} teamMembers={teamMembers} onTaskClick={(task) => setEditingTask(task)} />
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
              <div className="flex items-center bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
                <button onClick={() => setGroupMode('owner')} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${groupMode === 'owner' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>BY OWNER</button>
                <button onClick={() => setGroupMode('project')} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${groupMode === 'project' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>BY PROJECT</button>
                <button onClick={() => setGroupMode('review')} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${groupMode === 'review' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>TO BE ACKNOWLEDGED</button>
                <button onClick={() => setGroupMode('none')} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${groupMode === 'none' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>ALL TASKS</button>
              </div>
              <div className="flex items-center gap-4 text-xs font-medium text-slate-500 bg-white px-4 py-2 border border-slate-200 rounded-xl shadow-sm">
                 <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> {stats.completed} Total Completed</span>
                 <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-300"></div> {activeTasks.length} Active Actions</span>
                 <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500"></div> {tasks.filter(t => t.requiresApproval).length} To Review</span>
              </div>
            </div>
            <Board tasks={activeTasks} projects={projects} teamMembers={teamMembers} groupMode={groupMode} onStatusChange={updateStatus} onDelete={deleteTask} onEditTask={(task) => setEditingTask(task)} onApprove={approveChanges} onReject={rejectChanges} />
            {successes.length > 0 && (
              <section className="mt-12 mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-emerald-100 p-2 rounded-lg"><svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></div>
                  <div><h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">Recent Successes</h2><p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Acknowledged & Completed (Last 30 Days)</p></div>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                  {successes.map(task => {
                    const project = projects.find(p => p.id === task.projectId);
                    return (
                      <div key={task.id} className="flex-shrink-0 w-64 bg-white border border-emerald-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-50 rounded-bl-full flex items-center justify-center -mr-2 -mt-2 opacity-50 group-hover:opacity-100 transition-opacity"><svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></div>
                        <div className="flex items-center gap-2 mb-2"><div className="w-1.5 h-3 rounded-full" style={{ backgroundColor: project?.color }}></div><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{project?.name}</span></div>
                        <p className="text-xs font-bold text-slate-700 line-clamp-2 mb-2">{task.description}</p>
                        <div className="flex items-center justify-between mt-auto"><span className="text-[9px] font-bold text-slate-400 uppercase">{task.completedAt || task.dueDate}</span><span className="text-[9px] font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full uppercase tracking-tighter">Acknowledged</span></div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
            <div className="mt-12"><GeminiAssistant tasks={activeTasks} projects={projects} /></div>
          </>
        )}
        {view === 'attendance' && <AttendanceMonitor teamMembers={teamMembers} records={attendanceRecords} schedules={schedules} updateRecord={updateAttendanceRecord} announcements={announcements} setAnnouncements={setAnnouncements} memberNotes={memberNotes} setMemberNote={updateMemberNote} />}
        {view === 'admin' && <AdminPage projects={projects} setProjects={setProjects} teamMembers={teamMembers} setTeamMembers={setTeamMembers} schedules={schedules} setSchedules={setSchedules} tasks={tasks} updateTask={handleDirectUpdate} deleteTask={deleteTask} attendanceRecords={attendanceRecords} announcements={announcements} memberNotes={memberNotes} onImportAll={handleImportAll} />}
      </main>

      {(isFormOpen || editingTask) && (
        <ActionForm projects={projects} teamMembers={teamMembers} onAdd={addTask} onUpdate={(id, data) => handleProposeUpdate(id, data)} editingTask={editingTask} onClose={() => { setIsFormOpen(false); setEditingTask(null); }} />
      )}
    </div>
  );
};

export default App;
