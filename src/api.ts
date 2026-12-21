const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

export type ClientRecord = {
  id: number
  name: string
  company?: string
  role?: string
  email?: string
  phone?: string
  assignee?: string
  comment?: string
  closeDate?: string
  value?: number
  status?: string
  score?: number
  lastTouch?: string
}

export type TaskRecord = {
  id: number
  title: string
  clientId?: number
  client?: string
  status: string
  dueDate?: string
  date?: string
  priority?: string
  category?: string
  assignee?: string
  comment?: string
  done: boolean
}

export type DealRecord = {
  id: number
  clientId: number
  company: string
  stage: string
  amount: number
  closeDate?: string
  owner?: string
  comment?: string
  name?: string
  role?: string
  email?: string
  phone?: string
  score?: number
  priority?: string
  nextAction?: string
  lastTouch?: string
}

export type ApplicationRecord = {
  id: number
  clientId: number
  company: string
  stage: string
  score: number
  status: string
  amount: number
  comment?: string
  name?: string
  role?: string
  email?: string
  phone?: string
  assignee?: string
  closeDate?: string
  value?: number
  priority?: string
  nextAction?: string
  lastTouch?: string
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(body?.error || `API вернул ошибку ${response.status}`)
  }
  return body as T
}

const json = (body: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(body) })
const patch = (body: unknown): RequestInit => ({ method: 'PATCH', body: JSON.stringify(body) })

export const api = {
  health: () => request<{ status: string; database: string }>('/health'),
  getClients: () => request<ClientRecord[]>('/clients'),
  createClient: (body: Partial<ClientRecord> & Pick<ClientRecord, 'name'>) => request<ClientRecord>('/clients', json(body)),
  updateClient: (id: number, body: Partial<ClientRecord>) => request<ClientRecord>(`/clients/${id}`, patch(body)),
  deleteClient: (id: number) => request<{ message: string }>(`/clients/${id}`, { method: 'DELETE' }),

  getTasks: () => request<TaskRecord[]>('/tasks'),
  createTask: (body: Omit<Partial<TaskRecord>, 'id'> & Pick<TaskRecord, 'title'>) => request<TaskRecord>('/tasks', json(body)),
  updateTask: (id: number, body: Partial<TaskRecord>) => request<TaskRecord>(`/tasks/${id}`, patch(body)),
  deleteTask: (id: number) => request<{ message: string }>(`/tasks/${id}`, { method: 'DELETE' }),

  getDeals: () => request<DealRecord[]>('/deals'),
  createDeal: (body: Omit<Partial<DealRecord>, 'id'> & Pick<DealRecord, 'clientId' | 'company' | 'stage' | 'amount'>) => request<DealRecord>('/deals', json(body)),
  updateDeal: (id: number, body: Partial<DealRecord>) => request<DealRecord>(`/deals/${id}`, patch(body)),
  deleteDeal: (id: number) => request<{ message: string }>(`/deals/${id}`, { method: 'DELETE' }),

  getApplications: () => request<ApplicationRecord[]>('/applications'),
  createApplication: (body: Omit<Partial<ApplicationRecord>, 'id'> & Pick<ApplicationRecord, 'clientId' | 'company' | 'stage' | 'score' | 'amount'>) => request<ApplicationRecord>('/applications', json(body)),
  updateApplication: (id: number, body: Partial<ApplicationRecord>) => request<ApplicationRecord>(`/applications/${id}`, patch(body)),
  deleteApplication: (id: number) => request<{ message: string }>(`/applications/${id}`, { method: 'DELETE' }),
}
