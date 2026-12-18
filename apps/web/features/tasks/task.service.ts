import { API_ENDPOINTS } from "@/constants/api";
import { apiClient } from "@/lib/apiClient";
import type { Task, TaskFormValues, TaskListResponse, TaskStatus } from "./task.types";

const taskUrl = (id: string) => `${API_ENDPOINTS.TASKS}/${encodeURIComponent(id)}`;

export const getTasks = async (signal?: AbortSignal) => {
  const { data } = await apiClient.get<TaskListResponse>(API_ENDPOINTS.TASKS, { signal });
  return data;
};

export const getTask = async (id: string, signal?: AbortSignal) => {
  const { data } = await apiClient.get<Task>(taskUrl(id), { signal });
  return data;
};

export const createTask = async (values: TaskFormValues) => {
  const { data } = await apiClient.post<Task>(API_ENDPOINTS.TASKS, values);
  return data;
};

export const updateTask = async (id: string, values: TaskFormValues) => {
  const { data } = await apiClient.patch<Task>(taskUrl(id), values);
  return data;
};

// Sends status only, so moving a card on the board can't overwrite a title edited elsewhere.
export const updateTaskStatus = async (id: string, status: TaskStatus) => {
  const { data } = await apiClient.patch<Task>(taskUrl(id), { status });
  return data;
};

export const deleteTask =async (id: string) => {
  await apiClient.delete(taskUrl(id));
};
