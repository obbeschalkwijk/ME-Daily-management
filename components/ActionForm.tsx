
import React, { useState, useEffect, useMemo } from 'react';
import { Task, Project, TeamMember, TaskStatus } from '../types';
import { parseDDMMYYYY, formatToDDMMYYYY } from '../App';

interface ActionFormProps {
  onAdd: (task: Omit<Task, 'id'>) => void;
  onUpdate: (id: string, task: Partial<Task>) => void;
  onClose: () => void;
  projects: Project[];
  teamMembers: TeamMember[];
  editingTask: Task | null;
}

const ActionForm: React.FC<ActionFormProps> = ({ onAdd, onUpdate, onClose, projects, teamMembers, editingTask }) => {
  const currentData = editingTask?.proposedChanges || editingTask;
  const [description, setDescription] = useState(currentData?.description || '');
  const [ownerId, setOwnerId] = useState(currentData?.ownerId || teamMembers[0]?.id || '');
  const [dueDate, setDueDate] = useState(currentData?.dueDate || formatToDDMMYYYY(new Date()));
  const [projectId, setProjectId] = useState(currentData?.projectId || projects[0]?.id || '');
  const [status, setStatus] = useState<TaskStatus>(currentData?.status || 'Open');

  // Convert DD-MM-YYYY to YYYY-MM-DD for <input type="date">
  const getInputValue = (ddmm: string) => {
    const d = parseDDMMYYYY(ddmm);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  };

  const handleDateChange = (iso: string) => {
    if (!iso) return;
    setDueDate(formatToDDMMYYYY(new Date(iso)));
  };

  const sortedTeamMembers = useMemo(() => {
    return [...teamMembers].sort((a, b) => a.name.localeCompare(b.name));
  }, [teamMembers]);

  useEffect(() => {
    if (editingTask) {
      const data = editingTask.proposedChanges || editingTask;
      setDescription(data.description || '');
      setOwnerId(data.ownerId || '');
      setDueDate(data.dueDate || formatToDDMMYYYY(new Date()));
      setProjectId(data.projectId || '');
      setStatus(data.status || 'Open');
    }
  }, [editingTask]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !ownerId || !projectId) return;
    if (editingTask) {
      const updates: Partial<Task> = {};
      if (description !== editingTask.description) updates.description = description;
      if (ownerId !== editingTask.ownerId) updates.ownerId = ownerId;
      if (dueDate !== editingTask.dueDate) updates.dueDate = dueDate;
      if (projectId !== editingTask.projectId) updates.projectId = projectId;
      if (status !== editingTask.status) updates.status = status;
      if (Object.keys(updates).length === 0) { onClose(); return; }
      onUpdate(editingTask.id, updates);
    } else {
      onAdd({ description, ownerId, dueDate, projectId, status: 'Open' });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[150] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-8 bg-slate-50 border-b border-slate-100">
          <h3 className="text-xl font-black text-slate-900 uppercase tracking-wider">{editingTask ? 'Propose Change' : 'New Engineering Action'}</h3>
          <p className="text-sm text-slate-500 font-bold mt-1">{editingTask ? 'Modifications require team acknowledgement.' : 'Define a task for the daily management cycle.'}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Action Description</label>
            <textarea autoFocus className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all resize-none h-24 text-sm text-slate-900 font-bold" placeholder="e.g., Calibrate torque sensors on Line 2" value={description} onChange={e => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Owner</label>
              <select className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-sm text-slate-900 font-bold" value={ownerId} onChange={e => setOwnerId(e.target.value)}>
                {sortedTeamMembers.map(m => <option key={m.id} value={m.id} className="text-slate-900">{m.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Due Date</label>
              <input type="date" className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-sm text-slate-900 font-bold" value={getInputValue(dueDate)} onChange={e => handleDateChange(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Key Project</label>
              <select className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-sm text-slate-900 font-bold" value={projectId} onChange={e => setProjectId(e.target.value)}>
                {projects.map(p => <option key={p.id} value={p.id} className="text-slate-900">{p.name}</option>)}
              </select>
            </div>
            {editingTask && (
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Status</label>
                <select className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-sm font-black text-slate-900" value={status} onChange={e => setStatus(e.target.value as TaskStatus)}>
                  <option value="Open">OPEN</option><option value="In Progress">IN PROGRESS</option><option value="Blocked">BLOCKED</option><option value="Completed">COMPLETED</option>
                </select>
              </div>
            )}
          </div>
          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-6 py-3 text-sm font-black text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all uppercase tracking-widest">Cancel</button>
            <button type="submit" className={`flex-1 px-6 py-3 text-sm font-black text-white rounded-xl shadow-lg transition-all uppercase tracking-widest ${editingTask ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}>{editingTask ? 'Propose' : 'Add Action'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ActionForm;
