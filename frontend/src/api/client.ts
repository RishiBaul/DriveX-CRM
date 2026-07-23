import axios, { AxiosRequestConfig } from 'axios'
import { Customer, Note, Deal, Task, Timeline, PaginatedResponse, DashboardStats, Bike, StockItem, PhoneCall } from '../types'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export const customersApi = {
  list: (params?: Record<string, string | number>) => api.get<PaginatedResponse<Customer>>('/customers/', { params }),
  get: (id: string) => api.get<Customer>(`/customers/${id}`),
  create: (data: Partial<Customer>) => api.post<Customer>('/customers/', data),
  update: (id: string, data: Partial<Customer>, config?: AxiosRequestConfig) => api.put<Customer>(`/customers/${id}`, data, config),
  delete: (id: string) => api.delete(`/customers/${id}`),
  timeline: (id: string) => api.get<Timeline>(`/customers/${id}/timeline`),
  exportCsv: () => api.get('/customers/export/csv', { responseType: 'blob' }),
  importCsv: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post<{ imported: number; errors: string[] }>('/customers/import/csv', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
}

export const notesApi = {
  list: (customerId: string) => api.get<Note[]>(`/notes/${customerId}`),
  create: (customerId: string, data: { content: string; type?: string; user_id?: string }) => api.post<Note>(`/notes/${customerId}`, data),
  delete: (id: string) => api.delete(`/notes/${id}`),
}

export const aiApi = {
  followupEmail: (data: { customer_name: string; customer_company?: string; context?: string }) => api.post<{ subject: string; body: string }>('/ai/followup-email', data),
  summarizeNotes: (data: { notes: string[] }) => api.post<{ summary: string }>('/ai/summarize-notes', data),
  nextBestAction: (data: { customer_name: string; customer_status: string; recent_notes: string[] }) => api.post<{ action: string }>('/ai/next-best-action', data),
  meetingSummary: (data: { meeting_notes: string }) => api.post<{ summary: string }>('/ai/meeting-summary', data),
}

export const dealsApi = {
  list: (params?: Record<string, string | number>) => api.get<Deal[]>('/deals/', { params }),
  create: (data: Partial<Deal>) => api.post<Deal>('/deals/', data),
  update: (id: string, data: Partial<Deal>) => api.put<Deal>(`/deals/${id}`, data),
  delete: (id: string) => api.delete(`/deals/${id}`),
}

export const tasksApi = {
  list: (params?: Record<string, string | number>) => api.get<Task[]>('/tasks/', { params }),
  create: (data: Partial<Task>) => api.post<Task>('/tasks/', data),
  update: (id: string, data: Partial<Task>) => api.put<Task>(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
}

export const dashboardApi = {
  stats: () => api.get<DashboardStats>('/dashboard/stats'),
}

export const bikesApi = {
  list: (params?: Record<string, string | number>) => api.get<Bike[]>('/bikes/', { params }),
  brands: () => api.get<string[]>('/bikes/brands'),
}

export const stockApi = {
  list: (params?: Record<string, string | number>) => api.get<{ items: StockItem[]; total: number }>('/bikes/stock', { params }),
  create: (data: Partial<StockItem>) => api.post<StockItem>('/bikes/stock', data),
}

export default api
