
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Project, Task, TaskStatus, TeamMember, WeeklySchedule, AttendanceStatus, DayOfWeek, AttendanceRecord, Announcement } from '../types';
import { parseDDMMYYYY, formatToDDMMYYYY } from '../App';

interface AdminPageProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  teamMembers: TeamMember[];
  setTeamMembers: React.Dispatch<React.SetStateAction<TeamMember[]>>;
  schedules: WeeklySchedule[];
  setSchedules: React.Dispatch<React.SetStateAction<WeeklySchedule[]>>;
  tasks: Task[];
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  // All state props for backup
  attendanceRecords: AttendanceRecord[];
  announcements: Announcement[];
  memberNotes: Record<string, string>;
  onImportAll: (data: any) => void;
}

const COLOR_PALETTE = [
  '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#f43f5e', '#06b6d4',
  '#f97316', '#6366f1', '#ec4899', '#84cc16', '#0ea5e9', '#d946ef',
];

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const AdminPage: React.FC<AdminPageProps> = ({ 
  projects, setProjects, teamMembers, setTeamMembers, schedules, setSchedules, tasks, updateTask, deleteTask,
  attendanceRecords, announcements, memberNotes, onImportAll
}) => {
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectColor, setNewProjectColor] = useState(COLOR_PALETTE[0]);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sortedTeamMembers = useMemo(() => {
    return [...teamMembers].sort((a, b) => a.name.localeCompare(b.name));
  }, [teamMembers]);

  useEffect(() => {
    const usedColors = projects.map(p => p.color.toLowerCase());
    const nextUnused = COLOR_PALETTE.find(c => !usedColors.includes(c.toLowerCase())) || COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)];
    setNewProjectColor(nextUnused);
  }, [projects]);

  const handleAddProject = () => {
    if (!newProjectName) return;
    const newProject: Project = { id: 'p' + Math.random().toString(36).substr(2, 4), name: newProjectName, color: newProjectColor };
    setProjects([...projects, newProject]);
    setNewProjectName('');
  };

  const handleAddMember = () => {
    if (!newMemberName) return;
    const newId = 'tm' + Math.random().toString(36).substr(2, 4);
    const newMember: TeamMember = { id: newId, name: newMemberName, role: newMemberRole || 'Team Member' };
    setTeamMembers([...teamMembers, newMember]);
    const newSchedule: WeeklySchedule = { memberId: newId, days: { 'Monday': 'Office', 'Tuesday': 'Office', 'Wednesday': 'Office', 'Thursday': 'Office', 'Friday': 'Office' } };
    setSchedules([...schedules, newSchedule]);
    setNewMemberName('');
    setNewMemberRole('');
  };

  const updateSchedule = (memberId: string, day: DayOfWeek, status: AttendanceStatus) => {
    setSchedules(prev => prev.map(s => s.memberId === memberId ? { ...s, days: { ...s.days, [day]: status } } : s));
  };

  const TrashIcon = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
  );

  const handleExportData = () => {
    try {
      const data = {
        projects,
        teamMembers,
        tasks,
        schedules,
        attendanceRecords,
        announcements,
        memberNotes,
        exportedAt: new Date().toISOString()
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `engflow_board_backup_${formatToDDMMYYYY(new Date())}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert("❌ Export failed.");
      console.error(err);
    }
  };

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm("⚠️ WARNING: This will overwrite your current board data.")) {
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result;
        if (typeof content !== 'string') throw new Error("Could not read file content.");
        const json = JSON.parse(content);
        
        // Basic validation of structure
        const requiredKeys = ['projects', 'teamMembers', 'tasks'];
        const missing = requiredKeys.filter(k => !json.hasOwnProperty(k));
        
        if (missing.length > 0) {
          throw new Error(`Invalid backup format. Missing keys: ${missing.join(', ')}`);
        }
        
        onImportAll(json);
      } catch (err: any) {
        alert(`❌ Restore Error: ${err.message}`);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      alert("❌ Critical Error: Failed to read the file.");
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const getInputValue = (ddmm: string) => {
    try {
      const d = parseDDMMYYYY(ddmm);
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${d.getFullYear()}-${month}-${day}`;
    } catch (e) {
      return '';
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-10">
      <section className="bg-slate-900 rounded-3xl p-8 shadow-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-indigo-500/20 p-1.5 rounded-lg border border-indigo-500/30">
               <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            </div>
            <h2 className="text-xl font-black text-white uppercase tracking-widest">Data Management</h2>
          </div>
          <p className="text-slate-400 text-sm font-medium">Download a snapshot of your board for safe keeping.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button onClick={handleExportData} className="flex-1 md:flex-none px-6 py-3 bg-slate-800 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-700 transition-all border border-slate-700 flex items-center justify-center gap-2 group">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Export Backup
          </button>
          <button onClick={handleImportClick} className="flex-1 md:flex-none px-6 py-3 bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg flex items-center justify-center gap-2 group">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            Restore Board
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json" className="hidden" />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-6 uppercase tracking-wider">Key Projects</h2>
          <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
            {projects.map(p => (
              <div key={p.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: p.color }}></div>
                  <span className="text-sm font-bold text-slate-900">{p.name}</span>
                </div>
                <button onClick={() => setProjects(projects.filter(proj => proj.id !== p.id))} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1"><TrashIcon /></button>
              </div>
            ))}
          </div>
          <div className="flex gap-2 p-1 bg-slate-50 border border-slate-200 rounded-xl">
            <input type="color" className="w-10 h-10 p-1 rounded-lg border cursor-pointer" value={newProjectColor} onChange={(e) => setNewProjectColor(e.target.value)} />
            <input className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 font-bold outline-none" placeholder="Project Name..." value={newProjectName} onChange={(e) => setNewProjectName(e.target.value)} />
            <button onClick={handleAddProject} className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-black uppercase tracking-widest">Add</button>
          </div>
        </section>

        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-6 uppercase tracking-wider">Engineering Team</h2>
          <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
            {sortedTeamMembers.map(m => (
              <div key={m.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                <div className="flex flex-col"><span className="text-sm font-bold text-slate-900">{m.name}</span><span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{m.role}</span></div>
                <button onClick={() => setTeamMembers(teamMembers.filter(member => member.id !== m.id))} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1"><TrashIcon /></button>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
            <input className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 font-bold outline-none" placeholder="Full Name" value={newMemberName} onChange={(e) => setNewMemberName(e.target.value)} />
            <input className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 font-bold outline-none" placeholder="Role" value={newMemberRole} onChange={(e) => setNewMemberRole(e.target.value)} />
            <button onClick={handleAddMember} className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-black uppercase tracking-widest">Add Member</button>
          </div>
        </section>
      </div>

      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50"><h2 className="text-lg font-black text-slate-800 uppercase tracking-wider">Standard Weekly Schedule</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/30 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100">
                <th className="px-6 py-4">Team Member</th>
                {DAYS.map(day => <th key={day} className="px-4 py-4">{day}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedTeamMembers.map(member => {
                const schedule = schedules.find(s => s.memberId === member.id);
                if (!schedule) return null;
                return (
                  <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-slate-900">{member.name}</td>
                    {DAYS.map(day => (
                      <td key={day} className="px-4 py-3">
                        <select className="text-[10px] font-black bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-indigo-500 cursor-pointer text-slate-900" value={schedule.days[day]} onChange={(e) => updateSchedule(member.id, day, e.target.value as AttendanceStatus)}>
                          <option value="Office">OFFICE</option><option value="WFH">WFH</option><option value="Part-time">PART-TIME</option><option value="Sick">SICK</option><option value="Holiday">HOLIDAY</option>
                        </select>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50"><h2 className="text-lg font-black text-slate-800 uppercase tracking-wider">Quick Task Editor</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/30 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-6 py-4">Action Description</th>
                <th className="px-4 py-4">Responsible</th>
                <th className="px-4 py-4">Key Project</th>
                <th className="px-4 py-4">Due Date</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4 text-center">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tasks.map(task => {
                // Determine current state including any pending proposal
                const currentDescription = task.proposedChanges?.description !== undefined ? task.proposedChanges.description : task.description;
                const currentOwnerId = task.proposedChanges?.ownerId !== undefined ? task.proposedChanges.ownerId : task.ownerId;
                const currentProjectId = task.proposedChanges?.projectId !== undefined ? task.proposedChanges.projectId : task.projectId;
                const currentDueDate = task.proposedChanges?.dueDate !== undefined ? task.proposedChanges.dueDate : task.dueDate;
                const currentStatus = task.proposedChanges?.status !== undefined ? task.proposedChanges.status : task.status;

                return (
                  <tr key={task.id} className="hover:bg-slate-50 group">
                    <td className="px-6 py-3"><input className="w-full bg-transparent border-none text-sm text-slate-900 font-bold outline-none focus:bg-white focus:ring-1 focus:ring-indigo-100 rounded px-2 py-1" value={currentDescription} onChange={(e) => updateTask(task.id, { description: e.target.value })} /></td>
                    <td className="px-4 py-3">
                      <select className="bg-transparent border-none text-xs text-slate-900 font-bold outline-none cursor-pointer rounded-lg hover:bg-white p-1" value={currentOwnerId} onChange={(e) => updateTask(task.id, { ownerId: e.target.value })}>
                        {sortedTeamMembers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select className="bg-transparent border-none text-xs text-slate-900 font-bold outline-none cursor-pointer rounded-lg hover:bg-white p-1" value={currentProjectId} onChange={(e) => updateTask(task.id, { projectId: e.target.value })}>
                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3"><input type="date" className="bg-transparent border-none text-xs text-slate-900 font-bold outline-none cursor-pointer rounded-lg hover:bg-white p-1" value={getInputValue(currentDueDate)} onChange={(e) => updateTask(task.id, { dueDate: formatToDDMMYYYY(new Date(e.target.value)) })} /></td>
                    <td className="px-4 py-3">
                      <select className={`bg-transparent border-none p-1 text-xs font-black outline-none cursor-pointer rounded-lg hover:bg-white ${currentStatus === 'Completed' ? 'text-emerald-700' : currentStatus === 'In Progress' ? 'text-blue-700' : 'text-slate-900'}`} value={currentStatus} onChange={(e) => updateTask(task.id, { status: e.target.value as TaskStatus })}>
                        <option value="Open">OPEN</option><option value="In Progress">IN PROGRESS</option><option value="Blocked">BLOCKED</option><option value="Completed">COMPLETED</option>
                      </select>
                    </td>
                    <td className="px-6 py-3 text-center"><button onClick={() => deleteTask(task.id)} className="text-slate-300 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 p-2 mx-auto"><TrashIcon /></button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminPage;
