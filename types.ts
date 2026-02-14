
export enum UserRole {
  ADMIN = 'ADMIN',
  VOLUNTEER = 'VOLUNTEER', // برگزارکننده / خادم
  PARTICIPANT = 'PARTICIPANT' // شرکت‌کننده / نمازگزار
}

export type ProgramCategory = 'occasion' | 'regular' | 'course';

export interface TaskAssignment {
  user: string;
  durationMinutes: number;
  scheduledTime: string; 
  shiftNumber: number;
}

export interface Attendance {
  user: string;
  date: string;
}

export interface TaskHistoryEntry {
  type: 'created' | 'volunteered' | 'unvolunteered' | 'completed' | 'uncompleted' | 'rescheduled';
  user: string;
  timestamp: string;
}

export interface SubTask {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  assignments: TaskAssignment[]; 
  reminder?: string;
  totalMinutesRequired: number; 
  history: TaskHistoryEntry[];
  startDate?: string; 
  endDate?: string; 
}

export interface Program {
  id: string;
  title: string;
  description: string;
  date: string; 
  endDate?: string; 
  time: string; 
  subTasks: SubTask[];
  mosqueId: string;
  category: ProgramCategory;
  daysOfWeek?: number[];
  attendees: Attendance[]; // لیست شرکت‌کنندگان
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  type: 'news' | 'event' | 'urgent';
}

export interface MosqueMember {
  name: string;
  role: UserRole;
}

export interface Mosque {
  id: string;
  name: string;
  city: string;
  image: string;
  adminPassword?: string;
  members: MosqueMember[];
  announcements?: Announcement[];
  coordinates?: { lat: number; lng: number };
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
