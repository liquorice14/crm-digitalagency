import { Fragment, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  Filter,
  Flag,
  FolderKanban,
  Grid2X2,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  Mail,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react'
import { api, ApplicationRecord, ClientRecord, DealRecord, TaskRecord } from './api'
import './styles.css'

type Page = 'Dashboard' | 'Leads' | 'Clients' | 'Deals' | 'Tasks' | 'Reports' | 'Settings'
type LeadStatus = 'New' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Won'
type LeadFilter = 'all' | 'open' | 'high'
type TaskFilter = 'all' | 'open' | 'done'
type ModalMode = 'lead' | 'client' | 'deal' | 'task'
type PeriodFilter = 'today' | '7d' | '30d' | 'all' | 'custom'

const pageLabel: Record<Page, string> = {
  Dashboard: 'Дашборд',
  Leads: 'Заявки',
  Clients: 'Клиенты',
  Deals: 'Сделки',
  Tasks: 'Задачи',
  Reports: 'Отчёты',
  Settings: 'Настройки',
}

const statusLabel = (status: LeadStatus) => ({ New: 'Новая', Qualified: 'Квалификация', Proposal: 'Предложение', Negotiation: 'Переговоры', Won: 'Успешно' })[status]
const priorityLabel = (priority: Task['priority']) => ({ High: 'Высокий', Medium: 'Средний', Low: 'Низкий' })[priority]
const periodLabel = (period: PeriodFilter, selectedDate?: string) => period === 'custom' && selectedDate ? new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${selectedDate}T12:00:00`)) : ({ today: 'Сегодня', '7d': 'Последние 7 дней', '30d': 'Последние 30 дней', all: 'За весь период', custom: 'Выбранный день' })[period]
const formatDate = (value: string) => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T12:00:00`))
const formatTaskDate = (value?: string) => {
  if (!value) return 'Без даты'
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDate(value)
  return value
}

type Lead = {
  id: number
  name: string
  company: string
  role: string
  email: string
  phone?: string
  assignee: string
  closeDate: string
  comment?: string
  value: number
  status: LeadStatus
  score: number
  lastTouch: string
  color: string
  initials: string
  nextAction: string
  priority: 'High' | 'Medium' | 'Low'
}

type Task = {
  id: number
  title: string
  client: string
  date: string
  dueDate?: string
  priority: 'High' | 'Medium' | 'Low'
  category: 'Звонок' | 'Письмо' | 'Встреча' | 'Другое'
  assignee: string
  comment?: string
  done: boolean
}

type Workspace = {
  id: string
  name: string
  description: string
  initials: string
}

const initialWorkspaces: Workspace[] = [
  { id: 'qazaq-digital', name: 'Qazaq Digital', description: 'Текущее пространство', initials: 'A' },
]

const initialLeads: Lead[] = [
  { id: 1, name: 'Алия Сапарова', company: 'Qazaq Digital', role: 'Менеджер по закупкам', email: 'aliya@qazaqdigital.kz', phone: '+7 (701) 555-12-34', assignee: 'Алия Касымова', closeDate: '2026-12-02', comment: 'Уточнить цели проекта на первом звонке.', value: 5000000, status: 'Qualified', score: 90, lastTouch: 'Сегодня, 09:20', color: '#d6ef76', initials: 'АС', nextAction: 'Первый звонок клиенту', priority: 'High' },
  { id: 2, name: 'Данияр Ахметов', company: 'Nomad Growth', role: 'Директор по маркетингу', email: 'daniyar@nomadgrowth.kz', phone: '+7 (705) 222-48-11', assignee: 'Алия Касымова', closeDate: '2026-12-03', comment: 'Добавить расчёт по рекламным каналам.', value: 3200000, status: 'Proposal', score: 85, lastTouch: 'Вчера', color: '#a7e5d8', initials: 'ДА', nextAction: 'Отправить предложение', priority: 'High' },
  { id: 3, name: 'Айгерим Нурланова', company: 'Alatau Finance', role: 'Генеральный директор', email: 'aigerim@alatau.finance', phone: '+7 (707) 333-09-87', assignee: 'Мадина Омарова', closeDate: '2026-12-04', comment: 'Проверить бюджет и состав команды со стороны клиента.', value: 2400000, status: 'Negotiation', score: 76, lastTouch: '27 ноября', color: '#d7c4e9', initials: 'АН', nextAction: 'Проверить бюджет', priority: 'Medium' },
  { id: 4, name: 'Ержан Төлеген', company: 'Steppe Health', role: 'Руководитель роста', email: 'erzhan@steppehealth.kz', phone: '+7 (747) 444-20-16', assignee: 'Ермек Сейдахмет', closeDate: '2026-12-05', value: 1800000, status: 'New', score: 68, lastTouch: '26 ноября', color: '#f5b7b2', initials: 'ЕТ', nextAction: 'Квалифицировать заявку', priority: 'Medium' },
  { id: 5, name: 'Тимур Исаев', company: 'Orda Group', role: 'Генеральный директор', email: 'timur@orda.group', phone: '+7 (702) 555-67-90', assignee: 'Данияр Ахметов', closeDate: '2026-12-06', comment: 'Передать в сопровождение после подключения.', value: 1200000, status: 'Won', score: 95, lastTouch: '24 ноября', color: '#cde5f3', initials: 'ТИ', nextAction: 'Начать подключение', priority: 'Low' },
]

const teamMembers = ['Алия Касымова', 'Мадина Омарова', 'Ермек Сейдахмет', 'Данияр Ахметов']

const statusMap: Record<string, LeadStatus> = {
  New: 'New',
  Qualified: 'Qualified',
  Proposal: 'Proposal',
  Negotiation: 'Negotiation',
  Won: 'Won',
  Новая: 'New',
  Квалификация: 'Qualified',
  Предложение: 'Proposal',
  Переговоры: 'Negotiation',
  Успешно: 'Won',
}
const statusFromApi = (value?: string): LeadStatus => statusMap[value || 'New'] || 'New'

const makeInitials = (name: string) => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()

const clientToLead = (client: ClientRecord): Lead => ({
  id: client.id,
  name: client.name,
  company: client.company || 'Компания не указана',
  role: client.role || 'Клиент',
  email: client.email || 'hello@company.kz',
  phone: client.phone,
  assignee: client.assignee || teamMembers[0],
  closeDate: client.closeDate || '2026-12-15',
  comment: client.comment,
  value: client.value || 0,
  status: statusFromApi(client.status || 'Won'),
  score: client.score ?? 80,
  lastTouch: client.lastTouch || 'Нет контакта',
  color: '#d6ef76',
  initials: makeInitials(client.name),
  nextAction: 'Продолжить сопровождение',
  priority: 'Medium',
})

const applicationToLead = (application: ApplicationRecord, clients: Lead[] = []): Lead => {
  const client = clients.find((item) => item.id === application.clientId)
  const name = application.name || client?.name || `Заявка №${application.id}`
  return {
  id: application.id,
  name,
  company: application.company,
  role: application.role || client?.role || 'Новый контакт',
  email: application.email || client?.email || 'hello@company.kz',
  phone: application.phone || client?.phone,
  assignee: application.assignee || client?.assignee || teamMembers[0],
  closeDate: application.closeDate || '2026-12-15',
  comment: application.comment,
  value: application.value ?? application.amount,
  status: statusFromApi(application.stage || application.status),
  score: application.score,
  lastTouch: application.lastTouch || 'Нет контакта',
  color: '#f3d9a4',
  initials: makeInitials(name),
  nextAction: application.nextAction || 'Квалифицировать заявку',
  priority: application.priority === 'High' ? 'High' : application.score >= 85 ? 'High' : application.score < 70 ? 'Low' : 'Medium',
  }
}

const dealToLead = (deal: DealRecord, clients: Lead[] = []): Lead => {
  const client = clients.find((item) => item.id === deal.clientId)
  const name = deal.name || client?.name || `Сделка №${deal.id}`
  return {
  id: deal.id,
  name,
  company: deal.company,
  role: deal.role || client?.role || 'Контакт сделки',
  email: deal.email || client?.email || 'hello@company.kz',
  phone: deal.phone || client?.phone,
  assignee: deal.owner || client?.assignee || teamMembers[0],
  closeDate: deal.closeDate || '2026-12-15',
  comment: deal.comment,
  value: deal.amount,
  status: statusFromApi(deal.stage),
  score: deal.score ?? 80,
  lastTouch: deal.lastTouch || 'Нет контакта',
  color: '#a7e5d8',
  initials: makeInitials(name),
  nextAction: deal.nextAction || 'Подготовить следующий шаг',
  priority: deal.priority === 'High' ? 'High' : 'Medium',
  }
}

const taskToUiTask = (task: TaskRecord, clients: Lead[]): Task => ({
  id: task.id,
  title: task.title,
  client: task.client || clients.find((client) => client.id === task.clientId)?.name || 'Клиент не указан',
  date: task.dueDate ? formatTaskDate(task.dueDate) : task.date || 'Без даты',
  dueDate: task.dueDate,
  priority: task.priority === 'High' || task.priority === 'Low' ? task.priority : 'Medium',
  category: task.category === 'Звонок' || task.category === 'Письмо' || task.category === 'Встреча' ? task.category : 'Другое',
  assignee: task.assignee || teamMembers[0],
  comment: task.comment,
  done: Boolean(task.done || task.status === 'Выполнена'),
})

const initialTasks: Task[] = [
  { id: 1, title: 'Первый звонок клиенту', client: 'Алия Сапарова', date: 'Сегодня · 15:00', priority: 'High', category: 'Звонок', assignee: 'Алия Касымова', comment: 'Познакомиться и уточнить цели проекта.', done: false },
  { id: 2, title: 'Отправить обновлённое предложение', client: 'Данияр Ахметов', date: '30 ноября · 10:30', priority: 'High', category: 'Письмо', assignee: 'Мадина Омарова', comment: 'Добавить расчёт по рекламным каналам.', done: false },
  { id: 3, title: 'Проверить объём проекта', client: 'Айгерим Нурланова', date: '2 декабря · 13:00', priority: 'Medium', category: 'Встреча', assignee: 'Алия Касымова', comment: 'Подготовить вопросы по срокам и бюджету.', done: false },
  { id: 4, title: 'Обновить заметки в CRM', client: 'Ержан Төлеген', date: '4 декабря · 09:00', priority: 'Low', category: 'Другое', assignee: 'Ермек Сейдахмет', done: true },
]

type ReportWeek = {
  id: string
  label: string
  range: string
  revenue: number
  wonDeals: number
  opportunities: number
  conversion: number
  avgDeal: number
  note: string
}

type ReportMonth = {
  id: string
  label: string
  revenue: number
  wonDeals: number
  opportunities: number
  conversion: number
  avgDeal: number
  weeks: ReportWeek[]
}

type ReportRange = '30d' | '6m' | 'all'

const reportPeriods: ReportMonth[] = [
  { id: '2026-07', label: 'Июль 2026', revenue: 2800000, wonDeals: 2, opportunities: 8, conversion: 25, avgDeal: 1400000, weeks: [
    { id: '2026-07-w1', label: '1 неделя', range: '1–7 июля', revenue: 550000, wonDeals: 0, opportunities: 2, conversion: 0, avgDeal: 0, note: 'Новые обращения и первичная квалификация.' },
    { id: '2026-07-w2', label: '2 неделя', range: '8–14 июля', revenue: 680000, wonDeals: 1, opportunities: 2, conversion: 50, avgDeal: 680000, note: 'Закрыта первая сделка месяца.' },
    { id: '2026-07-w3', label: '3 неделя', range: '15–21 июля', revenue: 720000, wonDeals: 0, opportunities: 2, conversion: 0, avgDeal: 0, note: 'Фокус на подготовке предложений.' },
    { id: '2026-07-w4', label: '4 неделя', range: '22–31 июля', revenue: 850000, wonDeals: 1, opportunities: 2, conversion: 50, avgDeal: 850000, note: 'Две возможности перешли к финальному обсуждению.' },
  ] },
  { id: '2026-08', label: 'Август 2026', revenue: 3400000, wonDeals: 3, opportunities: 9, conversion: 33.3, avgDeal: 1133333, weeks: [
    { id: '2026-08-w1', label: '1 неделя', range: '1–7 августа', revenue: 750000, wonDeals: 1, opportunities: 2, conversion: 50, avgDeal: 750000, note: 'Успешно завершён проект для малого бизнеса.' },
    { id: '2026-08-w2', label: '2 неделя', range: '8–14 августа', revenue: 820000, wonDeals: 0, opportunities: 2, conversion: 0, avgDeal: 0, note: 'Воронка пополнена входящими заявками.' },
    { id: '2026-08-w3', label: '3 неделя', range: '15–21 августа', revenue: 880000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 880000, note: 'Сделка перешла из предложения в успех.' },
    { id: '2026-08-w4', label: '4 неделя', range: '22–31 августа', revenue: 950000, wonDeals: 1, opportunities: 2, conversion: 50, avgDeal: 950000, note: 'Лучший средний чек месяца.' },
  ] },
  { id: '2026-09', label: 'Сентябрь 2026', revenue: 3100000, wonDeals: 3, opportunities: 10, conversion: 30, avgDeal: 1033333, weeks: [
    { id: '2026-09-w1', label: '1 неделя', range: '1–7 сентября', revenue: 620000, wonDeals: 0, opportunities: 2, conversion: 0, avgDeal: 0, note: 'Проведены первые встречи по новым лидам.' },
    { id: '2026-09-w2', label: '2 неделя', range: '8–14 сентября', revenue: 730000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 730000, note: 'Закрыта сделка после повторного контакта.' },
    { id: '2026-09-w3', label: '3 неделя', range: '15–21 сентября', revenue: 810000, wonDeals: 1, opportunities: 2, conversion: 50, avgDeal: 810000, note: 'Стабильная конверсия на этапе предложения.' },
    { id: '2026-09-w4', label: '4 неделя', range: '22–30 сентября', revenue: 940000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 940000, note: 'Три сделки вышли на согласование бюджета.' },
  ] },
  { id: '2026-10', label: 'Октябрь 2026', revenue: 4000000, wonDeals: 4, opportunities: 11, conversion: 36.4, avgDeal: 1000000, weeks: [
    { id: '2026-10-w1', label: '1 неделя', range: '1–7 октября', revenue: 900000, wonDeals: 1, opportunities: 2, conversion: 50, avgDeal: 900000, note: 'Рост выручки после обновления коммерческого предложения.' },
    { id: '2026-10-w2', label: '2 неделя', range: '8–14 октября', revenue: 1000000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 1000000, note: 'Закрыта крупная сделка с корпоративным клиентом.' },
    { id: '2026-10-w3', label: '3 неделя', range: '15–21 октября', revenue: 1050000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 1050000, note: 'Основной вклад дали рекомендации действующих клиентов.' },
    { id: '2026-10-w4', label: '4 неделя', range: '22–31 октября', revenue: 1050000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 1050000, note: 'Месяц завершён с равномерной динамикой.' },
  ] },
  { id: '2026-11', label: 'Ноябрь 2026', revenue: 4200000, wonDeals: 4, opportunities: 12, conversion: 33.3, avgDeal: 1050000, weeks: [
    { id: '2026-11-w1', label: '1 неделя', range: '1–7 ноября', revenue: 950000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 950000, note: 'Три возможности прошли квалификацию.' },
    { id: '2026-11-w2', label: '2 неделя', range: '8–14 ноября', revenue: 1050000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 1050000, note: 'Ускорено согласование предложений.' },
    { id: '2026-11-w3', label: '3 неделя', range: '15–21 ноября', revenue: 1120000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 1120000, note: 'Самый высокий недельный результат осени.' },
    { id: '2026-11-w4', label: '4 неделя', range: '22–30 ноября', revenue: 1080000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 1080000, note: 'Четыре сделки закрыты до конца месяца.' },
  ] },
  { id: '2026-12', label: 'Декабрь 2026', revenue: 6300000, wonDeals: 5, opportunities: 13, conversion: 38.5, avgDeal: 1260000, weeks: [
    { id: '2026-12-w1', label: '1 неделя', range: '1–6 декабря', revenue: 1200000, wonDeals: 1, opportunities: 2, conversion: 50, avgDeal: 1200000, note: 'Текущая неделя: одна сделка уже успешно закрыта.' },
    { id: '2026-12-w2', label: '2 неделя', range: '7–13 декабря', revenue: 1350000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 1350000, note: 'В фокусе подготовка предложений к концу года.' },
    { id: '2026-12-w3', label: '3 неделя', range: '14–20 декабря', revenue: 1450000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 1450000, note: 'Планируются финальные встречи с ключевыми клиентами.' },
    { id: '2026-12-w4', label: '4 неделя', range: '21–27 декабря', revenue: 1550000, wonDeals: 1, opportunities: 3, conversion: 33.3, avgDeal: 1550000, note: 'Закрытие крупных годовых контрактов.' },
    { id: '2026-12-w5', label: '5 неделя', range: '28–31 декабря', revenue: 750000, wonDeals: 1, opportunities: 2, conversion: 50, avgDeal: 750000, note: 'Финальные сделки и подготовка плана на 2027 год.' },
  ] },
]

const getWeekDetail = (week: ReportWeek) => {
  const monthIndex = Number(week.id.slice(5, 7)) - 7
  const weekIndex = Number(week.id.match(/w(\d+)$/)?.[1] || 1)
  const accounts = ['Qazaq Digital', 'Nomad Growth', 'Alatau Finance', 'Steppe Health', 'Orda Group']
  const owner = teamMembers[(monthIndex + weekIndex) % teamMembers.length]
  const account = accounts[(monthIndex + weekIndex) % accounts.length]
  const signal = week.conversion >= 50 ? 'Сильный результат' : week.conversion > 0 ? 'Стабильная неделя' : 'Требует внимания'
  return {
    account,
    owner,
    signal,
    stage: week.wonDeals > 0 ? 'Успешно' : week.opportunities >= 3 ? 'Переговоры' : 'Квалификация',
    nextAction: week.wonDeals > 0 ? `Передать ${account} в сопровождение` : `Связаться с ${account} и назначить следующий шаг`,
  }
}

const navItems: { label: Page; icon: typeof LayoutDashboard; section?: string }[] = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Leads', icon: Inbox },
  { label: 'Clients', icon: UsersRound },
  { label: 'Deals', icon: CircleDollarSign },
  { label: 'Tasks', icon: ClipboardList },
  { label: 'Reports', icon: TrendingUp },
  { label: 'Settings', icon: Settings, section: 'Workspace' },
]

const money = (value: number) => new Intl.NumberFormat('ru-KZ', { style: 'currency', currency: 'KZT', maximumFractionDigits: 0 }).format(value)

function App() {
  const [page, setPage] = useState<Page>('Dashboard')
  const [workspaces, setWorkspaces] = useState<Workspace[]>(() => {
    try {
      const stored = window.localStorage.getItem('agency-crm-workspaces')
      return stored ? JSON.parse(stored) as Workspace[] : initialWorkspaces
    } catch {
      return initialWorkspaces
    }
  })
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(() => window.localStorage.getItem('agency-crm-active-workspace') || initialWorkspaces[0].id)
  const [leads, setLeads] = useState(initialLeads)
  const [clients, setClients] = useState(initialLeads)
  const [deals, setDeals] = useState(initialLeads)
  const [tasks, setTasks] = useState(initialTasks)
  const [dataLoading, setDataLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalMode, setModalMode] = useState<ModalMode | null>(null)
  const [showMenu, setShowMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [showInstruction, setShowInstruction] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showAIInsights, setShowAIInsights] = useState(false)
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false)
  const [showWorkspaceCreate, setShowWorkspaceCreate] = useState(false)
  const [showPeriodMenu, setShowPeriodMenu] = useState(false)
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('7d')
  const [selectedDate, setSelectedDate] = useState('2026-12-03')
  const [searchFocused, setSearchFocused] = useState(false)
  const [leadFilter, setLeadFilter] = useState<LeadFilter>('all')
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('all')
  const [toast, setToast] = useState<string | null>(null)
  const [selectedLeadId, setSelectedLeadId] = useState(1)
  const [editingClientId, setEditingClientId] = useState<number | null>(null)
  const [editingDealId, setEditingDealId] = useState<number | null>(null)
  const [scheduledLead, setScheduledLead] = useState<Lead | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list')
  const [leadProfileOpen, setLeadProfileOpen] = useState(false)

  const activeWorkspace = workspaces.find((workspace) => workspace.id === activeWorkspaceId) ?? workspaces[0] ?? initialWorkspaces[0]

  const filteredLeads = useMemo(() => {
    const query = search.toLowerCase().trim()
    return leads.filter((lead) => {
      const matchesSearch = !query || `${lead.name} ${lead.company} ${lead.role} ${lead.status}`.toLowerCase().includes(query)
      const matchesFilter = leadFilter === 'all' || (leadFilter === 'open' ? lead.status !== 'Won' : lead.priority === 'High')
      return matchesSearch && matchesFilter
    })
  }, [leads, search, leadFilter])

  const filteredClients = useMemo(() => {
    const query = search.toLowerCase().trim()
    return clients.filter((client) => !query || `${client.name} ${client.company} ${client.role}`.toLowerCase().includes(query))
  }, [clients, search])

  const searchResults = useMemo(() => {
    const query = search.toLowerCase().trim()
    if (!query) return []
    return [...leads, ...clients, ...deals].filter((lead, index, all) => `${lead.name} ${lead.company} ${lead.role}`.toLowerCase().includes(query) && all.findIndex((item) => item.id === lead.id && item.name === lead.name) === index).slice(0, 5)
  }, [leads, clients, deals, search])

  const selectedLead = leads.find((lead) => lead.id === selectedLeadId) ?? leads[0]
  const openTasks = tasks.filter((task) => !task.done).length
  const pipelineValue = leads.reduce((sum, lead) => sum + lead.value, 0)
  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(null), 2800)
  }

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.querySelector<HTMLInputElement>('.global-search input')?.focus()
        setSearchFocused(true)
      }
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  }, [])

  useEffect(() => {
    let mounted = true
    Promise.all([api.getClients(), api.getTasks(), api.getDeals(), api.getApplications()])
      .then(([clientRecords, taskRecords, dealRecords, applicationRecords]) => {
        if (!mounted) return
        const nextClients = clientRecords.map(clientToLead)
        setClients(nextClients)
        setDeals(dealRecords.map((deal) => dealToLead(deal, nextClients)))
        setLeads(applicationRecords.map((application) => applicationToLead(application, nextClients)))
        setTasks(taskRecords.map((task) => taskToUiTask(task, nextClients)))
        if (applicationRecords[0]) setSelectedLeadId(applicationRecords[0].id)
      })
      .catch((error: unknown) => {
        if (mounted) showToast(error instanceof Error ? error.message : 'Не удалось загрузить данные CRM')
      })
      .finally(() => {
        if (mounted) setDataLoading(false)
      })
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    window.localStorage.setItem('agency-crm-workspaces', JSON.stringify(workspaces))
  }, [workspaces])

  useEffect(() => {
    window.localStorage.setItem('agency-crm-active-workspace', activeWorkspace.id)
  }, [activeWorkspace.id])

  const ensureClientId = async (lead: Lead) => {
    const existing = clients.find((client) => client.name === lead.name || (lead.email && client.email === lead.email))
    if (existing) return existing.id
    const created = await api.createClient({
      name: lead.name,
      company: lead.company,
      role: lead.role,
      email: lead.email,
      phone: lead.phone,
      assignee: lead.assignee,
      comment: lead.comment,
      value: lead.value,
      score: lead.score,
      status: statusLabel(lead.status),
      closeDate: lead.closeDate,
      lastTouch: lead.lastTouch,
    })
    setClients((current) => [clientToLead(created), ...current])
    return created.id
  }

  const createApplication = async (lead: Lead) => {
    try {
      const clientId = await ensureClientId(lead)
      const created = await api.createApplication({
        clientId,
        company: lead.company,
        stage: statusLabel(lead.status),
        score: lead.score,
        status: statusLabel(lead.status),
        amount: lead.value,
        value: lead.value,
        name: lead.name,
        role: lead.role,
        email: lead.email,
        phone: lead.phone,
        assignee: lead.assignee,
        closeDate: lead.closeDate,
        priority: lead.priority,
        nextAction: lead.nextAction,
        lastTouch: lead.lastTouch,
        comment: lead.comment,
      })
      const nextLead = applicationToLead(created, clients)
      setLeads((current) => [nextLead, ...current])
      setSelectedLeadId(nextLead.id)
      setModalMode(null)
      setPage('Leads')
      showToast('Заявка добавлена в MongoDB')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Не удалось создать заявку')
    }
  }

  const createClient = async (lead: Lead) => {
    try {
      const created = await api.createClient({ name: lead.name, company: lead.company, role: lead.role, email: lead.email, phone: lead.phone, assignee: lead.assignee, comment: lead.comment, value: lead.value, status: statusLabel(lead.status), score: lead.score, closeDate: lead.closeDate, lastTouch: lead.lastTouch })
      setClients((current) => [clientToLead(created), ...current])
      setModalMode(null)
      setPage('Clients')
      showToast('Клиент добавлен в MongoDB')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Не удалось создать клиента')
    }
  }

  const createDeal = async (lead: Lead) => {
    try {
      const clientId = await ensureClientId(lead)
      const created = await api.createDeal({ clientId, company: lead.company, stage: statusLabel(lead.status), amount: lead.value, closeDate: lead.closeDate, owner: lead.assignee, comment: lead.comment, name: lead.name, role: lead.role, email: lead.email, phone: lead.phone, score: lead.score, priority: lead.priority, nextAction: lead.nextAction, lastTouch: lead.lastTouch })
      setDeals((current) => [dealToLead(created, clients), ...current])
      setModalMode(null)
      setPage('Deals')
      showToast('Сделка добавлена в MongoDB')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Не удалось создать сделку')
    }
  }

  const updateApplicationStatus = async (id: number, status: LeadStatus) => {
    try {
      const updated = await api.updateApplication(id, { stage: statusLabel(status), status: statusLabel(status) })
      setLeads((current) => current.map((lead) => lead.id === id ? applicationToLead(updated, clients) : lead))
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Не удалось изменить этап заявки')
    }
  }

  const updateDealStatus = async (id: number, status: LeadStatus) => {
    try {
      const updated = await api.updateDeal(id, { stage: statusLabel(status) })
      setDeals((current) => current.map((deal) => deal.id === id ? dealToLead(updated, clients) : deal))
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Не удалось изменить этап сделки')
    }
  }

  const updateAssignee = async (id: number, assignee: string) => {
    try {
      const updated = await api.updateDeal(id, { owner: assignee })
      setDeals((current) => current.map((deal) => deal.id === id ? dealToLead(updated, clients) : deal))
      showToast(`Ответственный изменён: ${assignee}`)
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Не удалось изменить ответственного')
    }
  }

  const deleteApplication = (id: number) => {
    const lead = leads.find((item) => item.id === id)
    if (!lead || !window.confirm(`Удалить заявку ${lead.name} из CRM?`)) return
    api.deleteApplication(id).then(() => {
      setLeads((current) => current.filter((item) => item.id !== id))
      showToast(`Заявка ${lead.name} удалена`)
    }).catch((error: unknown) => showToast(error instanceof Error ? error.message : 'Не удалось удалить заявку'))
  }

  const deleteClient = (id: number) => {
    const client = clients.find((item) => item.id === id)
    if (!client || !window.confirm(`Удалить клиента ${client.name} из CRM?`)) return
    api.deleteClient(id).then(() => {
      setClients((current) => current.filter((item) => item.id !== id))
      showToast(`Клиент ${client.name} удалён`)
    }).catch((error: unknown) => showToast(error instanceof Error ? error.message : 'Не удалось удалить клиента'))
  }

  const deleteDeal = (id: number) => {
    const deal = deals.find((item) => item.id === id)
    if (!deal || !window.confirm(`Удалить сделку ${deal.company} из CRM?`)) return
    api.deleteDeal(id).then(() => {
      setDeals((current) => current.filter((item) => item.id !== id))
      showToast(`Сделка ${deal.company} удалена`)
    }).catch((error: unknown) => showToast(error instanceof Error ? error.message : 'Не удалось удалить сделку'))
  }

  const updateClient = async (id: number, changes: Pick<Lead, 'name' | 'company' | 'role' | 'email' | 'phone'>) => {
    try {
      const updated = await api.updateClient(id, changes)
      setClients((current) => current.map((client) => client.id === id ? clientToLead(updated) : client))
      setEditingClientId(null)
      showToast(`Данные клиента ${changes.name} обновлены в MongoDB`)
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Не удалось обновить клиента')
    }
  }

  const updateDeal = async (id: number, changes: Pick<Lead, 'assignee' | 'status' | 'closeDate' | 'value' | 'comment'>) => {
    try {
      const updated = await api.updateDeal(id, { owner: changes.assignee, stage: statusLabel(changes.status), closeDate: changes.closeDate, amount: changes.value, comment: changes.comment })
      setDeals((current) => current.map((deal) => deal.id === id ? dealToLead(updated, clients) : deal))
      setEditingDealId(null)
      showToast('Сделка обновлена в MongoDB')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Не удалось обновить сделку')
    }
  }

  const toggleTask = async (id: number) => {
    const task = tasks.find((item) => item.id === id)
    if (!task) return
    try {
      const updated = await api.updateTask(id, { done: !task.done, status: !task.done ? 'Выполнена' : 'Новая' })
      setTasks((current) => current.map((item) => item.id === id ? taskToUiTask(updated, clients) : item))
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Не удалось обновить задачу')
    }
  }

  const addTask = async (task: Task) => {
    try {
      const matchingClient = clients.find((client) => client.name === task.client)
      const created = await api.createTask({ title: task.title, clientId: matchingClient?.id, client: task.client, status: task.done ? 'Выполнена' : 'Новая', dueDate: task.dueDate, priority: task.priority, category: task.category, assignee: task.assignee, comment: task.comment, done: task.done })
      setTasks((current) => [taskToUiTask(created, clients), ...current])
      setModalMode(null)
      setScheduledLead(null)
      setPage('Tasks')
      showToast('Задача добавлена в MongoDB')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Не удалось создать задачу')
    }
  }

  const openLead = (id: number) => {
    setSelectedLeadId(id)
    setPage('Leads')
    setLeadProfileOpen(true)
    setSearchFocused(false)
  }

  const selectPeriod = (next: PeriodFilter) => {
    setPeriodFilter(next)
    setShowPeriodMenu(false)
    showToast(`Период: ${periodLabel(next)}`)
  }

  const selectDate = (next: string) => {
    setSelectedDate(next)
    setPeriodFilter('custom')
    setShowPeriodMenu(false)
    showToast(`Выбран день: ${formatDate(next)}`)
  }

  const selectWorkspace = (id: string) => {
    const workspace = workspaces.find((item) => item.id === id)
    if (!workspace) return
    setActiveWorkspaceId(id)
    setShowWorkspaceMenu(false)
    showToast(`Открыто пространство «${workspace.name}»`)
  }

  const addWorkspace = (workspace: Workspace) => {
    setWorkspaces((current) => [...current, workspace])
    setActiveWorkspaceId(workspace.id)
    setShowWorkspaceMenu(false)
    setShowWorkspaceCreate(false)
    showToast(`Пространство «${workspace.name}» создано`)
  }

  return (
    <div className="app-shell">
      <Sidebar page={page} workspace={activeWorkspace} onNavigate={setPage} onWorkspace={() => setShowWorkspaceMenu((value) => !value)} onInsights={() => setShowAIInsights(true)} />
      <main className="main-shell">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark">✣</span> agency crm</div>
          <button className="mobile-menu" onClick={() => setShowMenu((value) => !value)} aria-label="Toggle navigation"><Menu size={20} /></button>
          <div className="crumbs"><span className="crumb-muted">Рабочее пространство</span><ChevronRight size={15} /><span>{pageLabel[page]}</span></div>
          <div className="topbar-actions">
            <div className="search-shell"><label className="global-search"><Search size={16} /><input value={search} onFocus={() => setSearchFocused(true)} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && searchResults[0]) openLead(searchResults[0].id); if (event.key === 'Escape') setSearchFocused(false) }} placeholder="Поиск по CRM" /><kbd>⌘ K</kbd></label>{searchFocused && search && <div className="search-results">{searchResults.length ? searchResults.map((lead) => <button key={lead.id} onMouseDown={(event) => event.preventDefault()} onClick={() => openLead(lead.id)}><span className="avatar avatar-small" style={{ background: lead.color }}>{lead.initials}</span><span><strong>{lead.name}</strong><small>{lead.company}</small></span><ChevronRight size={14} /></button>) : <span className="search-empty">Ничего не найдено</span>}</div>}</div>
            <button className="icon-button" onClick={() => setShowHelp(true)} aria-label="Открыть справку"><HelpCircle size={18} /></button>
            <div className="notification-shell"><button className="icon-button notification-button" onClick={() => setShowNotifications((value) => !value)} aria-label="Открыть уведомления"><Bell size={18} /><span /></button>{showNotifications && <NotificationPanel onClose={() => setShowNotifications(false)} onToast={showToast} />}</div>
            <button className="profile-chip" onClick={() => setShowProfileMenu((value) => !value)}><span className="avatar avatar-small avatar-lilac">АК</span><span className="profile-copy"><strong>Алия Касымова</strong><small>Владелец</small></span><ChevronDown size={15} /></button>
            {showProfileMenu && <ProfileMenu onNavigate={(next) => { setPage(next); setShowProfileMenu(false) }} onToast={showToast} />}
          </div>
        </header>

        {showMenu && <div className="mobile-nav"><Sidebar page={page} workspace={activeWorkspace} onNavigate={(next) => { setPage(next); setShowMenu(false) }} onInsights={() => { setShowAIInsights(true); setShowMenu(false) }} /></div>}

        <div className="page-content">
          {page === 'Dashboard' && <Dashboard leads={leads} tasks={tasks} openTasks={openTasks} pipelineValue={pipelineValue} onNavigate={setPage} onAdd={() => setModalMode('lead')} onToggleTask={toggleTask} onPeriod={() => setShowPeriodMenu((value) => !value)} showPeriodMenu={showPeriodMenu} periodFilter={periodFilter} selectedDate={selectedDate} onSelectPeriod={selectPeriod} onSelectDate={selectDate} />}
          {page === 'Leads' && <LeadsPage leads={filteredLeads} search={search} onSearch={setSearch} viewMode={viewMode} setViewMode={setViewMode} selectedLead={selectedLead} profileOpen={leadProfileOpen} onSelect={(id) => { setSelectedLeadId(id); setLeadProfileOpen(true) }} onCloseProfile={() => setLeadProfileOpen(false)} onAdd={() => setModalMode('lead')} onStatus={updateApplicationStatus} onDelete={deleteApplication} onEditContact={(id) => setEditingClientId(id)} onEditDeal={(id) => setEditingDealId(id)} onSchedule={(lead) => { setScheduledLead(lead); setModalMode('task') }} leadFilter={leadFilter} onFilter={(next) => setLeadFilter(next)} onToast={showToast} />}
          {page === 'Clients' && <ClientsPage search={search} leads={filteredClients} onAdd={() => setModalMode('client')} onEdit={(id) => setEditingClientId(id)} onDelete={deleteClient} onToast={showToast} />}
          {page === 'Deals' && <DealsPage leads={deals} onStatus={updateDealStatus} onAssignee={updateAssignee} onAdd={() => setModalMode('deal')} onEdit={(id) => setEditingDealId(id)} onDelete={deleteDeal} onOpenLead={openLead} onToast={showToast} />}
          {page === 'Tasks' && <TasksPage tasks={tasks} onToggleTask={toggleTask} onAdd={() => setModalMode('task')} taskFilter={taskFilter} onFilter={() => setTaskFilter((value) => value === 'all' ? 'open' : value === 'open' ? 'done' : 'all')} />}
          {page === 'Reports' && <ReportsPage leads={leads} pipelineValue={pipelineValue} onToast={showToast} onNavigate={setPage} />}
          {page === 'Settings' && <SettingsPage onToast={showToast} onOpenInstruction={() => setShowInstruction(true)} />}
        </div>
      </main>
      {showWorkspaceMenu && <WorkspaceMenu workspaces={workspaces} activeWorkspaceId={activeWorkspace.id} onClose={() => setShowWorkspaceMenu(false)} onSelect={selectWorkspace} onAdd={() => { setShowWorkspaceMenu(false); setShowWorkspaceCreate(true) }} />}
      {showWorkspaceCreate && <WorkspaceCreateModal onClose={() => setShowWorkspaceCreate(false)} onSubmit={addWorkspace} />}
      {modalMode === 'lead' && <NewLeadModal mode="lead" onClose={() => setModalMode(null)} onSubmit={createApplication} />}
      {modalMode === 'client' && <NewLeadModal mode="client" onClose={() => setModalMode(null)} onSubmit={createClient} />}
      {modalMode === 'deal' && <NewLeadModal mode="deal" onClose={() => setModalMode(null)} onSubmit={createDeal} />}
      {modalMode === 'task' && <NewTaskModal lead={scheduledLead} onClose={() => { setModalMode(null); setScheduledLead(null) }} onSubmit={addTask} />}
      {editingClientId !== null && clients.find((client) => client.id === editingClientId) && <ClientEditModal lead={clients.find((client) => client.id === editingClientId)!} onClose={() => setEditingClientId(null)} onSubmit={(changes) => updateClient(editingClientId, changes)} />}
      {editingDealId !== null && deals.find((deal) => deal.id === editingDealId) && <DealEditModal lead={deals.find((deal) => deal.id === editingDealId)!} onClose={() => setEditingDealId(null)} onSubmit={(changes) => updateDeal(editingDealId, changes)} />}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
      {showInstruction && <InstructionModal onClose={() => setShowInstruction(false)} />}
      {showAIInsights && <AIInsightsModal onClose={() => setShowAIInsights(false)} onNavigate={(next) => { setPage(next); setShowAIInsights(false) }} onToast={showToast} />}
      {toast && <div className="toast" role="status"><CheckCircle2 size={16} />{toast}</div>}
      {showMenu && <div className="mobile-backdrop" onClick={() => setShowMenu(false)} />}
    </div>
  )
}

function Sidebar({ page, workspace, onNavigate, onWorkspace, onInsights }: { page: Page; workspace: Workspace; onNavigate: (page: Page) => void; onWorkspace?: () => void; onInsights?: () => void }) {
  return <aside className="sidebar">
    <div className="brand"><span className="brand-mark">✣</span><span>agency crm</span><span className="brand-square">⌁</span></div>
    <button className="sidebar-workspace" onClick={onWorkspace}><span className="workspace-avatar">{workspace.initials}</span><span><small>Рабочее пространство</small><strong>{workspace.name}</strong></span><ChevronDown size={14} /></button>
    <nav className="side-nav">
      <span className="nav-caption">Основное</span>
      {navItems.map(({ label, icon: Icon, section }) => <div key={label}>
        {section && <span className="nav-caption nav-caption-spaced">{section === 'Workspace' ? 'Рабочее пространство' : section}</span>}
        <button className={`nav-item ${page === label ? 'active' : ''}`} onClick={() => onNavigate(label)}><Icon size={18} /><span>{pageLabel[label]}</span>{label === 'Leads' && <em>12</em>}</button>
      </div>)}
    </nav>
    <div className="sidebar-spacer" />
    <button className="sidebar-note" onClick={onInsights}><Sparkles size={16} /><div><strong>AI-инсайты</strong><small>Готово 3 рекомендации</small></div><ChevronRight size={15} /></button>
  </aside>
}

function Dashboard({ leads, tasks, openTasks, pipelineValue, onNavigate, onAdd, onToggleTask, onPeriod, showPeriodMenu, periodFilter, selectedDate, onSelectPeriod, onSelectDate }: { leads: Lead[]; tasks: Task[]; openTasks: number; pipelineValue: number; onNavigate: (page: Page) => void; onAdd: () => void; onToggleTask: (id: number) => void; onPeriod: () => void; showPeriodMenu: boolean; periodFilter: PeriodFilter; selectedDate: string; onSelectPeriod: (period: PeriodFilter) => void; onSelectDate: (date: string) => void }) {
  return <section className="dashboard-page">
    <div className="page-heading"><div><div className="eyebrow"><span className="status-dot dot-lime" /> Воскресенье, 29 ноября 2026</div><h1>Доброе утро, Алия <span>✦</span></h1><p>Вот главное, что происходит с клиентами сегодня.</p></div><div className="heading-actions period-shell"><button className="button button-secondary" onClick={onPeriod}><CalendarDays size={16} /> {periodLabel(periodFilter, selectedDate)} <ChevronDown size={14} /></button>{showPeriodMenu && <div className="period-menu period-picker"><div className="period-tabs" role="tablist" aria-label="Период отчёта"><button className={periodFilter === 'today' ? 'active' : ''} onClick={() => onSelectPeriod('today')}>Сегодня</button><button className={periodFilter === '7d' ? 'active' : ''} onClick={() => onSelectPeriod('7d')}>Последние 7 дней</button><button className={periodFilter === '30d' ? 'active' : ''} onClick={() => onSelectPeriod('30d')}>Последние 30 дней</button><button className={periodFilter === 'all' ? 'active' : ''} onClick={() => onSelectPeriod('all')}>За весь период</button></div><div className="period-date"><label htmlFor="dashboard-date">Выбрать конкретный день</label><div className="date-input-wrap"><CalendarDays size={15} /><input id="dashboard-date" type="date" value={selectedDate} onChange={(event) => onSelectDate(event.target.value)} onInput={(event) => onSelectDate(event.currentTarget.value)} /></div><small>{formatDate(selectedDate)}</small></div></div>}<button className="button button-dark" onClick={onAdd}><Plus size={17} /> Новая заявка</button></div></div>
    <div className="metric-grid">
      <MetricCard title="Сумма в воронке" value={money(pipelineValue)} delta="18,4%" trend="up" icon={<CircleDollarSign size={18} />} tone="lime" note="к прошлому месяцу" />
      <MetricCard title="Успешно в этом месяце" value={money(8450000)} delta="12,8%" trend="up" icon={<Target size={18} />} tone="blue" note="к прошлому месяцу" />
      <MetricCard title="Открытые задачи" value={String(openTasks).padStart(2, '0')} delta="3 на сегодня" trend="neutral" icon={<ClipboardList size={18} />} tone="peach" note="держим темп" />
      <MetricCard title="Средний балл заявки" value="78" delta="5,2%" trend="up" icon={<Sparkles size={18} />} tone="lilac" note="к прошлому месяцу" />
    </div>
    <div className="main-grid">
      <section className="panel pipeline-panel"><PanelHeader title="Воронка продаж" meta="Все активные сделки" action="Открыть все" onAction={() => onNavigate('Deals')} /><div className="pipeline-value"><strong>{money(pipelineValue)}</strong><span><ArrowUpRight size={14} /> 18,4%</span></div><div className="pipeline-chart"><div className="pipeline-area" /><div className="chart-line" /><div className="chart-labels"><span>Июл</span><span>Авг</span><span>Сен</span><span>Окт</span><span>Ноя</span><span>Дек</span></div></div><div className="stage-row">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage, index) => <div key={stage} className="stage"><span className={`stage-bar stage-${index}`} /><div><strong>{leads.filter((lead) => lead.status === stage).length}</strong><small>{statusLabel(stage)}</small></div></div>)}</div></section>
      <section className="panel action-panel"><PanelHeader title="Фокус на сегодня" meta={`${openTasks} открытых задач`} action="Все задачи" onAction={() => onNavigate('Tasks')} /><div className="task-list">{tasks.slice(0, 3).map((task) => <TaskRow key={task.id} task={task} onToggle={() => onToggleTask(task.id)} />)}</div><button className="add-task-link" onClick={onNavigate.bind(null, 'Tasks')}><Plus size={15} /> Добавить задачу</button></section>
    </div>
    <div className="main-grid lower-grid">
      <section className="panel leads-panel"><PanelHeader title="Заявки, требующие внимания" meta="Приоритет по AI-оценке" action="Открыть заявки" onAction={() => onNavigate('Leads')} /><div className="lead-mini-list">{leads.filter((lead) => lead.status !== 'Won').slice(0, 4).map((lead) => <LeadMini key={lead.id} lead={lead} />)}</div></section>
      <section className="panel insight-panel"><div className="insight-icon"><Sparkles size={18} /></div><div><span className="eyebrow">Рекомендация AI</span><h3>Свяжитесь с Алией сегодня</h3><p>Она дважды открывала предложение и всё ещё находится в ожидаемом окне принятия решения. Короткий звонок может перевести сделку на переговоры.</p><button className="text-button" onClick={() => onNavigate('Leads')}>Открыть заявку <ArrowUpRight size={15} /></button></div></section>
    </div>
  </section>
}

function MetricCard({ title, value, delta, trend, icon, tone, note }: { title: string; value: string; delta: string; trend: 'up' | 'neutral'; icon: React.ReactNode; tone: string; note: string }) {
  return <div className={`metric-card tone-${tone}`}><div className="metric-top"><span>{title}</span><span className="metric-icon">{icon}</span></div><strong>{value}</strong><div className="metric-footer"><span className={`metric-delta ${trend}`}>{trend === 'up' && <ArrowUpRight size={14} />}{delta}</span><small>{note}</small></div></div>
}

function PanelHeader({ title, meta, action, onAction }: { title: string; meta: string; action: string; onAction: () => void }) {
  return <div className="panel-header"><div><h2>{title}</h2><span>{meta}</span></div><button className="panel-action" onClick={onAction}>{action}<ArrowUpRight size={14} /></button></div>
}

function TaskRow({ task, onToggle }: { task: Task; onToggle: () => void }) {
  return <div className={`task-row ${task.done ? 'task-done' : ''}`}><button className={`task-check ${task.done ? 'checked' : ''}`} onClick={onToggle} aria-label={`Отметить задачу ${task.done ? 'как открытую' : 'выполненной'}`}>{task.done && <Check size={13} />}</button><div><strong>{task.title}</strong><small>{task.client} · {task.assignee}</small></div><div className="task-time"><span className={`priority-dot priority-${task.priority.toLowerCase()}`} />{task.date}</div></div>
}

function LeadMini({ lead }: { lead: Lead }) {
  return <div className="lead-mini"><span className="avatar" style={{ background: lead.color }}>{lead.initials}</span><div className="lead-mini-main"><strong>{lead.name}</strong><small>{lead.company} · {lead.nextAction}</small></div><span className="score-pill">{lead.score}</span><ChevronRight size={16} className="muted-icon" /></div>
}

function LeadsPage({ leads, search, onSearch, viewMode, setViewMode, selectedLead, profileOpen, onSelect, onCloseProfile, onAdd, onStatus, onDelete, onEditContact, onEditDeal, onSchedule, leadFilter, onFilter, onToast }: { leads: Lead[]; search: string; onSearch: (value: string) => void; viewMode: 'list' | 'board'; setViewMode: (mode: 'list' | 'board') => void; selectedLead: Lead; profileOpen: boolean; onSelect: (id: number) => void; onCloseProfile: () => void; onAdd: () => void; onStatus: (id: number, status: LeadStatus) => void; onDelete: (id: number) => void; onEditContact: (id: number) => void; onEditDeal: (id: number) => void; onSchedule: (lead: Lead) => void; leadFilter: LeadFilter; onFilter: (filter: LeadFilter) => void; onToast: (message: string) => void }) {
  const filterLabel = leadFilter === 'all' ? 'Все заявки' : leadFilter === 'open' ? 'Только открытые' : 'Высокий приоритет'
  const [filterMenuOpen, setFilterMenuOpen] = useState(false)
  const selectFilter = (filter: LeadFilter) => {
    onFilter(filter)
    setFilterMenuOpen(false)
    onToast(`Фильтр: ${filter === 'all' ? 'Все заявки' : filter === 'open' ? 'Только открытые' : 'Высокий приоритет'}`)
  }
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><Inbox size={14} /> Рабочее пространство отношений</div><h1>Заявки</h1><p>Держите каждую возможность в движении и всегда видьте следующий шаг.</p></div><button className="button button-dark" onClick={onAdd}><Plus size={17} /> Новая заявка</button></div><div className="toolbar"><div className="toolbar-search"><Search size={16} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Поиск заявок" /></div><div className="filter-shell"><button className="filter-button" onClick={() => setFilterMenuOpen((current) => !current)} aria-expanded={filterMenuOpen} aria-haspopup="menu"><Filter size={16} /> {filterLabel} <span className="filter-count">{leadFilter === 'all' ? leads.length : leads.filter((lead) => leadFilter === 'open' ? lead.status !== 'Won' : lead.priority === 'High').length}</span><ChevronDown size={14} /></button>{filterMenuOpen && <div className="lead-filter-menu" role="menu" aria-label="Фильтры заявок"><button className={leadFilter === 'all' ? 'active' : ''} onClick={() => selectFilter('all')}>Все заявки <span>{leads.length}</span></button><button className={leadFilter === 'open' ? 'active' : ''} onClick={() => selectFilter('open')}>Только открытые <span>{leads.filter((lead) => lead.status !== 'Won').length}</span></button><button className={leadFilter === 'high' ? 'active' : ''} onClick={() => selectFilter('high')}>Высокий приоритет <span>{leads.filter((lead) => lead.priority === 'High').length}</span></button></div>}</div></div>{viewMode === 'list' ? <div className={`leads-layout ${profileOpen ? 'leads-layout-profile-open' : 'leads-layout-expanded'}`}><section className="panel table-panel"><div className="table-head"><span>Заявка</span><span>Компания</span><span>Этап</span><span>Балл</span><span>Сумма</span><span /></div>{leads.map((lead) => <button className={`table-row ${selectedLead?.id === lead.id ? 'row-selected' : ''}`} key={lead.id} onClick={() => onSelect(lead.id)}><span className="table-person"><span className="avatar" style={{ background: lead.color }}>{lead.initials}</span><span><strong>{lead.name}</strong><small>{lead.role}</small></span></span><span className="muted-cell">{lead.company}</span><span><select value={lead.status} onChange={(event) => onStatus(lead.id, event.target.value as LeadStatus)} onClick={(event) => event.stopPropagation()}><option value="New">Новая</option><option value="Qualified">Квалификация</option><option value="Proposal">Предложение</option><option value="Negotiation">Переговоры</option><option value="Won">Успешно</option></select></span><span><span className={`score-pill ${lead.score >= 85 ? 'score-good' : ''}`}>{lead.score}</span></span><span className="value-cell">{money(lead.value)}</span><span className="row-more" onClick={(event) => { event.stopPropagation(); onDelete(lead.id) }}><Trash2 size={16} /></span></button>)}{leads.length === 0 && <div className="empty-state"><Search size={22} /><strong>Заявки не найдены</strong><span>Попробуйте изменить поиск или добавьте новую заявку.</span></div>}</section>{profileOpen && <LeadDetail lead={selectedLead} onStatus={onStatus} onToast={onToast} onClose={onCloseProfile} onDelete={onDelete} onEditContact={onEditContact} onEditDeal={onEditDeal} onSchedule={onSchedule} />}</div> : <Board leads={leads} onSelect={onSelect} onStatus={onStatus} />}</section>
}

const processContext: Record<LeadStatus, { stages: string[]; activeIndex: number }> = {
  New: { stages: ['Новая', 'Квалификация', 'Предложение'], activeIndex: 0 },
  Qualified: { stages: ['Квалификация', 'Предложение', 'Переговоры'], activeIndex: 0 },
  Proposal: { stages: ['Предложение', 'Переговоры', 'Успешно'], activeIndex: 0 },
  Negotiation: { stages: ['Переговоры', 'Успешно', 'Закрытие'], activeIndex: 0 },
  Won: { stages: ['Переговоры', 'Успешно', 'Закрытие'], activeIndex: 1 },
}

function LeadDetail({ lead, onStatus, onToast, onClose, onDelete, onEditContact, onEditDeal, onSchedule }: { lead: Lead; onStatus: (id: number, status: LeadStatus) => void; onToast: (message: string) => void; onClose: () => void; onDelete: (id: number) => void; onEditContact: (id: number) => void; onEditDeal: (id: number) => void; onSchedule: (lead: Lead) => void }) {
  const [actionMenuOpen, setActionMenuOpen] = useState(false)
  const [processOpen, setProcessOpen] = useState(true)
  const [stageMenuOpen, setStageMenuOpen] = useState(false)

  const copyContact = async () => {
    const contact = [lead.name, lead.email, lead.phone].filter(Boolean).join(' · ')
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(contact)
      onToast('Контактные данные скопированы')
    } catch {
      onToast('Контакты можно скопировать вручную из карточки')
    }
    setActionMenuOpen(false)
  }

  const moveToNextStage = () => {
    const stages: LeadStatus[] = ['New', 'Qualified', 'Proposal', 'Negotiation', 'Won']
    const nextStage = stages[Math.min(stages.indexOf(lead.status) + 1, stages.length - 1)]
    if (nextStage === lead.status) onToast('Заявка уже на финальном этапе')
    else {
      onStatus(lead.id, nextStage)
      onToast(`Этап изменён: ${statusLabel(nextStage)}`)
    }
    setStageMenuOpen(false)
  }

  if (!lead) return <div className="panel detail-panel empty-detail">Выберите заявку, чтобы увидеть её контекст.</div>
  const currentProcess = processContext[lead.status]
  return <aside className="panel detail-panel"><div className="detail-head"><div className="avatar avatar-large" style={{ background: lead.color }}>{lead.initials}</div><div><span className="eyebrow">Профиль заявки</span><h2>{lead.name}</h2><p>{lead.role}, {lead.company}</p></div><div className="detail-head-actions"><div className="detail-action-shell"><button className="icon-button" onClick={() => setActionMenuOpen((current) => !current)} aria-label="Дополнительные действия" aria-expanded={actionMenuOpen}><MoreHorizontal size={18} /></button>{actionMenuOpen && <div className="detail-action-menu"><button onClick={() => { setActionMenuOpen(false); onEditDeal(lead.id) }}><Pencil size={14} /> Редактировать заявку</button><button onClick={copyContact}><ClipboardList size={14} /> Скопировать контакты</button><button className="danger" onClick={() => { setActionMenuOpen(false); onDelete(lead.id); onClose() }}><Trash2 size={14} /> Удалить заявку</button></div>}</div><button className="icon-button" onClick={onClose} aria-label="Закрыть профиль заявки"><X size={18} /></button></div></div><div className="detail-actions"><button className="button button-dark" onClick={() => { onToast(`Открываю письмо для ${lead.name}`); window.location.href = `mailto:${lead.email}` }}><Mail size={15} /> Написать</button><button className="button button-secondary" onClick={() => onSchedule(lead)}><CalendarDays size={15} /> Запланировать</button></div><div className="detail-score"><div><span>Балл заявки</span><strong>{lead.score}</strong></div><div className="score-ring" style={{ '--score': `${lead.score * 3.6}deg` } as React.CSSProperties}><span>{lead.score}</span></div></div><div className="detail-section"><div className="detail-section-header"><h3>Процесс продажи</h3><button className="icon-button compact-icon" onClick={() => setProcessOpen((current) => !current)} aria-label={processOpen ? 'Свернуть процесс' : 'Развернуть процесс'} aria-expanded={processOpen}><ChevronDown className={processOpen ? '' : 'is-collapsed'} size={16} /></button></div>{processOpen && <div className="process">{currentProcess.stages.map((stage, index) => <Fragment key={stage}><span className={index === currentProcess.activeIndex ? 'process-active' : index < currentProcess.activeIndex ? 'process-complete' : ''}>{stage}</span>{index < currentProcess.stages.length - 1 && <ChevronRight size={14} />}</Fragment>)}</div>}</div><div className="detail-section"><div className="detail-section-header"><h3>Контактная информация</h3><button className="icon-button compact-icon" onClick={() => onEditContact(lead.id)} aria-label="Редактировать контакт"><Pencil size={14} /></button></div><dl className="contact-list"><div><dt>Почта</dt><dd><a href={`mailto:${lead.email}`}>{lead.email}</a></dd></div><div><dt>Телефон</dt><dd><a href={`tel:${lead.phone || ''}`}>{lead.phone || 'Не указан'}</a></dd></div><div><dt>Следующий шаг</dt><dd>{lead.nextAction}</dd></div><div><dt>Последний контакт</dt><dd>{lead.lastTouch}</dd></div></dl></div><div className="detail-section"><div className="detail-section-header"><h3>Перевести на этап</h3><div className="stage-control-shell"><button className="icon-button compact-icon" onClick={() => setStageMenuOpen((current) => !current)} aria-label="Действия с этапом" aria-expanded={stageMenuOpen}><SlidersHorizontal size={15} /></button>{stageMenuOpen && <div className="stage-control-menu"><button onClick={moveToNextStage}>Перевести на следующий этап</button><button onClick={() => { onStatus(lead.id, 'New'); setStageMenuOpen(false); onToast('Заявка возвращена на этап «Новая»') }}>Вернуть на этап «Новая»</button></div>}</div></div><div className="stage-buttons">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage) => <button key={stage} className={stage === lead.status ? 'active' : ''} onClick={() => { onStatus(lead.id, stage); onToast(`Этап изменён: ${statusLabel(stage)}`) }}>{statusLabel(stage)}</button>)}</div></div></aside>
}

function Board({ leads, onSelect, onStatus }: { leads: Lead[]; onSelect: (id: number) => void; onStatus: (id: number, status: LeadStatus) => void }) {
  return <div className="board-grid">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage) => <section className="board-column" key={stage}><div className="board-column-head"><span><i className={`stage-dot stage-${stage}`} />{statusLabel(stage)}</span><strong>{leads.filter((lead) => lead.status === stage).length}</strong></div>{leads.filter((lead) => lead.status === stage).map((lead) => <button className="board-card" key={lead.id} onClick={() => onSelect(lead.id)}><div className="board-card-top"><span className="avatar avatar-small" style={{ background: lead.color }}>{lead.initials}</span><MoreHorizontal size={15} /></div><strong>{lead.name}</strong><small>{lead.company}</small><div className="board-card-bottom"><span className="score-pill">{lead.score}</span><span>{money(lead.value)}</span></div><select value={lead.status} onChange={(event) => onStatus(lead.id, event.target.value as LeadStatus)} onClick={(event) => event.stopPropagation()}><option value="New">Новая</option><option value="Qualified">Квалификация</option><option value="Proposal">Предложение</option><option value="Negotiation">Переговоры</option><option value="Won">Успешно</option></select></button>)}</section>)}</div>
}

function ClientsPage({ leads, search, onAdd, onEdit, onDelete, onToast }: { leads: Lead[]; search: string; onAdd: () => void; onEdit: (id: number) => void; onDelete: (id: number) => void; onToast: (message: string) => void }) {
  const clients = leads.map((lead) => ({ ...lead, health: lead.score > 80 ? 'Healthy' : lead.score > 65 ? 'At risk' : 'New' }))
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><UsersRound size={14} /> История отношений</div><h1>Клиенты</h1><p>Единый обзор людей, компаний и контекста всех разговоров.</p></div><button className="button button-dark" onClick={onAdd}><Plus size={17} /> Добавить клиента</button></div><div className="client-summary"><div><span>Активные аккаунты</span><strong>24</strong><small><ArrowUpRight size={13} /> 8,1% за месяц</small></div><div><span>Среднее состояние</span><strong>84%</strong><small>По всем аккаунтам</small></div><div><span>Продления в квартале</span><strong>07</strong><small>2 требуют внимания</small></div></div><section className="panel table-panel client-table"><div className="table-head"><span>Клиент</span><span>Контакты</span><span>Компания</span><span>Отношения</span><span>Балл заявки</span><span>Состояние</span><span /></div>{clients.filter((client) => !search || `${client.name} ${client.company} ${client.email} ${client.phone || ''}`.toLowerCase().includes(search.toLowerCase())).map((client) => <div className="table-row" key={client.id}><span className="table-person"><span><strong>{client.name}</strong><small>{client.role}</small></span></span><span className="contact-cell"><a href={`tel:${client.phone || ''}`}>{client.phone || 'Телефон не указан'}</a><a href={`mailto:${client.email}`}>{client.email}</a></span><span className="muted-cell">{client.company}</span><span><span className="tag tag-blue">{client.status === 'Won' ? 'Клиент' : 'Потенциальный клиент'}</span></span><span><span className="score-pill">{client.score}</span></span><span><span className={`health-pill health-${client.health.toLowerCase().replace(' ', '-')}`}><i />{client.health === 'Healthy' ? 'Хорошее' : client.health === 'At risk' ? 'Под риском' : 'Новый'}</span></span><span className="client-action-shell"><button className="row-more" onClick={() => setOpenMenuId((current) => current === client.id ? null : client.id)} aria-label={`Действия для ${client.name}`} aria-expanded={openMenuId === client.id}><MoreHorizontal size={17} /></button>{openMenuId === client.id && <div className="client-action-menu"><button onClick={() => { setOpenMenuId(null); onEdit(client.id) }}><Pencil size={14} /> Редактировать</button><button className="danger" onClick={() => { setOpenMenuId(null); onDelete(client.id) }}><Trash2 size={14} /> Удалить</button></div>}</span></div>)}</section></section>
}

function DealsPage({ leads, onStatus, onAssignee, onAdd, onEdit, onDelete, onOpenLead, onToast }: { leads: Lead[]; onStatus: (id: number, status: LeadStatus) => void; onAssignee: (id: number, assignee: string) => void; onAdd: () => void; onEdit: (id: number) => void; onDelete: (id: number) => void; onOpenLead: (id: number) => void; onToast: (message: string) => void }) {
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><CircleDollarSign size={14} /> Рабочее пространство выручки</div><h1>Сделки</h1><p>Видьте, что движется, где всё застопорилось и какое действие нужно дальше.</p></div><button className="button button-dark" onClick={onAdd}><Plus size={17} /> Новая сделка</button></div><div className="deal-funnel"><div className="funnel-head"><span>Процесс продажи</span><span>Взвешенная воронка <strong>{money(12640000)}</strong></span></div><div className="funnel-track">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage, index) => <div key={stage} className={`funnel-segment funnel-${index}`}><strong>{leads.filter((lead) => lead.status === stage).length}</strong><span>{statusLabel(stage)}</span></div>)}</div></div><section className="panel table-panel deal-table"><div className="table-head"><span>Возможность</span><span>Ответственный</span><span>Этап</span><span>Дата закрытия</span><span>Сумма</span><span /></div>{leads.map((lead) => <div className="table-row" key={lead.id}><span className="table-person"><span><strong>{lead.company}</strong><small>{lead.name}</small></span></span><span><select value={lead.assignee} onChange={(event) => onAssignee(lead.id, event.target.value)} aria-label={`Ответственный за ${lead.company}`}>{teamMembers.map((member) => <option key={member}>{member}</option>)}</select></span><span><select value={lead.status} onChange={(event) => { onStatus(lead.id, event.target.value as LeadStatus); onToast(`Этап сделки обновлён для ${lead.company}`) }} aria-label={`Этап сделки для ${lead.company}`}><option value="New">Новая</option><option value="Qualified">Квалификация</option><option value="Proposal">Предложение</option><option value="Negotiation">Переговоры</option><option value="Won">Успешно</option></select></span><span className="muted-cell">{formatDate(lead.closeDate)}</span><span className="value-cell">{money(lead.value)}</span><span className="deal-action-shell"><button className="row-more" onClick={() => setOpenMenuId((current) => current === lead.id ? null : lead.id)} aria-label={`Действия для сделки ${lead.company}`} aria-expanded={openMenuId === lead.id}><MoreHorizontal size={17} /></button>{openMenuId === lead.id && <div className="deal-action-menu"><button onClick={() => { setOpenMenuId(null); onEdit(lead.id) }}><Pencil size={14} /> Редактировать</button><button className="danger" onClick={() => { setOpenMenuId(null); onDelete(lead.id) }}><Trash2 size={14} /> Удалить</button><button onClick={() => { setOpenMenuId(null); onOpenLead(lead.id) }}><ArrowUpRight size={14} /> Открыть заявку</button></div>}</span></div>)}</section></section>
}

function TasksPage({ tasks, onToggleTask, onAdd, taskFilter, onFilter }: { tasks: Task[]; onToggleTask: (id: number) => void; onAdd: () => void; taskFilter: TaskFilter; onFilter: () => void }) {
  const visibleTasks = tasks.filter((task) => taskFilter === 'all' || (taskFilter === 'open' ? !task.done : task.done))
  const filterLabel = taskFilter === 'all' ? 'Все задачи' : taskFilter === 'open' ? 'Открытые' : 'Выполненные'
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><ClipboardList size={14} /> Выполнение</div><h1>Задачи</h1><p>Небольшие понятные действия, которые двигают работу с клиентами.</p></div><button className="button button-dark" onClick={onAdd}><Plus size={17} /> Новая задача</button></div><div className="tasks-layout"><section className="panel task-board"><div className="task-board-head"><div><h2>Моя работа</h2><span>29 ноября – 6 декабря 2026</span></div><button className="filter-button" onClick={onFilter}><Filter size={15} /> {filterLabel}</button></div><div className="task-date"><span>Сегодня</span><span className="date-line" /></div>{visibleTasks.map((task) => <div className={`task-card ${task.done ? 'task-card-done' : ''}`} key={task.id}><button className={`task-check ${task.done ? 'checked' : ''}`} onClick={() => onToggleTask(task.id)} aria-label={`Отметить задачу ${task.done ? 'как открытую' : 'выполненной'}`}>{task.done && <Check size={13} />}</button><div><strong>{task.title}</strong><small>{task.client} · {task.assignee}</small></div><div className="task-tags"><span className="tag tag-blue">{task.category}</span><span className={`tag tag-${task.priority.toLowerCase()}`}>{priorityLabel(task.priority)}</span></div><span className="task-card-date"><Clock3 size={14} />{task.date}</span><button className="row-more" onClick={() => window.alert(`Задача: ${task.title}\nКлиент: ${task.client}\nОтветственный: ${task.assignee}\nТип: ${task.category}\nКомментарий: ${task.comment || 'не добавлен'}`)} aria-label={`Подробнее о задаче ${task.title}`}><MoreHorizontal size={17} /></button></div>)}</section><aside className="panel task-summary"><div className="summary-circle"><strong>{tasks.filter((task) => task.done).length}</strong><span>из {tasks.length}<br />готово</span></div><h3>Эта неделя</h3><div className="summary-stat"><span>Высокий приоритет</span><strong>{tasks.filter((task) => task.priority === 'High' && !task.done).length}</strong></div><div className="summary-stat"><span>На сегодня</span><strong>03</strong></div><div className="summary-stat"><span>Просрочено</span><strong className="red-text">00</strong></div><div className="summary-tip"><Sparkles size={16} /><span>Оставьте время для звонка с Алией сегодня.</span></div></aside></div></section>
}

function ReportsPage({ leads, pipelineValue, onToast, onNavigate }: { leads: Lead[]; pipelineValue: number; onToast: (message: string) => void; onNavigate: (page: Page) => void }) {
  const [expandedMonth, setExpandedMonth] = useState('2026-12')
  const [expandedWeek, setExpandedWeek] = useState<string | null>(null)
  const [reportRange, setReportRange] = useState<ReportRange>('6m')
  const [showReportRange, setShowReportRange] = useState(false)
  const [showFunnelMenu, setShowFunnelMenu] = useState(false)
  const [funnelUpdated, setFunnelUpdated] = useState(false)
  const won = leads.filter((lead) => lead.status === 'Won').length
  const visiblePeriods = reportRange === '30d' ? reportPeriods.slice(-1) : reportPeriods
  const totalRevenue = visiblePeriods.reduce((sum, period) => sum + period.revenue, 0)
  const currentMonth = visiblePeriods[visiblePeriods.length - 1]
  const reportRangeLabel = reportRange === '30d' ? 'Последние 30 дней' : reportRange === '6m' ? 'Последние 6 месяцев' : 'За весь период'
  const conversionTrend = [18, 20, 22, 19, 27, 24.6]

  const toggleMonth = (monthId: string) => {
    setExpandedMonth((current) => current === monthId ? '' : monthId)
    setExpandedWeek(null)
  }

  const toggleWeek = (weekId: string) => setExpandedWeek((current) => current === weekId ? null : weekId)

  const selectReportRange = (range: ReportRange) => {
    setReportRange(range)
    setShowReportRange(false)
    setExpandedMonth(range === '30d' ? '2026-12' : '')
    setExpandedWeek(null)
  }

  const refreshFunnel = () => {
    setFunnelUpdated(true)
    setShowFunnelMenu(false)
    onToast('Воронка пересчитана по текущим заявкам')
  }

  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><TrendingUp size={14} /> Снимок эффективности</div><h1>Отчёты</h1><p>Понимайте динамику продаж и отношений с клиентами.</p></div><div className="period-shell"><button className="button button-secondary" onClick={() => setShowReportRange((current) => !current)} aria-expanded={showReportRange}><CalendarDays size={16} /> {reportRangeLabel} <ChevronDown size={14} /></button>{showReportRange && <div className="period-menu report-range-menu" role="menu" aria-label="Период отчёта"><button className={reportRange === '30d' ? 'active' : ''} onClick={() => selectReportRange('30d')}>Последние 30 дней</button><button className={reportRange === '6m' ? 'active' : ''} onClick={() => selectReportRange('6m')}>Последние 6 месяцев</button><button className={reportRange === 'all' ? 'active' : ''} onClick={() => selectReportRange('all')}>За весь период</button></div>}</div></div><section className="panel report-card report-table-card"><div className="panel-header report-table-header"><div><h2>Выручка и конверсия в успех</h2><span>Откройте месяц, а затем любую неделю, чтобы увидеть детали.</span></div><div className="report-summary"><strong>{money(totalRevenue)}</strong><small>{reportRangeLabel.toLowerCase()}</small></div></div><div className="report-kpis"><div><span>Текущий месяц</span><strong>{money(currentMonth.revenue)}</strong><small>{currentMonth.conversion}% конверсия</small></div><div><span>Успешные сделки</span><strong>{currentMonth.wonDeals}</strong><small>из {currentMonth.opportunities} возможностей</small></div><div><span>Средний чек</span><strong>{money(currentMonth.avgDeal)}</strong><small>в декабре</small></div><div><span>По CRM сейчас</span><strong>{money(pipelineValue)}</strong><small>{won} закрыто успешно</small></div></div><div className="report-table-wrap"><table className="report-table"><thead><tr><th>Период</th><th>Выручка</th><th>Успешные сделки</th><th>Возможности</th><th>Конверсия</th><th>Средний чек</th><th aria-label="Открыть период" /></tr></thead><tbody>{visiblePeriods.map((period) => <Fragment key={period.id}><tr className={`report-table-row report-month-row ${expandedMonth === period.id ? 'is-expanded' : ''}`}><td><button className="report-period-button" onClick={() => toggleMonth(period.id)}><ChevronDown size={15} className={expandedMonth === period.id ? 'is-open' : ''} /><span><strong>{period.label}</strong><small>Месяц · {period.weeks.length} недель</small></span></button></td><td className="report-money">{money(period.revenue)}</td><td>{period.wonDeals}</td><td>{period.opportunities}</td><td><span className="conversion-pill">{period.conversion}%</span></td><td>{money(period.avgDeal)}</td><td><button className="row-more" onClick={() => { toggleMonth(period.id); onToast(`Открыт отчёт за ${period.label}`) }} aria-label={`Открыть отчёт за ${period.label}`}><MoreHorizontal size={17} /></button></td></tr>{expandedMonth === period.id && period.weeks.map((week) => <Fragment key={week.id}><tr className={`report-table-row report-week-row ${expandedWeek === week.id ? 'is-expanded' : ''}`}><td><button className="report-period-button report-week-button" onClick={() => toggleWeek(week.id)}><ChevronDown size={14} className={expandedWeek === week.id ? 'is-open' : ''} /><span><strong>{week.label}</strong><small>{week.range}</small></span></button></td><td className="report-money">{money(week.revenue)}</td><td>{week.wonDeals}</td><td>{week.opportunities}</td><td><span className="conversion-pill">{week.conversion}%</span></td><td>{money(week.avgDeal)}</td><td><button className="week-open-label" onClick={() => toggleWeek(week.id)} aria-expanded={expandedWeek === week.id}>{expandedWeek === week.id ? 'Скрыть' : 'Подробнее'}</button></td></tr>{expandedWeek === week.id && <tr className="report-detail-row" key={`${week.id}-detail`}><td colSpan={7}><div className="report-week-detail"><div className="report-detail-heading"><span className="eyebrow">Подробности недели</span><strong>{week.range}</strong><p>{week.note}</p><span className="report-signal">{getWeekDetail(week).signal}</span></div><div className="week-detail-stats"><span><small>Клиент</small><strong>{getWeekDetail(week).account}</strong></span><span><small>Ответственный</small><strong>{getWeekDetail(week).owner}</strong></span><span><small>Этап</small><strong>{getWeekDetail(week).stage}</strong></span><span><small>Следующий шаг</small><strong>{getWeekDetail(week).nextAction}</strong></span></div></div></td></tr>}</Fragment>)}</Fragment>)}</tbody></table></div></section><div className="report-grid report-secondary-grid"><div className="panel report-card"><div className="panel-header"><div><h2>Воронка по этапам</h2><span>{funnelUpdated ? 'Только что пересчитано' : 'Текущие открытые возможности'}</span></div><div className="report-action-shell"><button className="icon-button compact-icon" onClick={() => setShowFunnelMenu((current) => !current)} aria-label="Действия с воронкой" aria-expanded={showFunnelMenu}><MoreHorizontal size={17} /></button>{showFunnelMenu && <div className="report-action-menu"><button onClick={refreshFunnel}>Пересчитать воронку</button><button onClick={() => { setShowFunnelMenu(false); onNavigate('Deals') }}>Открыть сделки</button><button onClick={() => { setShowFunnelMenu(false); onToast('Сводка воронки подготовлена') }}>Подготовить сводку</button></div>}</div></div><div className="report-rows">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage, index) => <div className="report-row" key={stage}><span className={`stage-dot stage-${stage}`} /> <span>{statusLabel(stage)}</span><div className="report-progress"><i style={{ width: `${[34, 57, 72, 46, 90][index]}%` }} /></div><strong>{money(leads.filter((lead) => lead.status === stage).reduce((sum, lead) => sum + lead.value, 0))}</strong></div>)}</div></div><div className="panel report-card conversion-card"><div className="eyebrow">Конверсия в успех сейчас</div><strong>{won ? '24,6%' : '0%'}</strong><span>По {leads.length} отслеживаемым сделкам</span><div className="conversion-trend"><div className="mini-spark-head"><span>По неделям</span><span>25 ноя — 30 ноя</span></div><div className="mini-spark">{conversionTrend.map((value, index) => <span key={index} style={{ height: `${Math.max(18, value / 30 * 100)}%` }} title={`${value}%`} aria-label={`${value}% на ${['25 ноя', '26 ноя', '27 ноя', '28 ноя', '29 ноя', '30 ноя'][index]}`} />)}</div><div className="mini-spark-labels">{['25', '26', '27', '28', '29', '30'].map((label) => <span key={label}>{label}</span>)}</div></div></div></div></section>
}

function SettingsPage({ onToast, onOpenInstruction }: { onToast: (message: string) => void; onOpenInstruction: () => void }) {
  const [saved, setSaved] = useState(false)
  const [stageNames, setStageNames] = useState(['Новая заявка', 'Квалификация', 'Предложение', 'Переговоры', 'Успешно'])
  const [openStageMenu, setOpenStageMenu] = useState<string | null>(null)
  const [editingStage, setEditingStage] = useState<string | null>(null)
  const [stageDraft, setStageDraft] = useState('')

  const startRenameStage = (stage: string) => {
    setEditingStage(stage)
    setStageDraft(stage)
    setOpenStageMenu(null)
  }

  const saveStageName = (stage: string) => {
    const nextName = stageDraft.trim()
    if (!nextName) return
    setStageNames((current) => current.map((item) => item === stage ? nextName : item))
    setEditingStage(null)
    onToast(`Этап переименован: «${nextName}»`)
  }

  const copyStageName = async (stage: string) => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(stage)
      onToast(`Название этапа «${stage}» скопировано`)
    } catch {
      onToast(`Название этапа: «${stage}»`)
    }
    setOpenStageMenu(null)
  }

  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><Settings size={14} /> Настройка рабочего пространства</div><h1>Настройки</h1><p>Настройте, как команда сохраняет контекст, ведёт сделки и получает подсказки.</p></div><button className="button button-dark" onClick={() => { setSaved(true); onToast('Настройки сохранены') }}>{saved ? <Check size={16} /> : null}{saved ? 'Сохранено' : 'Сохранить изменения'}</button></div><div className="settings-layout"><section className="panel settings-card"><div className="settings-section"><div><h2>Данные рабочего пространства</h2><p>Эти данные появляются в рабочем пространстве и клиентских выгрузках.</p></div><div className="form-grid"><label>Название пространства<input defaultValue="Qazaq Digital" /></label><label>Валюта по умолчанию<select defaultValue="KZT"><option>KZT — Казахстанский тенге</option></select></label><label className="full">Описание пространства<textarea defaultValue="Рабочее пространство digital-агентства и консалтинговой команды в Казахстане." /></label></div></div><div className="settings-section"><div><h2>Этапы сделки</h2><p>Короткий процесс помогает всегда видеть следующий шаг.</p></div><div className="settings-stage-list">{stageNames.map((stage, index) => <div key={`${stage}-${index}`}><span className={`stage-dot stage-${index}`} />{editingStage === stage ? <input className="stage-name-input" value={stageDraft} onChange={(event) => setStageDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') saveStageName(stage); if (event.key === 'Escape') setEditingStage(null) }} autoFocus /> : <strong>{stage}</strong>}<GripIcon /><span className="settings-stage-shell"><button className="row-more" onClick={() => setOpenStageMenu((current) => current === stage ? null : stage)} aria-label={`Действия этапа ${stage}`} aria-expanded={openStageMenu === stage}><MoreHorizontal size={17} /></button>{openStageMenu === stage && <div className="settings-stage-menu"><button onClick={() => startRenameStage(stage)}><Pencil size={14} /> Переименовать</button><button onClick={() => copyStageName(stage)}><ClipboardList size={14} /> Скопировать название</button></div>}</span>{editingStage === stage && <button className="stage-save-button" onClick={() => saveStageName(stage)} aria-label={`Сохранить название этапа ${stage}`}><Check size={14} /></button>}</div>)}</div></div></section><aside className="panel settings-aside"><div className="settings-icon"><Sparkles size={19} /></div><h3>Пусть CRM работает как ваша команда</h3><p>Добавьте поля и подсказки, которые помогают ответить на главный вопрос: что делать дальше?</p><button className="text-button" onClick={onOpenInstruction}>Открыть инструкцию <ArrowUpRight size={15} /></button></aside></div></section>
}

function GripIcon() { return <span className="grip-icon">⠿</span> }

function NotificationPanel({ onClose, onToast }: { onClose: () => void; onToast: (message: string) => void }) {
  return <div className="floating-panel notification-panel"><div className="floating-panel-head"><strong>Уведомления</strong><button className="text-button" onClick={() => { onToast('Все уведомления отмечены прочитанными'); onClose() }}>Прочитать все</button></div><button className="notification-item" onClick={() => { onToast('Открыта заявка Алии Сапаровой'); onClose() }}><span className="notification-dot" /><span><strong>Алия открыла предложение</strong><small>Qazaq Digital · 12 минут назад</small></span></button><button className="notification-item" onClick={() => { onToast('Напоминание добавлено в задачи'); onClose() }}><span className="notification-dot peach" /><span><strong>Через час запланирован звонок</strong><small>Сегодня · 15:00</small></span></button><div className="floating-panel-foot">Новых уведомлений: 2</div></div>
}

function ProfileMenu({ onNavigate, onToast }: { onNavigate: (page: Page) => void; onToast: (message: string) => void }) {
  return <div className="floating-panel profile-menu"><div className="profile-menu-head"><span className="avatar avatar-small avatar-lilac">АК</span><span><strong>Алия Касымова</strong><small>Владелец рабочего пространства</small></span></div><button onClick={() => onNavigate('Settings')}><Settings size={15} />Настройки профиля</button><button onClick={() => onToast('Ссылка на профиль скопирована')}><UserRound size={15} />Скопировать профиль</button><button onClick={() => onToast('Выход доступен после подключения аккаунта')}><ArrowDownRight size={15} />Выйти</button></div>
}

function AIInsightsModal({ onClose, onNavigate, onToast }: { onClose: () => void; onNavigate: (page: Page) => void; onToast: (message: string) => void }) {
  const recommendations = [
    { score: 90, company: 'Qazaq Digital', title: 'Свяжитесь с Алией сегодня', detail: 'Предложение открывали дважды. Короткий звонок может перевести сделку в переговоры.', action: 'Открыть заявки', page: 'Leads' as Page },
    { score: 85, company: 'Nomad Growth', title: 'Отправьте обновлённое предложение', detail: 'Клиент ждёт расчёт по рекламным каналам — лучше закрыть вопрос до конца недели.', action: 'Открыть сделки', page: 'Deals' as Page },
    { score: 76, company: 'Alatau Finance', title: 'Проверьте бюджет проекта', detail: 'Сделка на этапе переговоров. Уточнение бюджета снизит риск задержки решения.', action: 'Посмотреть сделки', page: 'Deals' as Page },
  ]
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal ai-insights-modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow"><Sparkles size={14} /> AI-инсайты</span><h2>Три рекомендации для команды</h2><p>Подсказки по сделкам, которым сейчас нужен следующий шаг.</p></div><button className="icon-button" onClick={onClose} aria-label="Закрыть"><X size={18} /></button></div><div className="ai-insight-summary"><span className="insight-icon"><Sparkles size={17} /></span><span><strong>Готово 3 рекомендации</strong><small>Приоритет рассчитан по активности, этапу и вероятности успеха.</small></span></div><div className="ai-insight-list">{recommendations.map((recommendation) => <article className="ai-insight-item" key={recommendation.company}><div className="ai-insight-item-head"><span className="ai-insight-score">{recommendation.score}</span><div><strong>{recommendation.title}</strong><small>{recommendation.company}</small></div></div><p>{recommendation.detail}</p><button className="text-button" onClick={() => onNavigate(recommendation.page)}>{recommendation.action} <ArrowUpRight size={15} /></button></article>)}</div><div className="modal-footer"><button className="button button-secondary" onClick={() => onToast('Рекомендации обновлены')}>Обновить рекомендации</button><button className="button button-dark" onClick={onClose}>Понятно</button></div></div></div>
}

function WorkspaceMenu({ workspaces, activeWorkspaceId, onClose, onSelect, onAdd }: { workspaces: Workspace[]; activeWorkspaceId: string; onClose: () => void; onSelect: (id: string) => void; onAdd: () => void }) {
  return <div className="workspace-popover"><div className="floating-panel workspace-menu"><div className="floating-panel-head"><strong>Рабочие пространства</strong><button className="icon-button compact-icon" onClick={onClose} aria-label="Закрыть"><X size={15} /></button></div>{workspaces.map((workspace) => <button className={`workspace-option ${workspace.id === activeWorkspaceId ? 'active' : ''}`} key={workspace.id} onClick={() => onSelect(workspace.id)}><span className="workspace-avatar">{workspace.initials}</span><span><strong>{workspace.name}</strong><small>{workspace.id === activeWorkspaceId ? 'Текущее пространство' : workspace.description}</small></span>{workspace.id === activeWorkspaceId && <Check size={15} />}</button>)}<button className="workspace-option" onClick={onAdd}><span className="workspace-avatar workspace-new">+</span><span><strong>Добавить пространство</strong><small>Создать отдельную команду</small></span></button></div></div>
}

function WorkspaceCreateModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (workspace: Workspace) => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const canSubmit = name.trim().length > 1
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit) return
    const cleanName = name.trim()
    const initials = cleanName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
    onSubmit({ id: `workspace-${Date.now()}`, name: cleanName, description: description.trim() || 'Новое рабочее пространство', initials })
  }
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal workspace-create-modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow"><Plus size={14} /> Новое пространство</span><h2>Добавить пространство</h2><p>Создайте отдельную рабочую среду для другой команды или проекта.</p></div><button className="icon-button" onClick={onClose} aria-label="Закрыть"><X size={18} /></button></div><form onSubmit={submit}><div className="modal-form-grid"><label className="full">Название пространства<input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="например, Nomad Growth" required /></label><label className="full">Описание <span className="optional-label">необязательно</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="например, команда маркетинга и аналитики" rows={3} /></label></div><div className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Отмена</button><button type="submit" className="button button-dark" disabled={!canSubmit}>Создать пространство <Check size={16} /></button></div></form></div></div>
}

function HelpModal({ onClose }: { onClose: () => void }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal help-modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow"><HelpCircle size={14} /> Центр помощи</span><h2>Как работать в CRM</h2><p>Короткая подсказка по основным действиям.</p></div><button className="icon-button" onClick={onClose} aria-label="Закрыть"><X size={18} /></button></div><div className="help-list"><div><strong>Поиск по CRM</strong><span>Введите имя, компанию или должность в верхней строке. Быстрый вызов — Ctrl/⌘ K.</span></div><div><strong>Заявки и сделки</strong><span>Открывайте карточку, меняйте этап и добавляйте новую запись через кнопки «+».</span></div><div><strong>Задачи</strong><span>Нажмите на кружок у задачи, чтобы отметить её выполненной.</span></div></div><div className="modal-footer"><button className="button button-dark" onClick={onClose}>Понятно</button></div></div></div>
}

function InstructionModal({ onClose }: { onClose: () => void }) {
  const sections = [
    { title: '1. Начните с дашборда', body: 'На дашборде выберите период справа сверху: сегодня, последние 7 или 30 дней, весь период или конкретную дату. Карточки показывают сумму воронки, успешные сделки и открытые задачи.' },
    { title: '2. Ведите заявки', body: 'В разделе «Заявки» используйте поиск и фильтры. Нажмите на строку, чтобы открыть профиль: там можно написать клиенту, запланировать задачу, изменить контакт, скопировать данные и перевести заявку на другой этап.' },
    { title: '3. Работайте со сделками', body: 'В «Сделках» назначьте ответственного, выберите этап, укажите ориентировочную дату закрытия и сумму. Меню «…» открывает редактирование, удаление и переход в профиль заявки.' },
    { title: '4. Планируйте задачи', body: 'Создайте задачу с названием, клиентом, датой, приоритетом, ответственным и типом. Комментарий необязателен. Кружок слева отмечает задачу выполненной.' },
    { title: '5. Читайте отчёты', body: 'В «Отчётах» выберите период, раскройте нужный месяц и неделю. Внутри недели доступны выручка, конверсия, средний чек, клиент, ответственный и следующий шаг.' },
    { title: '6. Настройте рабочее пространство', body: 'В «Настройках» обновите название, валюту и описание команды. В блоке этапов меню «…» позволяет переименовать этап или скопировать его название.' },
  ]
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal instruction-modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow"><ClipboardList size={14} /> Инструкция по CRM</span><h2>Как работать в Qazaq Digital</h2><p>Короткое руководство по ежедневной работе в системе.</p></div><button className="icon-button" onClick={onClose} aria-label="Закрыть инструкцию"><X size={18} /></button></div><div className="instruction-list">{sections.map((section) => <article key={section.title}><strong>{section.title}</strong><p>{section.body}</p></article>)}</div><div className="modal-footer"><button className="button button-dark" onClick={onClose}>Понятно</button></div></div></div>
}

function DealEditModal({ lead, onClose, onSubmit }: { lead: Lead; onClose: () => void; onSubmit: (changes: Pick<Lead, 'assignee' | 'status' | 'closeDate' | 'value' | 'comment'>) => void }) {
  const [assignee, setAssignee] = useState(lead.assignee)
  const [status, setStatus] = useState<LeadStatus>(lead.status)
  const [closeDate, setCloseDate] = useState(lead.closeDate)
  const [value, setValue] = useState(String(lead.value))
  const [comment, setComment] = useState(lead.comment || '')
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit({ assignee, status, closeDate, value: Number(value) || 0, comment: comment.trim() || undefined })
  }
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal deal-edit-modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow"><Pencil size={14} /> Карточка сделки</span><h2>Редактировать сделку</h2><p>{lead.company} · {lead.name}</p></div><button className="icon-button" onClick={onClose} aria-label="Закрыть"><X size={18} /></button></div><form onSubmit={submit}><div className="modal-form-grid"><label>Ответственный<select value={assignee} onChange={(event) => setAssignee(event.target.value)}>{teamMembers.map((member) => <option key={member}>{member}</option>)}</select></label><label>Этап сделки<select value={status} onChange={(event) => setStatus(event.target.value as LeadStatus)}><option value="New">Новая</option><option value="Qualified">Квалификация</option><option value="Proposal">Предложение</option><option value="Negotiation">Переговоры</option><option value="Won">Успешно</option></select></label><label>Ориентировочная дата закрытия<input type="date" value={closeDate} onChange={(event) => setCloseDate(event.target.value)} /></label><label>Сумма сделки<input type="number" value={value} onChange={(event) => setValue(event.target.value)} /></label><label className="full">Комментарий <span className="optional-label">необязательно</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Добавьте детали или следующий шаг" rows={3} /></label></div><div className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Отмена</button><button type="submit" className="button button-dark">Сохранить изменения <Check size={16} /></button></div></form></div></div>
}

function ClientEditModal({ lead, onClose, onSubmit }: { lead: Lead; onClose: () => void; onSubmit: (changes: Pick<Lead, 'name' | 'company' | 'role' | 'email' | 'phone'>) => void }) {
  const [name, setName] = useState(lead.name)
  const [company, setCompany] = useState(lead.company)
  const [role, setRole] = useState(lead.role)
  const [phone, setPhone] = useState(lead.phone || '')
  const [email, setEmail] = useState(lead.email)
  const canSubmit = name.trim() && company.trim() && email.trim()
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit) return
    onSubmit({ name: name.trim(), company: company.trim(), role: role.trim() || 'Контакт', phone: phone.trim() || undefined, email: email.trim() })
  }
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal client-edit-modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow"><Pencil size={14} /> Карточка клиента</span><h2>Редактировать клиента</h2><p>Обновите контактные данные и информацию о компании.</p></div><button className="icon-button" onClick={onClose} aria-label="Закрыть"><X size={18} /></button></div><form onSubmit={submit}><div className="modal-form-grid"><label>Имя контакта<input autoFocus value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Компания<input value={company} onChange={(event) => setCompany(event.target.value)} required /></label><label>Должность<input value={role} onChange={(event) => setRole(event.target.value)} /></label><label>Телефон<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+7 (___) ___-__-__" /></label><label className="full">Электронная почта<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label></div><div className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Отмена</button><button type="submit" className="button button-dark" disabled={!canSubmit}>Сохранить изменения <Check size={16} /></button></div></form></div></div>
}

function NewLeadModal({ mode, onClose, onSubmit }: { mode: Exclude<ModalMode, 'task'>; onClose: () => void; onSubmit: (lead: Lead) => void }) {
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [value, setValue] = useState('2500000')
  const [assignee, setAssignee] = useState('Алия Касымова')
  const [dealStatus, setDealStatus] = useState<LeadStatus>('Proposal')
  const [closeDate, setCloseDate] = useState('2026-12-15')
  const [comment, setComment] = useState('')
  const canSubmit = name.trim() && company.trim()
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit) return
    const formData = new FormData(event.currentTarget)
    const submittedCloseDate = String(formData.get('closeDate') || closeDate)
    const submittedComment = String(formData.get('comment') || comment).trim()
    const initials = name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
    const isClient = mode === 'client'
    onSubmit({ id: Date.now(), name, company, role: isClient ? role.trim() || 'Клиент' : 'Новый контакт', email: email || 'hello@company.kz', phone: phone || undefined, assignee: isDeal ? assignee : 'Алия Касымова', closeDate: submittedCloseDate, comment: isDeal ? submittedComment || undefined : undefined, value: Number(value) || 0, status: isClient ? 'Won' : isDeal ? dealStatus : 'New', score: isClient ? 88 : 70, lastTouch: 'Сегодня', color: isClient ? '#c5e9d3' : '#f3d9a4', initials, nextAction: isClient ? 'Продолжить сопровождение' : isDeal ? 'Подготовить предложение' : 'Квалифицировать заявку', priority: 'Medium' })
  }
  const title = mode === 'client' ? 'Добавить клиента' : mode === 'deal' ? 'Новая сделка' : 'Добавить заявку'
  const eyebrow = mode === 'client' ? 'Новая запись клиента' : mode === 'deal' ? 'Новая запись в выручке' : 'Новая запись в воронке'
  const isClient = mode === 'client'
  const isDeal = mode === 'deal'
  return <div className="modal-backdrop" onMouseDown={onClose}><div className={`modal ${isDeal ? 'deal-modal' : ''}`} onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow"><Plus size={14} /> {eyebrow}</span><h2>{title}</h2><p>Сохраним достаточно контекста, чтобы следующий контакт был понятен.</p></div><button className="icon-button" onClick={onClose} aria-label="Закрыть"><X size={18} /></button></div><form onSubmit={submit}><div className="modal-form-grid"><label>Имя контакта<input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="например, Алексей Иванов" required /></label><label>Компания<input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="например, Qazaq Digital" required /></label>{isClient && <label>Должность<input value={role} onChange={(event) => setRole(event.target.value)} placeholder="например, Директор по маркетингу" /></label>}<label>Электронная почта<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="aliya@company.kz" /></label><label>Телефон<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+7 (___) ___-__-__" /></label><label>Потенциальная сумма<input type="number" value={value} onChange={(event) => setValue(event.target.value)} /></label>{isDeal && <><label>Ответственный<select value={assignee} onChange={(event) => setAssignee(event.target.value)}>{teamMembers.map((member) => <option key={member}>{member}</option>)}</select></label><label>Этап сделки<select value={dealStatus} onChange={(event) => setDealStatus(event.target.value as LeadStatus)}><option value="New">Новая</option><option value="Qualified">Квалификация</option><option value="Proposal">Предложение</option><option value="Negotiation">Переговоры</option><option value="Won">Успешно</option></select></label><label>Ориентировочная дата закрытия<input name="closeDate" type="date" value={closeDate} onChange={(event) => setCloseDate(event.target.value)} onInput={(event) => setCloseDate(event.currentTarget.value)} /></label><label className="full">Комментарий <span className="optional-label">необязательно</span><textarea name="comment" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Добавьте детали, договорённости или следующий шаг" rows={3} /></label></>}</div><div className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Отмена</button><button type="submit" className="button button-dark" disabled={!canSubmit}>{mode === 'client' ? 'Добавить клиента' : mode === 'deal' ? 'Создать сделку' : 'Создать заявку'} <ChevronRight size={16} /></button></div></form></div></div>
}

function NewTaskModal({ lead, onClose, onSubmit }: { lead?: Lead | null; onClose: () => void; onSubmit: (task: Task) => void }) {
  const [title, setTitle] = useState(lead?.nextAction || '')
  const [client, setClient] = useState(lead?.name || '')
  const [dueDate, setDueDate] = useState(lead?.closeDate || '2026-12-05')
  const [priority, setPriority] = useState<Task['priority']>('Medium')
  const [category, setCategory] = useState<Task['category']>(lead ? 'Звонок' : 'Другое')
  const [assignee, setAssignee] = useState(lead?.assignee || 'Алия Касымова')
  const [comment, setComment] = useState(lead?.comment || '')
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !client.trim() || !dueDate) return
    onSubmit({ id: Date.now(), title: title.trim(), client: client.trim(), date: formatTaskDate(dueDate), dueDate, priority, category, assignee, comment: comment.trim() || undefined, done: false })
  }
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal task-modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow"><ClipboardList size={14} /> Новая задача</span><h2>Добавить задачу</h2><p>Запланируйте следующий понятный шаг по клиенту.</p></div><button className="icon-button" onClick={onClose} aria-label="Закрыть"><X size={18} /></button></div><form onSubmit={submit}><div className="modal-form-grid"><label>Название задачи<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="например, Позвонить клиенту" required /></label><label>Клиент<input value={client} onChange={(event) => setClient(event.target.value)} placeholder="например, Алия Сапарова" required /></label><label>Дата выполнения<input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} required /></label><label>Приоритет<select value={priority} onChange={(event) => setPriority(event.target.value as Task['priority'])}><option value="High">Высокий</option><option value="Medium">Средний</option><option value="Low">Низкий</option></select></label><label>Ответственный<select value={assignee} onChange={(event) => setAssignee(event.target.value)}><option>Алия Касымова</option><option>Мадина Омарова</option><option>Ермек Сейдахмет</option><option>Данияр Ахметов</option></select></label><label>Тип задачи<select value={category} onChange={(event) => setCategory(event.target.value as Task['category'])}><option>Звонок</option><option>Письмо</option><option>Встреча</option><option>Другое</option></select></label><label className="full">Комментарий <span className="optional-label">необязательно</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Добавьте детали, ссылку или ожидаемый результат" rows={3} /></label></div><div className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Отмена</button><button type="submit" className="button button-dark" disabled={!title.trim() || !client.trim() || !dueDate}>Добавить задачу <ChevronRight size={16} /></button></div></form></div></div>
}

export default App

createRoot(document.getElementById('root')!).render(<App />)
