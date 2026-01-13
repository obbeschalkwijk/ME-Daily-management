
import React, { useMemo, useState } from 'react';
import { TeamMember, AttendanceRecord, WeeklySchedule, AttendanceStatus, DayOfWeek, Mood, Workload, Announcement } from '../types';
import { formatToDDMMYYYY, getMemberColorClass } from '../App';

interface AttendanceMonitorProps {
  teamMembers: TeamMember[];
  records: AttendanceRecord[];
  schedules: WeeklySchedule[];
  updateRecord: (record: AttendanceRecord) => void;
  announcements: Announcement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<Announcement[]>>;
  memberNotes: Record<string, string>;
  setMemberNote: (id: string, note: string) => void;
}

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const AttendanceMonitor: React.FC<AttendanceMonitorProps> = ({ 
  teamMembers, records, schedules, updateRecord, announcements, setAnnouncements, memberNotes, setMemberNote 
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteColor, setNewNoteColor] = useState<Announcement['color']>('yellow');
  const todayStr = useMemo(() => formatToDDMMYYYY(new Date()), []);

  const currentWeek = useMemo(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));
    return DAYS.map((_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return formatToDDMMYYYY(d);
    });
  }, []);

  const getRecord = (memberId: string, date: string, dayName: DayOfWeek): AttendanceRecord => {
    const record = records.find(r => r.memberId === memberId && r.date === date);
    if (record) return record;
    const schedule = schedules.find(s => s.memberId === memberId);
    return { memberId, date, status: schedule?.days[dayName] || 'Office', mood: 'Positive', workload: 'Balanced' };
  };

  const getStatusStyles = (status: AttendanceStatus) => {
    switch (status) {
      case 'Office': return 'bg-slate-50 text-slate-700 border-slate-200 ring-slate-400/20';
      case 'WFH': return 'bg-indigo-50 text-indigo-700 border-indigo-100 ring-indigo-400/20';
      case 'Sick': return 'bg-rose-50 text-rose-700 border-rose-100 ring-rose-400/20';
      case 'Holiday': return 'bg-emerald-50 text-emerald-700 border-emerald-100 ring-emerald-400/20';
      case 'Part-time': return 'bg-amber-50 text-amber-700 border-amber-100 ring-amber-400/20';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getWorkloadStyles = (workload?: Workload) => {
    switch (workload) {
      case 'Low': return 'text-cyan-600 bg-cyan-50';
      case 'Balanced': return 'text-emerald-600 bg-emerald-50';
      case 'High': return 'text-orange-600 bg-orange-50';
      default: return 'text-slate-400 bg-slate-50';
    }
  };

  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    const newNote: Announcement = {
      id: Math.random().toString(36).substring(2, 9),
      text: newNoteText,
      color: newNoteColor,
      createdAt: new Date().toISOString()
    };
    setAnnouncements(prev => [newNote, ...prev]);
    setNewNoteText('');
    setIsAdding(false);
  };

  const deleteNote = (id: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  const getPostItColor = (color: Announcement['color']) => {
    switch (color) {
      case 'yellow': return 'bg-yellow-200 border-yellow-300 text-yellow-900 shadow-yellow-100';
      case 'blue': return 'bg-blue-200 border-blue-300 text-blue-900 shadow-blue-100';
      case 'pink': return 'bg-pink-200 border-pink-300 text-pink-900 shadow-pink-100';
      case 'green': return 'bg-green-200 border-green-300 text-green-900 shadow-green-100';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Dynamic Digital Notice Board */}
      <section className="bg-slate-100/50 p-6 rounded-3xl border border-slate-200 relative shadow-inner">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
             <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-200">
               <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
               </svg>
             </div>
             <div>
               <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest">War Room Board</h3>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Post-it Bulletins & Vital Comms</p>
             </div>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-100 transition-all flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
            Add Note
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {/* Add New Note Interface */}
          {isAdding && (
            <div className="bg-white p-5 rounded-xl border-2 border-dashed border-indigo-200 shadow-xl flex flex-col gap-4 animate-in zoom-in duration-200">
              <textarea 
                autoFocus
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[100px]"
                placeholder="Write your notice here..."
                value={newNoteText}
                onChange={e => setNewNoteText(e.target.value)}
              />
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {(['yellow', 'blue', 'pink', 'green'] as const).map(c => (
                    <button 
                      key={c}
                      onClick={() => setNewNoteColor(c)}
                      className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-110 ${getPostItColor(c).split(' ')[0]} ${newNoteColor === c ? 'border-indigo-600' : 'border-transparent'}`}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                   <button onClick={() => setIsAdding(false)} className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 py-1">Cancel</button>
                   <button onClick={handleAddNote} className="bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-md">Post</button>
                </div>
              </div>
            </div>
          )}

          {announcements.map((note) => (
            <div 
              key={note.id}
              className={`p-6 rounded-sm border-l-4 shadow-md relative group transition-all hover:scale-[1.02] min-h-[140px] flex flex-col ${getPostItColor(note.color)}`}
              style={{ transform: `rotate(${(parseInt(note.id, 36) % 3) - 1.5}deg)` }}
            >
              <button 
                onClick={() => deleteNote(note.id)}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 text-black/20 hover:text-black/60 transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
              <p className="text-sm font-bold leading-snug whitespace-pre-wrap flex-1">{note.text}</p>
              <div className="mt-4 flex justify-between items-center opacity-40">
                <span className="text-[9px] font-black uppercase tracking-tighter italic">EngFlow Internal</span>
                <span className="text-[8px] font-bold">{new Date(note.createdAt).toLocaleDateString()}</span>
              </div>
              {/* Post-it pin decoration */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-2 w-3 h-3 bg-red-600/30 rounded-full blur-[1px]"></div>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-1.5 w-1.5 h-1.5 bg-red-600 rounded-full"></div>
            </div>
          ))}

          {announcements.length === 0 && !isAdding && (
            <div className="col-span-full py-10 flex flex-col items-center justify-center text-slate-400">
              <svg className="w-12 h-12 mb-3 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
              <p className="text-sm font-bold uppercase tracking-widest opacity-40">Notice Board Empty</p>
            </div>
          )}
        </div>
      </section>

      {/* Attendance & Well-being Monitor */}
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-100">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Personnel Readiness</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Attendance, Mood & Capacity Tracking</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-black text-slate-700 uppercase tracking-widest">Active Operations Cycle</span>
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse table-fixed min-w-[1000px]">
            <thead>
              <tr className="bg-white text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                <th className="px-8 py-5 w-64 bg-slate-50/50 sticky left-0 z-20 shadow-[2px_0_5px_rgba(0,0,0,0.02)]">Resource</th>
                {DAYS.map((day, i) => {
                  const isToday = currentWeek[i] === todayStr;
                  return (
                    <th key={day} className={`px-4 py-5 w-[160px] text-center transition-colors ${isToday ? 'bg-indigo-50/50 text-indigo-700' : ''}`}>
                      <div className="flex flex-col items-center">
                        <span className={`text-[9px] mb-1 ${isToday ? 'text-indigo-400' : ''}`}>{currentWeek[i]}</span>
                        <div className="flex items-center gap-2">
                          <span className={isToday ? 'text-indigo-900' : ''}>{day}</span>
                          {isToday && <span className="flex h-1.5 w-1.5 rounded-full bg-indigo-600"></span>}
                        </div>
                      </div>
                    </th>
                  );
                })}
                <th className="px-8 py-5 w-80">Cycle Status / Observation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teamMembers.sort((a,b) => a.name.localeCompare(b.name)).map(member => {
                const badgeColor = getMemberColorClass(member.name);
                const initials = member.name.split(' ').map(n => n[0]).join('');

                return (
                  <tr key={member.id} className="group hover:bg-slate-50 transition-all duration-200">
                    <td className="px-8 py-6 sticky left-0 z-10 bg-white group-hover:bg-slate-50 transition-colors shadow-[2px_0_5px_rgba(0,0,0,0.02)]">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black text-white shadow-md transition-transform group-hover:scale-105 ${badgeColor}`}>
                          {initials}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-black text-slate-800 truncate leading-tight">{member.name}</span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest truncate">{member.role}</span>
                        </div>
                      </div>
                    </td>
                    
                    {DAYS.map((day, i) => {
                      const date = currentWeek[i];
                      const isToday = date === todayStr;
                      const record = getRecord(member.id, date, day);
                      const statusStyle = getStatusStyles(record.status);
                      
                      return (
                        <td key={day} className={`px-4 py-4 align-top transition-all duration-300 ${isToday ? 'bg-indigo-50/20' : ''}`}>
                          <div className="flex flex-col gap-3">
                            <div className="relative group/status">
                              <select 
                                className={`w-full text-[10px] font-black px-3 py-2 rounded-xl border appearance-none cursor-pointer focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all ${statusStyle} shadow-sm group-hover/status:shadow-md`}
                                value={record.status} 
                                onChange={(e) => updateRecord({ ...record, status: e.target.value as AttendanceStatus })}
                              >
                                <option value="Office">🏢 OFFICE</option>
                                <option value="WFH">🏠 WFH</option>
                                <option value="Sick">🤒 SICK</option>
                                <option value="Holiday">🌴 HOLIDAY</option>
                                <option value="Part-time">⏳ PART-TIME</option>
                              </select>
                              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-40 group-hover/status:opacity-100 transition-opacity">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="relative group/well">
                                <select 
                                  className="w-full text-[10px] bg-slate-50/80 hover:bg-white border border-slate-100 hover:border-slate-200 rounded-lg py-1.5 pl-1.5 appearance-none cursor-pointer transition-all font-bold text-slate-600" 
                                  value={record.mood} 
                                  onChange={(e) => updateRecord({ ...record, mood: e.target.value as Mood })}
                                >
                                  <option value="Positive">😊</option>
                                  <option value="Neutral">😐</option>
                                  <option value="Stressed">😫</option>
                                </select>
                              </div>
                              <div className="relative">
                                <select 
                                  className={`w-full text-[10px] border border-transparent rounded-lg py-1.5 px-2 appearance-none cursor-pointer transition-all font-black uppercase tracking-tighter ${getWorkloadStyles(record.workload)}`}
                                  value={record.workload} 
                                  onChange={(e) => updateRecord({ ...record, workload: e.target.value as Workload })}
                                >
                                  <option value="Low">Low</option>
                                  <option value="Balanced">Good</option>
                                  <option value="High">High</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        </td>
                      );
                    })}

                    <td className="px-8 py-4 align-top">
                      <div className="relative group/note">
                        <div className="absolute -inset-0.5 bg-gradient-to-br from-indigo-500 to-slate-400 rounded-2xl opacity-0 group-hover/note:opacity-10 transition-opacity"></div>
                        <textarea 
                          className="relative w-full h-24 bg-slate-50/50 hover:bg-white border border-slate-100 hover:border-slate-200 focus:border-indigo-300 focus:bg-white rounded-xl p-3 text-xs font-medium text-slate-700 shadow-inner transition-all focus:outline-none focus:ring-4 focus:ring-indigo-500/5 resize-none placeholder:text-slate-300" 
                          placeholder="Add production notes or blocker details..."
                          value={memberNotes[member.id] || ''} 
                          onChange={(e) => setMemberNote(member.id, e.target.value)} 
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-6 items-center">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Global Key:</span>
          <div className="flex items-center gap-2">
             <div className="w-2.5 h-2.5 rounded-full bg-blue-500/20 border border-blue-500/40"></div>
             <span className="text-[10px] font-bold text-slate-500">In-Facility</span>
          </div>
          <div className="flex items-center gap-2">
             <div className="w-2.5 h-2.5 rounded-full bg-rose-500/20 border border-rose-500/40"></div>
             <span className="text-[10px] font-bold text-slate-500">Capacity Alert</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
             <span className="text-[10px] font-bold text-slate-400 italic leading-none">Last modified: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceMonitor;
