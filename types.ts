
export type TaskStatus = 'Open' | 'In Progress' | 'Completed' | 'Blocked';

export interface Project {
  id: string;
  name: string;
  color: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
}

export interface Task {
  id: string;
  description: string;
  ownerId: string;
  dueDate: string; // Format: DD-MM-YYYY
  projectId: string;
  status: TaskStatus;
  completedAt?: string; // Format: DD-MM-YYYY
  proposedChanges?: Partial<Omit<Task, 'id'>>;
  requiresApproval?: boolean;
}

export type GroupMode = 'owner' | 'project' | 'none' | 'review';

export interface GeminiResponse {
  summary: string;
  riskAssessment: string;
  suggestedActions: string[];
}

// Attendance Types
export type AttendanceStatus = 'Office' | 'WFH' | 'Sick' | 'Holiday' | 'Part-time';
export type Mood = 'Positive' | 'Neutral' | 'Stressed';
export type Workload = 'Low' | 'Balanced' | 'High';

export interface AttendanceRecord {
  memberId: string;
  date: string; // Format: DD-MM-YYYY
  status: AttendanceStatus;
  mood?: Mood;
  workload?: Workload;
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

export interface WeeklySchedule {
  memberId: string;
  days: Record<DayOfWeek, AttendanceStatus>;
}

export interface MemberNote {
  memberId: string;
  note: string;
}

export interface Announcement {
  id: string;
  text: string;
  color: 'yellow' | 'blue' | 'pink' | 'green';
  createdAt: string;
}
