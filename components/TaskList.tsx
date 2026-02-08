'use client';

import React, { useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { TaskItem } from './TaskItem';
import { useAuth } from '@/context/auth-context';
import { getAllTasks } from '@/lib/task-api';
import type { Task } from '@/types/task';

export interface TaskListHandle {
  refresh: () => void;
}

const TaskListComponent = forwardRef<TaskListHandle, {}>((_, ref) => {
  const { state } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true); // Explicitly type as boolean
  const [error, setError] = useState<string | null>(null);

  // Fetch tasks when component mounts and when auth state changes
  useEffect(() => {
    console.log('TaskList mounted or auth state changed, token present:', !!state.token);
    if (state.token) {
      fetchTasks();
    } else {
      // If no token, set loading to false and clear tasks
      setLoading(false);
      setTasks([]);
    }
  }, [state.token]);

  const fetchTasks = async () => {
    console.log('fetchTasks called, token present:', !!state.token);
    if (!state.token) {
      setError('No authentication token available');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      console.log('About to call getAllTasks');

      const tasksData = await getAllTasks(state.token);
      console.log('Received tasks data:', tasksData);
      setTasks(tasksData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch tasks');
      console.error('Error fetching tasks:', err);
    } finally {
      console.log('Setting loading to false');
      setLoading(false);
    }
  };

  useImperativeHandle(ref, () => ({
    refresh: fetchTasks
  }), [state.token, fetchTasks]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 text-red-700">
        Error: {error}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">No tasks yet. Add a new task to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onUpdate={fetchTasks}
        />
      ))}
    </div>
  );
});

export const TaskList = TaskListComponent;
export default TaskListComponent;