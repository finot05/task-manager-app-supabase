"use client"

import type React from "react"
import { Trash2, CheckCircle2, Circle, GripVertical } from "lucide-react"
import type { Task } from "@/lib/supabaseClient"

interface TaskItemProps {
  task: Task
  onToggle: (id: string, completed: boolean) => void
  onDelete: (id: string) => void
  isLoading: boolean
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete, isLoading }) => {
  return (
    <div className="flex items-center gap-3 p-4 bg-card border border-border rounded-lg hover:border-primary/50 hover:shadow-md transition-all group">
      {/* Grip */}
      <div className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical size={18} />
      </div>

      {/* Checkbox */}
      <button
        onClick={() => onToggle(task.id, !task.completed)}
        disabled={isLoading}
        className="flex-shrink-0 text-primary hover:text-primary/80 disabled:opacity-50 transition-colors"
        aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
      >
        {task.completed ? <CheckCircle2 size={24} className="text-green-600" /> : <Circle size={24} />}
      </button>

      {/* Title */}
      <span
        className={`flex-1 text-base transition-all ${
          task.completed ? "line-through text-muted-foreground" : "text-foreground"
        }`}
      >
        {task.title}
      </span>

      {/* Delete */}
      <button
        onClick={() => onDelete(task.id)}
        disabled={isLoading}
        className="flex-shrink-0 text-muted-foreground hover:text-destructive disabled:opacity-50 opacity-0 group-hover:opacity-100 transition-all"
        aria-label="Delete task"
      >
        <Trash2 size={20} />
      </button>
    </div>
  )
}
