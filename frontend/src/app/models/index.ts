export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'EMPLOYEE';
}

export interface Project {
  id?: number;
  name: string;
  clientName: string;
  startDate: string; // ISO date string (YYYY-MM-DD)
  endDate: string; // ISO date string (YYYY-MM-DD)
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD';
}

export interface Task {
  id?: number;
  name: string;
  projectId: number;
  projectName?: string;
  assignedEmployeeId?: number;
  assignedEmployeeName?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
  dueDate: string; // ISO date string
  remarks?: string;
}

export interface ActivityLog {
  id: number;
  action: string;
  username: string;
  timestamp: string;
  details: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface AuthResponse {
  token: string;
  username: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'EMPLOYEE';
}
