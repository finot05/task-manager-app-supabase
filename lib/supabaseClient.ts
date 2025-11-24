import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

const isDemoMode = !supabaseUrl || !supabaseAnonKey

if (isDemoMode) {
  console.log(
    "Running in demo mode. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment variables to use real Supabase.",
  )
}

// Initialize Supabase client with fallback for demo mode
export const supabase = !isDemoMode ? createClient(supabaseUrl, supabaseAnonKey) : ({} as any)

// Task type definition
export interface Task {
  id: string
  title: string
  completed: boolean
  created_at: string
  updated_at: string
}

// Demo data for preview mode
const demoTasks: Task[] = [
  {
    id: "1",
    title: "Build Task Manager App",
    completed: true,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "2",
    title: "Integrate with Supabase",
    completed: true,
    created_at: new Date(Date.now() - 43200000).toISOString(),
    updated_at: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: "3",
    title: "Add React Query for state management",
    completed: false,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
  },
]

let mockTasksData = [...demoTasks]

export const fetchTasks = async (): Promise<Task[]> => {
  if (isDemoMode) {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300))
    return mockTasksData
  }

  try {
    const { data, error } = await supabase.from("tasks").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching tasks:", error)
      return []
    }
    return (data as Task[]) || []
  } catch (err) {
    console.error("Fetch tasks error:", err)
    return []
  }
}

export const addTask = async (title: string): Promise<Task | null> => {
  if (isDemoMode) {
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockTasksData.unshift(newTask)
    return newTask
  }

  try {
    const { data, error } = await supabase
      .from("tasks")
      .insert([{ title, completed: false }])
      .select()

    if (error) {
      console.error("Error adding task:", error)
      return null
    }
    return (data?.[0] as Task) || null
  } catch (err) {
    console.error("Add task error:", err)
    return null
  }
}

export const updateTask = async (id: string, updates: Partial<Task>): Promise<Task | null> => {
  if (isDemoMode) {
    const index = mockTasksData.findIndex((t) => t.id === id)
    if (index > -1) {
      mockTasksData[index] = {
        ...mockTasksData[index],
        ...updates,
        updated_at: new Date().toISOString(),
      }
      return mockTasksData[index]
    }
    return null
  }

  try {
    const { data, error } = await supabase.from("tasks").update(updates).eq("id", id).select()

    if (error) {
      console.error("Error updating task:", error)
      return null
    }
    return (data?.[0] as Task) || null
  } catch (err) {
    console.error("Update task error:", err)
    return null
  }
}

export const deleteTask = async (id: string): Promise<boolean> => {
  if (isDemoMode) {
    mockTasksData = mockTasksData.filter((t) => t.id !== id)
    return true
  }

  try {
    const { error } = await supabase.from("tasks").delete().eq("id", id)

    if (error) {
      console.error("Error deleting task:", error)
      return false
    }
    return true
  } catch (err) {
    console.error("Delete task error:", err)
    return false
  }
}
