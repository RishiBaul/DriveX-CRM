export interface CustomerFields {
  address?: string
  interested_model?: string
  quoted_price?: number
  customer_asking_price?: number
  is_custom_request?: boolean
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string | null
  company: string | null
  status: string
  fields: CustomerFields | null
  assigned_to: string | null
  assigned_to_name: string | null
  stage: string | null
  is_lead: boolean
  notes_count: number
  created_at: string
  updated_at: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface Note {
  id: string
  customer_id: string
  content: string
  type: string
  created_at: string
  user_name: string
}

export interface Deal {
  id: string
  customer_id: string
  title: string
  value: number
  stage: string
  probability: number
  customer_name: string
}

export interface Task {
  id: string
  customer_id: string | null
  title: string
  description: string | null
  status: string
  priority: string
  due_date: string | null
  created_at: string
  customer_name: string
}

export interface User {
  id: string
  username: string
  email: string
  role: string
  phone: string | null
  is_active: boolean
}

export interface Bike {
  id: string
  brand: string
  model: string
  year: number | null
  price: number
}

export interface StockItem {
  id: string
  bike_id: string
  vin: string | null
  registration: string | null
  price: number
  min_price: number
  max_price: number
  status: string
  condition: string
  km_driven: number
  owner_number: string
  color: string | null
  notes: string | null
  created_at: string
  bike_brand: string
  bike_model: string
}

export interface PhoneCall {
  id: string
  customer_id: string | null
  user_id: string
  caller_number: string
  receiver_number: string
  direction: string
  duration: number
  recording_url: string | null
  status: string
  created_at: string
  customer_name: string
  user_name: string
}

export interface ActivityLog {
  id: string
  customer_id: string
  action: string
  description: string | null
  created_at: string
}

export interface DashboardStats {
  total_customers: number
  active_customers: number
  total_notes: number
  total_deals: number
  deals_value: number
  tasks_pending: number
  deals_by_stage: { stage: string; count: number; value: number }[]
  recent_activity: { customer_name: string; action: string; description: string | null; created_at: string }[]
}

export interface TimelineEvent {
  id: string
  action: string
  description: string
  created_at: string
}

export interface Timeline {
  customer_id: string
  customer_name: string
  events: TimelineEvent[]
  notes: Note[]
}
