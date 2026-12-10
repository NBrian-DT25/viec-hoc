import { getSupabase } from "./supabase";

export type Task = { id: number; title: string; done: boolean; due_at: string | null };

const COLUMNS = "id, title, done, due_at";

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await getSupabase()
    .from("tasks")
    .select(COLUMNS)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Task[];
}

export async function createTask(title: string, dueAt: string | null): Promise<Task> {
  // user_id được điền tự động bằng auth.uid() ở phía database
  const { data, error } = await getSupabase()
    .from("tasks")
    .insert({ title, due_at: dueAt })
    .select(COLUMNS)
    .single();
  if (error) throw error;
  return data as Task;
}

export async function updateTask(id: number, patch: Partial<Omit<Task, "id">>): Promise<void> {
  const { error } = await getSupabase().from("tasks").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteTask(id: number): Promise<void> {
  const { error } = await getSupabase().from("tasks").delete().eq("id", id);
  if (error) throw error;
}
