'use client';

import React, { useRef } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { TaskList, type TaskListHandle } from '@/components/TaskList';
import { AddTaskForm } from '@/components/AddTaskForm';
import { useAuth } from '@/context/auth-context';

const TasksPage = () => {
  const { state, logout } = useAuth();
  const taskListRef = useRef<TaskListHandle>(null);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-zinc-50 dark:bg-black p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <header className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Tasks</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Welcome back, {state.user?.email}! Here are your tasks.
              </p>
            </div>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
            >
              Logout
            </button>
          </header>

          <main className="bg-white dark:bg-zinc-900 rounded-xl shadow-md p-6">
            <div className="mb-6">
              <AddTaskForm onTaskAdded={() => {
                // Refresh the task list using the ref
                if (taskListRef.current) {
                  taskListRef.current.refresh();
                }
              }} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Your Tasks</h2>
              <TaskList ref={taskListRef} />
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default TasksPage;