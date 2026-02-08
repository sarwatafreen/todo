'use client';

import React, { useState } from 'react';
import { updateTask, deleteTask, toggleTaskCompletion } from '@/lib/task-api';
import { useAuth } from '@/context/auth-context';
import type { Task } from '@/types/task';
import { sanitizeInput } from '@/utils/sanitizer';

interface TaskItemProps {
  task: Task;
  onUpdate: () => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onUpdate }) => {
  const { state } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleToggleComplete = async () => {
    if (!state.token) return;

    console.log('handleToggleComplete called with task ID:', task.id, 'Type:', typeof task.id, 'Value:', task.id);

    // Verify that task ID is provided
    if (!task.id) {
      setError('Invalid task ID');
      console.error('Invalid task ID:', task.id);
      return;
    }

    setLoading(true);
    try {
      await toggleTaskCompletion(task.id, state.token);
      onUpdate();
    } catch (err: any) {
      setError(err.message || 'Failed to update task');
      console.error('Error updating task:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!state.token) return;

    setLoading(true);
    try {
      // Sanitize inputs before sending to the backend
      const sanitizedTitle = sanitizeInput(editTitle);
      const sanitizedDescription = sanitizeInput(editDescription);

      await updateTask(task.id, {
        title: sanitizedTitle,
        description: sanitizedDescription
      }, state.token);
      setIsEditing(false);
      onUpdate();
    } catch (err: any) {
      setError(err.message || 'Failed to update task');
      console.error('Error updating task:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!state.token) return;

    if (window.confirm('Are you sure you want to delete this task?')) {
      setLoading(true);
      try {
        await deleteTask(task.id, state.token);
        onUpdate();
      } catch (err: any) {
        setError(err.message || 'Failed to delete task');
        console.error('Error deleting task:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className={`border rounded-lg p-4 transition-all duration-200 ${
      task.completed
        ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
        : 'bg-white border-gray-200 dark:bg-zinc-800 dark:border-zinc-700'
    }`}>
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-2 mb-3 text-red-700 text-sm">
          {error}
        </div>
      )}

      {isEditing ? (
        <div className="space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-zinc-700 dark:border-gray-600 dark:text-white"
            placeholder="Task title"
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className="w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-zinc-700 dark:border-gray-600 dark:text-white"
            placeholder="Task description (optional)"
            rows={2}
          />
          <div className="flex space-x-2">
            <button
              onClick={handleEdit}
              disabled={loading}
              className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              Save
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setEditTitle(task.title);
                setEditDescription(task.description || '');
              }}
              disabled={loading}
              className="px-3 py-1 bg-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={handleToggleComplete}
            disabled={loading}
            className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
          />
          <div className="flex-1 min-w-0">
            <h3 className={`text-lg font-medium ${
              task.completed
                ? 'text-gray-500 line-through dark:text-gray-500'
                : 'text-gray-900 dark:text-white'
            }`}>
              {task.title}
            </h3>
            {task.description && (
              <p className={`mt-1 text-sm ${
                task.completed
                  ? 'text-gray-400 dark:text-gray-600'
                  : 'text-gray-600 dark:text-gray-400'
              }`}>
                {task.description}
              </p>
            )}
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-500">
              Created: {new Date(task.created_at).toLocaleDateString()}
              {task.updated_at !== task.created_at && (
                <> • Updated: {new Date(task.updated_at).toLocaleDateString()}</>
              )}
            </div>
          </div>
          <div className="flex space-x-1">
            <button
              onClick={() => setIsEditing(true)}
              disabled={loading}
              className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/50 disabled:opacity-50"
              title="Edit task"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="p-2 text-gray-500 hover:text-red-600 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 disabled:opacity-50"
              title="Delete task"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};