export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  avatarUrl?: string;
}

export interface Project {
  id: number;
  name: string;
  description: string;
  status: 'ACTIVE' | 'ON_HOLD' | 'COMPLETED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  ownerName: string;
  memberCount: number;
  taskCount: number;
  dueDate: string;
  createdAt: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  assigneeName?: string;
  projectName: string;
  projectId: number;
  dueDate: string;
  createdAt: string;
}

export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  reviewTasks: number;
  tasksByPriority: {
    low: number;
    medium: number;
    high: number;
  };
  projectsByStatus: {
    active: number;
    onHold: number;
    completed: number;
  };
  recentTasks: Task[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CreateProjectRequest {
  name: string;
  description: string;
  status: 'ACTIVE' | 'ON_HOLD' | 'COMPLETED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate: string;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  projectId: number;
  assigneeId?: number;
  dueDate: string;
}
