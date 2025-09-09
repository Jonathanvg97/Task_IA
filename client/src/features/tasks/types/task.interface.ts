export enum Priority {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
}

export interface TaskInterface {
  id?: number;
  title: string;
  description: string;
  done: boolean;
  created_at: string;
  due_date: string | null;
  priority: Priority;
  user?: number;
}
