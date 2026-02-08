// Task type definitions

export interface Task {
  id: string;  // UUID from backend serializes as string
  title: string;
  description?: string;
  completed: boolean;
  user_id: string;  // UUID from backend serializes as string
  created_at: string;
  updated_at: string;
}