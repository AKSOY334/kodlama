export interface User {
  userId: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  token: string;
}

export interface Attachment {
  id: number;
  originalName: string;
  filename: string;
  size: number;
  mimetype: string;
  createdAt: string;
  uploaderName?: string;
}

export interface Task {
  id: number;
  userId: number;
  title: string;
  description: string | null;
  category: string;
  status: 'pending' | 'in-progress' | 'completed';
  dueDate: string | null;
  dueTime: string | null;
  createdAt: string;
  updatedAt: string;
  attachments?: Attachment[]; // Optional array for UI convenience
  userName?: string; // For Admin view
}

export interface TaskStats {
  totalTasks: number;
  byCategory: Record<string, number>;
  byStatus: Record<string, number>;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}
