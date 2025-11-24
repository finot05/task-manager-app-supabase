"use client"

import type React from "react"
import { useState, useCallback } from "react"
import { useQuery, useMutation, useQueryClient } from "react-query"
import { TaskItem } from "./TaskItem"
import { fetchTasks, addTask, updateTask, deleteTask, type Task } from "@/lib/supabaseClient"
import { Plus, Loader2, CheckCircle2, AlertCircle, ListTodo, BarChart3 } from "lucide-react"

export const TaskList: React.FC = () => {
  const [inputValue, setInputValue] = useState("")
  const queryClient = useQueryClient()

  const {
    data: tasks = [],
    isLoading,
    error,
  } = useQuery<Task[], Error>("tasks", fetchTasks, {
    refetchInterval: 5000,
  })

  const addTaskMutation = useMutation(addTask, {
    onSuccess: () => {
      queryClient.invalidateQueries("tasks")
      setInputValue("")
    },
  })

  const updateTaskMutation = useMutation(
    ({ id, updates }: { id: string; updates: Partial<Task> }) => updateTask(id, updates),
    {
      onSuccess: () => {
        queryClient.invalidateQueries("tasks")
      },
    },
  )

  const deleteTaskMutation = useMutation(deleteTask, {
    onSuccess: () => {
      queryClient.invalidateQueries("tasks")
    },
  })

  const handleAddTask = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      if (inputValue.trim() === "") return

      addTaskMutation.mutate(inputValue)
    },
    [inputValue, addTaskMutation],
  )

  const handleToggleTask = useCallback(
    (id: string, completed: boolean) => {
      updateTaskMutation.mutate({ id, updates: { completed } })
    },
    [updateTaskMutation],
  )

  const handleDeleteTask = useCallback(
    (id: string) => {
      deleteTaskMutation.mutate(id)
    },
    [deleteTaskMutation],
  )

  const completedCount = tasks.filter((t) => t.completed).length
  const totalCount = tasks.length
  const completionPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <ListTodo className="text-primary-foreground" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">TaskFlow</h1>
              <p className="text-xs text-muted-foreground">Manage your tasks efficiently</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <BarChart3 size={18} />
            <span>
              {completedCount} of {totalCount} done
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground font-medium">Total Tasks</p>
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <ListTodo className="text-primary" size={16} />
              </div>
            </div>
            <p className="text-3xl font-bold text-foreground">{totalCount}</p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground font-medium">Completed</p>
              <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                <CheckCircle2 className="text-green-600" size={16} />
              </div>
            </div>
            <p className="text-3xl font-bold text-foreground">{completedCount}</p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground font-medium">Remaining</p>
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                <Plus className="text-accent" size={16} />
              </div>
            </div>
            <p className="text-3xl font-bold text-foreground">{totalCount - completedCount}</p>
          </div>
        </div>

        {/* Add Task Form */}
        <form onSubmit={handleAddTask} className="mb-8">
          <div className="flex gap-3">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Add a new task..."
              className="flex-1 px-4 py-3 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-foreground placeholder:text-muted-foreground"
              disabled={addTaskMutation.isLoading}
            />
            <button
              type="submit"
              disabled={addTaskMutation.isLoading || inputValue.trim() === ""}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6 py-3 rounded-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {addTaskMutation.isLoading ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20} />}
              Add Task
            </button>
          </div>
        </form>

        {/* Error State */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg flex items-center gap-3">
            <AlertCircle className="text-red-600 dark:text-red-400" size={20} />
            <p className="text-red-800 dark:text-red-300">
              Failed to load tasks. Please check your Supabase connection.
            </p>
          </div>
        )}

        {/* Tasks List */}
        <div className="space-y-3 mb-8">
          {isLoading && (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-primary" size={32} />
            </div>
          )}

          {!isLoading && tasks.length === 0 && (
            <div className="text-center py-16">
              <CheckCircle2 className="mx-auto text-muted mb-4" size={48} />
              <p className="text-muted-foreground text-lg">No tasks yet</p>
              <p className="text-muted-foreground text-sm">Create your first task to get started</p>
            </div>
          )}

          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggleTask}
              onDelete={handleDeleteTask}
              isLoading={updateTaskMutation.isLoading || deleteTaskMutation.isLoading}
            />
          ))}
        </div>

        {/* Progress Section */}
        {totalCount > 0 && (
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Progress</h3>
              <p className="text-sm font-bold text-primary">{Math.round(completionPercentage)}%</p>
            </div>
            <div className="w-full bg-secondary rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-primary to-accent h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              {completedCount} of {totalCount} tasks completed
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
