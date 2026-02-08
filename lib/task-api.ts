// API functions for task management operations

import { apiClient } from './api-client';
import type { Task } from '../types/task';

interface CreateTaskData {
  title: string;
  description?: string;
  completed: boolean;
}

interface UpdateTaskData {
  title?: string;
  description?: string;
  completed?: boolean;
}

// Get all tasks for the authenticated user
export const getAllTasks = async (token: string): Promise<Task[]> => {
  try {
    console.log('Fetching tasks with token:', token ? 'present' : 'missing');
    const response = await apiClient.get('/tasks/', token);
    console.log('Tasks API response:', response);

    // Helper function to ensure correct field mapping (UUIDs come as strings)
    const normalizeTaskFields = (task: any) => ({
      ...task,
      id: task.id,
      user_id: task.user_id,
      completed: task.is_completed ?? task.completed  // Handle different field names
    });

    // The response might come in different formats depending on the backend implementation
    // Try to access tasks from various possible formats
    if (Array.isArray(response.data)) {
      // If the response is directly an array of tasks
      console.log('Response is direct array with', response.data.length, 'tasks');
      return response.data.map(normalizeTaskFields);
    } else if (response.data && typeof response.data === 'object') {
      // If the response is an object, try to get tasks from common property names
      if (response.data.tasks && Array.isArray(response.data.tasks)) {
        console.log('Found tasks in response.data.tasks with', response.data.tasks.length, 'tasks');
        return response.data.tasks.map(normalizeTaskFields);
      } else if (response.data.items && Array.isArray(response.data.items)) {
        console.log('Found tasks in response.data.items with', response.data.items.length, 'tasks');
        return response.data.items.map(normalizeTaskFields);
      } else if (response.data.data && Array.isArray(response.data.data)) {
        console.log('Found tasks in response.data.data with', response.data.data.length, 'tasks');
        return response.data.data.map(normalizeTaskFields);
      } else {
        // If none of the common patterns match, return the whole response as array if possible
        console.warn('Unexpected response format from /tasks/', response.data);
        return [];
      }
    } else {
      console.warn('Response data is neither array nor object:', typeof response.data);
      return [];
    }
  } catch (error: any) {
    console.error('Error in getAllTasks:', error);
    throw new Error(error.message || 'Failed to fetch tasks');
  }
};

// Create a new task
export const createTask = async (taskData: CreateTaskData, token: string): Promise<Task> => {
  try {
    console.log('Creating task with data:', taskData);
    const response = await apiClient.post('/tasks/', taskData, token);
    console.log('Task creation response:', response);

    // Handle task response with string IDs
    const task = response.data.task || response.data;

    return {
      ...task,
      id: task.id,
      user_id: task.user_id,
      completed: task.is_completed ?? task.completed  // Handle different field names
    };
  } catch (error: any) {
    console.error('Error creating task:', error);
    throw new Error(error.message || 'Failed to create task');
  }
};

// Update an existing task
export const updateTask = async (taskId: string, taskData: UpdateTaskData, token: string): Promise<Task> => {
  try {
    console.log('Updating task ID:', taskId, 'Type:', typeof taskId);

    // Verify that taskId is provided
    if (!taskId) {
      throw new Error(`Invalid task ID: ${taskId}`);
    }

    const response = await apiClient.put(`/tasks/${taskId}/`, taskData, token);
    console.log('Update task response:', response);

    // Handle task response with string IDs
    const task = response.data.task || response.data;

    return {
      ...task,
      id: task.id,
      user_id: task.user_id,
      completed: task.is_completed ?? task.completed  // Handle different field names
    };
  } catch (error: any) {
    console.error('Error in updateTask:', error);
    throw new Error(error.message || 'Failed to update task');
  }
};

// Toggle task completion status
export const toggleTaskCompletion = async (taskId: string, token: string): Promise<Task> => {
  try {
    console.log('Toggling task completion for ID:', taskId, 'Type:', typeof taskId);

    // Verify that taskId is provided
    if (!taskId) {
      throw new Error(`Invalid task ID: ${taskId}`);
    }

    const response = await apiClient.patch(`/tasks/${taskId}/complete`, {}, token);
    console.log('Toggle completion response:', response);

    // Handle task response with string IDs
    const task = response.data.task || response.data;

    return {
      ...task,
      id: task.id,
      user_id: task.user_id,
      completed: task.is_completed ?? task.completed  // Handle different field names
    };
  } catch (error: any) {
    console.error('Error in toggleTaskCompletion:', error);
    throw new Error(error.message || 'Failed to update task');
  }
};

// Delete a task
export const deleteTask = async (taskId: string, token: string): Promise<void> => {
  try {
    console.log('Deleting task ID:', taskId, 'Type:', typeof taskId);

    // Verify that taskId is provided
    if (!taskId) {
      throw new Error(`Invalid task ID: ${taskId}`);
    }

    await apiClient.delete(`/tasks/${taskId}/`, token);
  } catch (error: any) {
    console.error('Error in deleteTask:', error);
    throw new Error(error.message || 'Failed to delete task');
  }
};

// Get a specific task by ID
export const getTaskById = async (taskId: string, token: string): Promise<Task> => {
  try {
    console.log('Getting task by ID:', taskId, 'Type:', typeof taskId);

    // Verify that taskId is provided
    if (!taskId) {
      throw new Error(`Invalid task ID: ${taskId}`);
    }

    const response = await apiClient.get(`/tasks/${taskId}/`, token);
    console.log('Get task by ID response:', response);

    // Handle task response with string IDs
    const task = response.data.task || response.data;

    return {
      ...task,
      id: task.id,
      user_id: task.user_id,
      completed: task.is_completed ?? task.completed  // Handle different field names
    };
  } catch (error: any) {
    console.error('Error in getTaskById:', error);
    throw new Error(error.message || 'Failed to fetch task');
  }
};