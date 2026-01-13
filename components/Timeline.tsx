
import React, { useMemo } from 'react';
import { Task, Project, TeamMember } from '../types';
import { parseDDMMYYYY } from '../App';

interface TimelineProps {
  tasks: Task[];
  projects: Project[];
  teamMembers: TeamMember[];
  onTaskClick?: (task: Task) => void;
}

// Utility to determine if text should be black or white based on background hex
function getContrastColor(hexColor: string) {
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 128 ? '#0f172a' : '#ffffff';
}

const Timeline: React.FC<TimelineProps> = ({ tasks, projects, teamMembers, onTaskClick }) => {
  const days = useMemo(() => {
    const arr = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      arr.push(date);
    }
    return arr;
  }, []);

  const projectGroups = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thirtyDaysLater = new Date(today);
    thirtyDaysLater.setDate(today.getDate() + 30);

    const groups = projects.map(project => {
      const projectTasks = tasks.filter(t => t.projectId === project.id);
      const ownerIds = Array.from(new Set(projectTasks.map(t => t.ownerId)));
      
      const ownerGroups = ownerIds.map(ownerId => {
        const member = teamMembers.find(m => m.id === ownerId);
        const ownerAllTasks = projectTasks.filter(t => t.ownerId === ownerId);
        
        // Filter and sort timeline tasks chronologically
        const timelineTasks = ownerAllTasks
          .filter(t => {
            const effectiveDate = parseDDMMYYYY(t.proposedChanges?.dueDate || t.dueDate);
            return effectiveDate < thirtyDaysLater;
          })
          .sort((a, b) => {
            const dateA = parseDDMMYYYY(a.proposedChanges?.dueDate || a.dueDate).getTime();
            const dateB = parseDDMMYYYY(b.proposedChanges?.dueDate || b.dueDate).getTime();
            return dateA - dateB;
          });

        // Filter and sort future tasks chronologically
        const futureTasks = ownerAllTasks
          .filter(t => {
            const effectiveDate = parseDDMMYYYY(t.proposedChanges?.dueDate || t.dueDate);
            return effectiveDate >= thirtyDaysLater;
          })
          .sort((a, b) => {
            const dateA = parseDDMMYYYY(a.proposedChanges?.dueDate || a.dueDate).getTime();
            const dateB = parseDDMMYYYY(b.proposedChanges?.dueDate || b.dueDate).getTime();
            return dateA - dateB;
          });

        return { ownerId, ownerName: member?.name || 'Unassigned', ownerRole: member?.role || '', timelineTasks, futureTasks };
      }).sort((a, b) => a.ownerName.localeCompare(b.ownerName));

      const earliestDue = projectTasks.length > 0 
        ? Math.min(...projectTasks.map(t => parseDDMMYYYY(t.proposedChanges?.dueDate || t.dueDate).getTime()))
        : Infinity;

      return { project, ownerGroups, earliestDue };
    });

    return groups.filter(g => g.ownerGroups.length > 0).sort((a, b) => a.earliestDue - b.earliestDue);
  }, [tasks, projects, teamMembers]);

  const SIDEBAR_WIDTH = 240;
  const DAY_WIDTH = 60;
  const BACKLOG_WIDTH = 220;
  const ROW_HEIGHT = 56;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-8 flex flex-col overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div className="flex flex-col">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            Active Commitments Timeline
          </h2>
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tight ml-6">Next 30 Days Capacity Plan</span>
        </div>
        <div className="flex gap-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-indigo-500"></div> Active</div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500"></div> Proposed</div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500"></div> Overdue</div>
        </div>
      </div>

      <div className="overflow-auto custom-scrollbar max-h-[600px] relative">
        <div className="relative" style={{ width: SIDEBAR_WIDTH + (DAY_WIDTH * 30) + BACKLOG_WIDTH }}>
          <div className="sticky top-0 z-[60] flex border-b border-slate-200">
            <div className="sticky left-0 top-0 z-[70] bg-slate-50 border-r border-slate-200 flex items-center px-6" style={{ width: SIDEBAR_WIDTH, height: 56 }}>
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Resource Name</span>
            </div>
            {days.map((day, idx) => {
              const isToday = idx === 0;
              const isWeekend = day.getDay() === 0 || day.getDay() === 6;
              return (
                <div key={idx} className={`flex flex-col items-center justify-center border-r border-slate-100 min-w-[${DAY_WIDTH}px]`} style={{ width: DAY_WIDTH, height: 56, backgroundColor: isWeekend ? '#f8fafc' : 'white' }}>
                  <span className={`text-[9px] font-bold uppercase leading-none ${isToday ? 'text-indigo-600' : 'text-slate-500'}`}>{day.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                  <span className={`text-[11px] font-black w-6 h-6 flex items-center justify-center rounded-full mt-1 ${isToday ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-700'}`}>{day.getDate()}</span>
                </div>
              );
            })}
            <div className="sticky right-0 top-0 z-40 bg-slate-50 border-l-2 border-slate-200 flex flex-col items-center justify-center shadow-[-2px_0_4px_rgba(0,0,0,0.02)]" style={{ width: BACKLOG_WIDTH, height: 56 }}>
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Backlog</span>
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter mt-0.5">30+ Days Out</span>
            </div>
          </div>

          <div className="flex flex-col">
            {projectGroups.map(group => (
              <React.Fragment key={group.project.id}>
                <div className="flex border-b border-slate-100 bg-slate-50/30 sticky left-0 w-full z-10">
                   <div className="sticky left-0 z-30 bg-slate-100 border-r border-slate-200 px-4 py-2 flex items-center shadow-sm" style={{ width: SIDEBAR_WIDTH, height: 32 }}>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: group.project.color }}></div>
                      <span className="text-[10px] font-bold text-slate-900 truncate uppercase tracking-tight">{group.project.name}</span>
                    </div>
                   </div>
                </div>

                {group.ownerGroups.map(og => (
                  <div key={og.ownerId} className="flex border-b border-slate-50 group/row hover:bg-slate-50/20">
                    <div className="sticky left-0 z-30 bg-white border-r border-slate-100 px-6 flex flex-col justify-center shadow-[1px_0_0_0_rgba(0,0,0,0.05)]" style={{ width: SIDEBAR_WIDTH, height: ROW_HEIGHT }}>
                      <span className="text-[11px] font-bold text-slate-800 truncate">{og.ownerName}</span>
                      <span className="text-[9px] text-slate-500 truncate uppercase tracking-tighter leading-tight font-medium">{og.ownerRole}</span>
                    </div>

                    <div className="relative flex items-center" style={{ width: DAY_WIDTH * 30, height: ROW_HEIGHT }}>
                      <div className="absolute inset-0 flex pointer-events-none">
                        {days.map((day, idx) => (
                          <div key={idx} className="border-r border-slate-100/50" style={{ width: DAY_WIDTH, backgroundColor: (day.getDay() === 0 || day.getDay() === 6) ? '#f8fafc22' : 'transparent' }}></div>
                        ))}
                      </div>
                      <div className="absolute top-0 bottom-0 w-px bg-red-400 z-20 opacity-40" style={{ left: 0 }}></div>

                      {og.timelineTasks.map(task => {
                        const effectiveDate = parseDDMMYYYY(task.proposedChanges?.dueDate || task.dueDate);
                        effectiveDate.setHours(0,0,0,0);
                        const today = new Date(); today.setHours(0,0,0,0);
                        const diffDays = Math.floor((effectiveDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                        const isOverdue = diffDays < 0 && (task.proposedChanges?.status || task.status) !== 'Completed';
                        const isProposed = !!task.proposedChanges || task.requiresApproval;
                        const leftOffset = diffDays * DAY_WIDTH;
                        const BAR_WIDTH = 130;
                        const textColor = isProposed ? '#92400e' : getContrastColor(group.project.color);

                        return (
                          <div key={task.id} className="absolute group/task h-10 transition-all hover:z-[60] cursor-pointer" style={{ left: Math.max(0, leftOffset), width: BAR_WIDTH, zIndex: isProposed ? 25 : 15 }}>
                            <button 
                              onClick={() => onTaskClick?.(task)}
                              className={`w-full h-full px-2.5 rounded-xl flex items-center shadow-sm transition-all group-hover/task:scale-[1.02] border relative overflow-hidden
                                ${isProposed ? 'border-amber-400 border-dashed ring-2 ring-amber-200 bg-amber-50' : 'border-white/20'}
                                ${isOverdue ? 'animate-pulse bg-red-600 !text-white !border-red-700' : ''}
                              `}
                              style={{ 
                                backgroundColor: isOverdue ? undefined : isProposed ? '#fffbeb' : group.project.color,
                                color: isOverdue ? '#ffffff' : textColor,
                              }}
                            >
                              <div className="flex flex-col min-w-0 w-full text-left">
                                <span className="text-[9px] font-extrabold truncate leading-tight uppercase tracking-tight">
                                  {task.proposedChanges?.description || task.description}
                                </span>
                                <div className="flex items-center gap-1 mt-0.5">
                                  <span className={`text-[7px] px-1 rounded-sm uppercase font-black tracking-widest ${isProposed ? 'bg-amber-100 text-amber-800' : 'bg-black/10'}`}>
                                    {isProposed ? 'REVIEW' : isOverdue ? 'LATE' : task.status}
                                  </span>
                                </div>
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div className="sticky right-0 z-30 bg-white border-l-2 border-slate-200 px-2 flex items-center shadow-[-2px_0_4px_rgba(0,0,0,0.02)]" style={{ width: BACKLOG_WIDTH, height: ROW_HEIGHT }}>
                      <div className="flex items-center overflow-x-auto custom-scrollbar gap-2 w-full h-full py-2">
                        {og.futureTasks.length > 0 ? og.futureTasks.map(task => {
                          const isProposed = !!task.proposedChanges;
                          const effectiveDue = task.proposedChanges?.dueDate || task.dueDate;
                          const textColor = isProposed ? '#92400e' : getContrastColor(group.project.color);
                          return (
                            <button key={task.id} onClick={() => onTaskClick?.(task)} className={`h-10 min-w-[130px] px-3 rounded-xl flex flex-col justify-center shadow-sm border flex-shrink-0 transition-all hover:scale-[1.03] ${isProposed ? 'border-amber-400 border-dashed bg-amber-50 ring-1 ring-amber-200' : 'border-white/10'}`} style={{ backgroundColor: isProposed ? '#fffbeb' : group.project.color, color: textColor }}>
                              <span className="text-[8px] font-extrabold truncate leading-tight uppercase tracking-tight">{task.proposedChanges?.description || task.description}</span>
                              <span className="text-[7px] opacity-80 uppercase font-black tracking-widest mt-0.5">{effectiveDue}</span>
                            </button>
                          );
                        }) : <div className="mx-auto text-[8px] font-bold text-slate-300 uppercase tracking-widest">Commitments Clear</div>}
                      </div>
                    </div>
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timeline;
