
import React from 'react';
import { Task, Project, GroupMode, TaskStatus, TeamMember } from '../types';
import { parseDDMMYYYY, getMemberColorClass } from '../App';

interface BoardProps {
  tasks: Task[];
  projects: Project[];
  teamMembers: TeamMember[];
  groupMode: GroupMode;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onDelete: (taskId: string) => void;
  onEditTask?: (task: Task) => void;
  onApprove?: (taskId: string) => void;
  onReject?: (taskId: string) => void;
}

const Board: React.FC<BoardProps> = ({ tasks, projects, teamMembers, groupMode, onStatusChange, onDelete, onEditTask, onApprove, onReject }) => {
  
  const getProjectInfo = (pid: string) => projects.find(p => p.id === pid);
  const getMemberInfo = (mid: string) => teamMembers.find(m => m.id === mid);

  const renderTaskCard = (task: Task) => {
    const project = getProjectInfo(task.projectId);
    const member = getMemberInfo(task.ownerId);
    const now = new Date();
    now.setHours(0,0,0,0);
    const isOverdue = parseDDMMYYYY(task.dueDate) < now && task.status !== 'Completed';
    const hasProposal = !!task.proposedChanges || task.requiresApproval;

    const isDescriptionChanged = task.proposedChanges?.description !== undefined && task.proposedChanges.description !== task.description;
    const isDateChanged = task.proposedChanges?.dueDate !== undefined && task.proposedChanges.dueDate !== task.dueDate;
    const isOwnerChanged = task.proposedChanges?.ownerId !== undefined && task.proposedChanges.ownerId !== task.ownerId;
    const isStatusChanged = task.proposedChanges?.status !== undefined && task.proposedChanges.status !== task.status;
    const isProjectChanged = task.proposedChanges?.projectId !== undefined && task.proposedChanges.projectId !== task.projectId;

    const proposedMember = isOwnerChanged ? getMemberInfo(task.proposedChanges!.ownerId!) : member;
    const proposedProject = isProjectChanged ? getProjectInfo(task.proposedChanges!.projectId!) : project;

    const initials = proposedMember?.name.split(' ').map(n => n[0]).join('') || '??';
    const badgeColor = proposedMember ? getMemberColorClass(proposedMember.name) : 'bg-slate-900';

    return (
      <div 
        key={task.id} 
        onClick={() => onEditTask?.(task)}
        className={`group relative bg-white p-5 rounded-2xl border shadow-sm hover:shadow-md transition-all mb-4 cursor-pointer
          ${hasProposal ? 'ring-2 ring-amber-400 border-amber-400 bg-amber-50/10' : 'border-slate-200 hover:border-indigo-300'}
        `}
      >
        <div className="flex justify-between items-start gap-3 mb-3">
          <div className="flex-1">
            <div className={`flex items-center gap-2 mb-2 p-1 rounded ${isProjectChanged ? 'bg-amber-100 ring-1 ring-amber-200' : ''}`}>
              <span className="w-2.5 h-2.5 rounded-full border border-black/10" style={{ backgroundColor: proposedProject?.color }}></span>
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
                {proposedProject?.name}
              </span>
              {hasProposal && (
                <span className="text-[8px] font-black bg-amber-500 text-white px-2 py-0.5 rounded-full uppercase ml-auto">
                  Review
                </span>
              )}
            </div>
            
            <div className={`rounded-lg p-1 transition-colors ${isDescriptionChanged ? 'bg-amber-100 ring-1 ring-amber-200' : ''}`}>
              <p className="text-[13px] font-bold text-slate-900 leading-snug">
                {task.proposedChanges?.description || task.description}
              </p>
              {isDescriptionChanged && (
                <p className="text-[10px] text-slate-500 italic mt-1 font-medium border-t border-amber-200/50 pt-1">
                  WAS: <span className="line-through">{task.description}</span>
                </p>
              )}
            </div>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
            className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-red-500 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>

        <div className="flex flex-col gap-3 mt-4 pt-3 border-t border-slate-100">
          <div className={`flex items-center gap-2 p-1.5 rounded-xl transition-all ${isOwnerChanged ? 'bg-amber-100 ring-1 ring-amber-200' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black text-white border border-black/10 shadow-sm ${badgeColor}`}>
              {initials}
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-xs text-slate-900 font-extrabold leading-tight truncate">{proposedMember?.name || 'Unassigned'}</span>
              <span className="text-[9px] text-slate-500 uppercase tracking-tighter leading-tight truncate">{proposedMember?.role}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className={`flex flex-col p-1.5 rounded-lg transition-all ${isDateChanged ? 'bg-amber-100 ring-1 ring-amber-200' : ''}`}>
              <div className={`text-[10px] font-black px-2 py-0.5 rounded ${isOverdue ? 'text-red-700 bg-red-50' : 'text-slate-700 bg-slate-100'}`}>
                {task.proposedChanges?.dueDate || task.dueDate}
              </div>
              {isDateChanged && <span className="text-[8px] text-amber-700 font-bold mt-0.5 px-1 uppercase tracking-tighter">WAS: {task.dueDate}</span>}
            </div>

            <div className={`flex flex-col items-end p-1.5 rounded-lg transition-all ${isStatusChanged ? 'bg-amber-100 ring-1 ring-amber-200' : ''}`}>
              <select 
                value={task.proposedChanges?.status || task.status}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                className={`text-[10px] font-black border-none bg-transparent cursor-pointer focus:ring-0 text-right
                  ${(task.proposedChanges?.status || task.status) === 'Completed' ? 'text-emerald-700' : ''}
                  ${(task.proposedChanges?.status || task.status) === 'In Progress' ? 'text-blue-700' : ''}
                  ${(task.proposedChanges?.status || task.status) === 'Blocked' ? 'text-amber-700' : ''}
                  ${(task.proposedChanges?.status || task.status) === 'Open' ? 'text-slate-600' : ''}
                `}
              >
                <option value="Open">OPEN</option>
                <option value="In Progress">IN PROGRESS</option>
                <option value="Blocked">BLOCKED</option>
                <option value="Completed">COMPLETED</option>
              </select>
            </div>
          </div>
        </div>

        {hasProposal && (
          <div className="mt-4 flex gap-2 border-t border-amber-200 pt-3">
            <button onClick={(e) => { e.stopPropagation(); onReject?.(task.id); }} className="flex-1 text-[10px] font-black text-red-700 border border-red-200 rounded-xl py-2.5 hover:bg-red-50 transition-colors uppercase tracking-widest">Reject</button>
            <button onClick={(e) => { e.stopPropagation(); onApprove?.(task.id); }} className="flex-1 text-[10px] font-black text-emerald-800 bg-emerald-100 border border-emerald-200 rounded-xl py-2.5 hover:bg-emerald-200 transition-colors uppercase tracking-widest shadow-sm">Acknowledge</button>
          </div>
        )}
      </div>
    );
  };

  const groups = () => {
    if (groupMode === 'owner') {
      return [...teamMembers].sort((a, b) => a.name.localeCompare(b.name)).map(member => ({
        label: member.name, role: member.role, items: tasks.filter(t => t.ownerId === member.id)
      }));
    }
    if (groupMode === 'project') {
      return projects.map(p => ({ label: p.name, color: p.color, items: tasks.filter(t => t.projectId === p.id) }));
    }
    if (groupMode === 'review') {
      const reviewTasks = tasks.filter(t => !!t.proposedChanges || t.requiresApproval);
      return [{ label: 'Pending Acknowledgement', items: reviewTasks }];
    }
    return [{ label: 'All Actions', items: tasks }];
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {groups().map((group, idx) => (
        <div key={idx} className="flex flex-col min-h-[300px]">
          <div className="flex flex-col mb-4 px-1">
            <h3 className="text-sm font-black text-slate-800 flex items-center gap-2 uppercase tracking-widest">
              {groupMode === 'project' && 'color' in group && group.color && <div className="w-2 h-4 rounded-sm" style={{ backgroundColor: group.color }}></div>}
              {group.label}
              <span className="bg-slate-200 text-slate-600 text-[10px] px-2 py-0.5 rounded-full ml-1">{group.items.length}</span>
            </h3>
            {group.role && <span className="text-[10px] text-slate-500 italic mt-0.5 font-medium">{group.role}</span>}
          </div>
          <div className="flex-1">
            {group.items.length > 0 ? group.items.map(task => renderTaskCard(task)) : <div className="border-2 border-dashed border-slate-200 rounded-2xl p-10 flex flex-col items-center justify-center text-slate-400 text-sm font-bold">No active actions</div>}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Board;
