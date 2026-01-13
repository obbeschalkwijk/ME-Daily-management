
import { Project, Task, TeamMember, WeeklySchedule, Announcement } from './types';

export const formatToDDMMYYYY = (date: Date) => {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}-${m}-${y}`;
};

const getRelativeDate = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatToDDMMYYYY(date);
};

export const PROJECTS: Project[] = [
  { id: 'p1', name: 'Line 4 Automation', color: '#3b82f6' },
  { id: 'p2', name: 'CNC-20 Refresh', color: '#f59e0b' },
  { id: 'p3', name: 'ISO Audit Prep', color: '#10b981' },
  { id: 'p4', name: 'Material Flow Optimization', color: '#8b5cf6' },
  { id: 'p5', name: 'Cyber-Physical Security', color: '#ef4444' },
  { id: 'p6', name: 'ERP Integration Phase 2', color: '#8b5cf6' },
  { id: 'p7', name: 'Additive Manufacturing Pilot', color: '#ec4899' },
  { id: 'p8', name: 'Supplier Quality Audit', color: '#06b6d4' },
  { id: 'p9', name: 'Tooling Life-cycle Mgmt', color: '#f97316' },
  { id: 'p10', name: 'Workplace 5S Standard', color: '#6366f1' },
];

export const INITIAL_TEAM: TeamMember[] = [
  { id: 'tm1', name: 'John Doe', role: 'Production Engineer' },
  { id: 'tm2', name: 'Sarah Smith', role: 'NC Programmer' },
  { id: 'tm3', name: 'Mike Ross', role: 'Quality Lead' },
  { id: 'tm4', name: 'Alex Wong', role: 'Maintenance Tech' },
  { id: 'tm5', name: 'Elena Rodriguez', role: 'Operations Manager' },
  { id: 'tm6', name: 'David Chen', role: 'Systems Architect' },
  { id: 'tm7', name: 'Priya Sharma', role: 'Automation Specialist' },
  { id: 'tm8', name: 'Lucas Petit', role: 'Mechanical Lead' },
  { id: 'tm9', name: 'Sofia Rossi', role: 'Process Optimization' },
  { id: 'tm10', name: 'Hans Mueller', role: 'Safety Compliance' },
  { id: 'tm11', name: 'Chloe Dubois', role: 'Inventory Control' },
  { id: 'tm12', name: 'Liam O\'Brien', role: 'Facility Maintenance' },
  { id: 'tm13', name: 'Yuki Tanaka', role: 'R&D Engineer' },
];

export const INITIAL_SCHEDULES: WeeklySchedule[] = INITIAL_TEAM.map(m => ({
  memberId: m.id,
  days: {
    'Monday': Math.random() > 0.8 ? 'WFH' : 'Office',
    'Tuesday': 'Office',
    'Wednesday': 'Office',
    'Thursday': Math.random() > 0.8 ? 'WFH' : 'Office',
    'Friday': Math.random() > 0.5 ? 'WFH' : 'Office'
  }
}));

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  { id: 'a1', text: "Critical: Line 4 sensor calibration scheduled for Saturday 06:00.", color: 'pink', createdAt: new Date().toISOString() },
  { id: 'a2', text: "Team dinner at The Forge next Thursday. Please confirm dietary requirements.", color: 'green', createdAt: new Date().toISOString() },
  { id: 'a3', text: "Remember to update your Q3 risk registers by COB Friday.", color: 'yellow', createdAt: new Date().toISOString() },
  { id: 'a4', text: "New CNC training module now available on the portal.", color: 'blue', createdAt: new Date().toISOString() },
  { id: 'a5', text: "Welcome Hans Mueller to the Safety Compliance team!", color: 'yellow', createdAt: new Date().toISOString() },
];

export const INITIAL_TASKS: Task[] = [
  // Project 1
  { id: 't1', description: 'Review sensor alignment - Station 3', ownerId: 'tm1', dueDate: getRelativeDate(-2), projectId: 'p1', status: 'Blocked' },
  { id: 't2', description: 'Procure replacement PLC units', ownerId: 'tm7', dueDate: getRelativeDate(3), projectId: 'p1', status: 'In Progress' },
  { id: 't3', description: 'Documentation for Station 4 wiring', ownerId: 'tm8', dueDate: getRelativeDate(40), projectId: 'p1', status: 'Open' },
  
  // Project 2
  { id: 't4', description: 'CNC-20 motor cooling test', ownerId: 'tm2', dueDate: getRelativeDate(-5), projectId: 'p2', status: 'Open' },
  { id: 't5', description: 'Lubrication schedule update', ownerId: 'tm4', dueDate: getRelativeDate(1), projectId: 'p2', status: 'In Progress' },
  { id: 't6', description: 'Full spindle replacement planning', ownerId: 'tm2', dueDate: getRelativeDate(45), projectId: 'p2', status: 'Open' },
  
  // Project 3
  { id: 't7', description: 'Upload ISO document v2.4', ownerId: 'tm3', dueDate: getRelativeDate(-1), projectId: 'p3', status: 'Blocked' },
  { id: 't8', description: 'Internal audit dry-run Station 1-10', ownerId: 'tm5', dueDate: getRelativeDate(5), projectId: 'p3', status: 'In Progress' },
  { id: 't9', description: 'Final compliance certification', ownerId: 'tm10', dueDate: getRelativeDate(60), projectId: 'p3', status: 'Open' },

  // Project 4
  { id: 't10', description: 'AGV path mapping optimization', ownerId: 'tm9', dueDate: getRelativeDate(-3), projectId: 'p4', status: 'Open' },
  { id: 't11', description: 'Bin location labeling overhaul', ownerId: 'tm11', dueDate: getRelativeDate(2), projectId: 'p4', status: 'In Progress' },
  { id: 't12', description: 'New racking system installation', ownerId: 'tm12', dueDate: getRelativeDate(35), projectId: 'p4', status: 'Open' },

  // Project 5
  { id: 't13', description: 'Patch firmware for controller 09', ownerId: 'tm6', dueDate: getRelativeDate(0), projectId: 'p5', status: 'In Progress' },
  { id: 't14', description: 'Audit firewall logs - May', ownerId: 'tm6', dueDate: getRelativeDate(-10), projectId: 'p5', status: 'Blocked' },
  { id: 't15', description: 'Penetration test external access', ownerId: 'tm13', dueDate: getRelativeDate(50), projectId: 'p5', status: 'Open' },

  // Project 6
  { id: 't16', description: 'Map inventory API endpoints', ownerId: 'tm6', dueDate: getRelativeDate(4), projectId: 'p6', status: 'In Progress' },
  { id: 't17', description: 'Data migration script validation', ownerId: 'tm11', dueDate: getRelativeDate(-4), projectId: 'p6', status: 'Open' },
  { id: 't18', description: 'UAT for purchasing module', ownerId: 'tm5', dueDate: getRelativeDate(38), projectId: 'p6', status: 'Open' },

  // Project 7
  { id: 't19', description: 'Calibration of Resin printer A', ownerId: 'tm13', dueDate: getRelativeDate(-8), projectId: 'p7', status: 'Blocked' },
  { id: 't20', description: 'Print prototype batch #4', ownerId: 'tm13', dueDate: getRelativeDate(1), projectId: 'p7', status: 'In Progress' },
  { id: 't21', description: 'Material durability report', ownerId: 'tm9', dueDate: getRelativeDate(42), projectId: 'p7', status: 'Open' },

  // Project 8
  { id: 't22', description: 'Vnd-201 response review', ownerId: 'tm3', dueDate: getRelativeDate(6), projectId: 'p8', status: 'Open' },
  { id: 't23', description: 'Schedule on-site with PrecisionSteel', ownerId: 'tm8', dueDate: getRelativeDate(-2), projectId: 'p8', status: 'Open' },
  { id: 't24', description: 'Audit report submission', ownerId: 'tm3', dueDate: getRelativeDate(32), projectId: 'p8', status: 'Open' },

  // Project 9
  { id: 't25', description: 'Scrap rate analysis - Boring tools', ownerId: 'tm9', dueDate: getRelativeDate(2), projectId: 'p9', status: 'In Progress' },
  { id: 't26', description: 'Vendor meeting - Sandvik tooling', ownerId: 'tm4', dueDate: getRelativeDate(-1), projectId: 'p9', status: 'Blocked' },
  { id: 't27', description: 'RFID tag implementation phase 1', ownerId: 'tm7', dueDate: getRelativeDate(55), projectId: 'p9', status: 'Open' },

  // Project 10
  { id: 't28', description: 'Zone A shadow board installation', ownerId: 'tm12', dueDate: getRelativeDate(-12), projectId: 'p10', status: 'Open' },
  { id: 't29', description: 'Clean-up event day planning', ownerId: 'tm5', dueDate: getRelativeDate(3), projectId: 'p10', status: 'In Progress' },
  { id: 't30', description: 'Quarterly 5S score audit', ownerId: 'tm10', dueDate: getRelativeDate(31), projectId: 'p10', status: 'Open' },
  
  // Mixed assignments for more density
  { id: 't31', description: 'Emergency hydraulic check - Line 1', ownerId: 'tm12', dueDate: getRelativeDate(-1), projectId: 'p1', status: 'Blocked' },
  { id: 't32', description: 'Update H&S signage - Zone B', ownerId: 'tm10', dueDate: getRelativeDate(0), projectId: 'p10', status: 'In Progress' },
  { id: 't33', description: 'Final CAD review - Project X', ownerId: 'tm8', dueDate: getRelativeDate(2), projectId: 'p7', status: 'Open' },
];
