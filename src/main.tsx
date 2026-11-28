import { useMemo, useState } from 'react'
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
  KanbanSquare,
  LayoutDashboard,
  ListFilter,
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
import './styles.css'

type Page = 'Dashboard' | 'Leads' | 'Clients' | 'Deals' | 'Tasks' | 'Reports' | 'Settings'
type LeadStatus = 'New' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Won'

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

type Lead = {
  id: number
  name: string
  company: string
  role: string
  email: string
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
  priority: 'High' | 'Medium' | 'Low'
  done: boolean
}

const initialLeads: Lead[] = [
  { id: 1, name: 'Gabriela Christiansen', company: 'Consolidated', role: 'Менеджер по закупкам', email: 'gabriela@consolidated.com', value: 50000, status: 'Qualified', score: 90, lastTouch: 'Сегодня, 09:20', color: '#d6ef76', initials: 'GC', nextAction: 'Первый звонок клиенту', priority: 'High' },
  { id: 2, name: 'Marty Lottenberg', company: 'Omimex Canada Ltd', role: 'Директор по маркетингу', email: 'miguel.madira@corporation.com', value: 32000, status: 'Proposal', score: 85, lastTouch: 'Вчера', color: '#a7e5d8', initials: 'ML', nextAction: 'Отправить предложение', priority: 'High' },
  { id: 3, name: 'Jane Doe', company: 'Northstar Studio', role: 'Генеральный директор', email: 'jane@northstar.studio', value: 24000, status: 'Negotiation', score: 76, lastTouch: '28 мая', color: '#d7c4e9', initials: 'JD', nextAction: 'Проверить бюджет', priority: 'Medium' },
  { id: 4, name: 'Halle Griffiths', company: 'Brightline Health', role: 'Руководитель роста', email: 'halle@brightline.health', value: 18000, status: 'New', score: 68, lastTouch: '27 мая', color: '#f5b7b2', initials: 'HG', nextAction: 'Квалифицировать заявку', priority: 'Medium' },
  { id: 5, name: 'Jack Donovan', company: 'Acme Holdings', role: 'Генеральный директор', email: 'jack@acmeholdings.com', value: 12000, status: 'Won', score: 95, lastTouch: '25 мая', color: '#cde5f3', initials: 'JD', nextAction: 'Начать подключение', priority: 'Low' },
]

const initialTasks: Task[] = [
  { id: 1, title: 'Первый звонок клиенту', client: 'Gabriela Christiansen', date: 'Сегодня · 15:00', priority: 'High', done: false },
  { id: 2, title: 'Отправить обновлённое предложение', client: 'Marty Lottenberg', date: 'Завтра · 10:30', priority: 'High', done: false },
  { id: 3, title: 'Проверить объём проекта', client: 'Jane Doe', date: 'Чт · 13:00', priority: 'Medium', done: false },
  { id: 4, title: 'Обновить заметки в CRM', client: 'Halle Griffiths', date: 'Пт · 09:00', priority: 'Low', done: true },
]

const navItems: { label: Page; icon: typeof LayoutDashboard; section?: string }[] = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Leads', icon: Inbox },
  { label: 'Clients', icon: UsersRound },
  { label: 'Deals', icon: CircleDollarSign },
  { label: 'Tasks', icon: ClipboardList },
  { label: 'Reports', icon: TrendingUp },
  { label: 'Settings', icon: Settings, section: 'Workspace' },
]

const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)

function App() {
  const [page, setPage] = useState<Page>('Dashboard')
  const [leads, setLeads] = useState(initialLeads)
  const [tasks, setTasks] = useState(initialTasks)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [selectedLeadId, setSelectedLeadId] = useState(1)
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list')

  const filteredLeads = useMemo(() => {
    const query = search.toLowerCase().trim()
    if (!query) return leads
    return leads.filter((lead) => `${lead.name} ${lead.company} ${lead.role} ${lead.status}`.toLowerCase().includes(query))
  }, [leads, search])

  const selectedLead = leads.find((lead) => lead.id === selectedLeadId) ?? leads[0]
  const openTasks = tasks.filter((task) => !task.done).length
  const pipelineValue = leads.reduce((sum, lead) => sum + lead.value, 0)
  const addLead = (lead: Lead) => {
    setLeads((current) => [lead, ...current])
    setSelectedLeadId(lead.id)
    setShowModal(false)
    setPage('Leads')
  }

  const updateStatus = (id: number, status: LeadStatus) => {
    setLeads((current) => current.map((lead) => lead.id === id ? { ...lead, status } : lead))
  }

  const deleteLead = (id: number) => {
    const lead = leads.find((item) => item.id === id)
    if (!lead) return
    if (window.confirm(`Удалить ${lead.name} из воронки?`)) {
      setLeads((current) => current.filter((item) => item.id !== id))
      setSelectedLeadId(leads.find((item) => item.id !== id)?.id ?? 0)
    }
  }

  const toggleTask = (id: number) => setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task))

  return (
    <div className="app-shell">
      <Sidebar page={page} onNavigate={setPage} />
      <main className="main-shell">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark">✣</span> agency crm</div>
          <button className="mobile-menu" onClick={() => setShowMenu((value) => !value)} aria-label="Toggle navigation"><Menu size={20} /></button>
          <div className="crumbs"><span className="crumb-muted">Рабочее пространство</span><ChevronRight size={15} /><span>{pageLabel[page]}</span></div>
          <div className="topbar-actions">
            <label className="global-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Поиск по CRM" /><kbd>⌘ K</kbd></label>
            <button className="icon-button" aria-label="Help"><HelpCircle size={18} /></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><span /></button>
            <div className="profile-chip"><span className="avatar avatar-small avatar-lilac">AM</span><span className="profile-copy"><strong>Alex Morgan</strong><small>Owner</small></span><ChevronDown size={15} /></div>
          </div>
        </header>

        {showMenu && <div className="mobile-nav"><Sidebar page={page} onNavigate={(next) => { setPage(next); setShowMenu(false) }} /></div>}

        <div className="page-content">
          {page === 'Dashboard' && <Dashboard leads={leads} tasks={tasks} openTasks={openTasks} pipelineValue={pipelineValue} onNavigate={setPage} onAdd={() => setShowModal(true)} onToggleTask={toggleTask} />}
          {page === 'Leads' && <LeadsPage leads={filteredLeads} search={search} viewMode={viewMode} setViewMode={setViewMode} selectedLead={selectedLead} onSelect={setSelectedLeadId} onAdd={() => setShowModal(true)} onStatus={updateStatus} onDelete={deleteLead} />}
          {page === 'Clients' && <ClientsPage search={search} leads={filteredLeads} />}
          {page === 'Deals' && <DealsPage leads={leads} onStatus={updateStatus} />}
          {page === 'Tasks' && <TasksPage tasks={tasks} onToggleTask={toggleTask} onAdd={() => setShowModal(true)} />}
          {page === 'Reports' && <ReportsPage leads={leads} pipelineValue={pipelineValue} />}
          {page === 'Settings' && <SettingsPage />}
        </div>
      </main>
      {showModal && <NewLeadModal onClose={() => setShowModal(false)} onSubmit={addLead} />}
      {showMenu && <div className="mobile-backdrop" onClick={() => setShowMenu(false)} />}
    </div>
  )
}

function Sidebar({ page, onNavigate }: { page: Page; onNavigate: (page: Page) => void }) {
  return <aside className="sidebar">
    <div className="brand"><span className="brand-mark">✣</span><span>agency crm</span><span className="brand-square">⌁</span></div>
    <div className="sidebar-workspace"><span className="workspace-avatar">A</span><span><small>Рабочее пространство</small><strong>Brightline Studio</strong></span><ChevronDown size={14} /></div>
    <nav className="side-nav">
      <span className="nav-caption">Основное</span>
      {navItems.map(({ label, icon: Icon, section }) => <div key={label}>
        {section && <span className="nav-caption nav-caption-spaced">{section === 'Workspace' ? 'Рабочее пространство' : section}</span>}
        <button className={`nav-item ${page === label ? 'active' : ''}`} onClick={() => onNavigate(label)}><Icon size={18} /><span>{pageLabel[label]}</span>{label === 'Leads' && <em>12</em>}</button>
      </div>)}
    </nav>
    <div className="sidebar-spacer" />
    <div className="sidebar-note"><Sparkles size={16} /><div><strong>AI-инсайты</strong><small>Готово 3 рекомендации</small></div><ChevronRight size={15} /></div>
    <div className="sidebar-profile"><span className="avatar avatar-small avatar-mint">AM</span><span><strong>Alex Morgan</strong><small>alex@brightline.studio</small></span><MoreHorizontal size={16} /></div>
  </aside>
}

function Dashboard({ leads, tasks, openTasks, pipelineValue, onNavigate, onAdd, onToggleTask }: { leads: Lead[]; tasks: Task[]; openTasks: number; pipelineValue: number; onNavigate: (page: Page) => void; onAdd: () => void; onToggleTask: (id: number) => void }) {
  return <section className="dashboard-page">
    <div className="page-heading"><div><div className="eyebrow"><span className="status-dot dot-lime" /> Понедельник, 3 июня 2024</div><h1>Доброе утро, Алекс <span>✦</span></h1><p>Вот главное, что происходит с клиентами сегодня.</p></div><div className="heading-actions"><button className="button button-secondary"><CalendarDays size={16} /> Эта неделя <ChevronDown size={14} /></button><button className="button button-dark" onClick={onAdd}><Plus size={17} /> Новая заявка</button></div></div>
    <div className="metric-grid">
      <MetricCard title="Сумма в воронке" value={money(pipelineValue)} delta="18,4%" trend="up" icon={<CircleDollarSign size={18} />} tone="lime" note="к прошлому месяцу" />
      <MetricCard title="Успешно в этом месяце" value="$84,500" delta="12,8%" trend="up" icon={<Target size={18} />} tone="blue" note="к прошлому месяцу" />
      <MetricCard title="Открытые задачи" value={String(openTasks).padStart(2, '0')} delta="3 на сегодня" trend="neutral" icon={<ClipboardList size={18} />} tone="peach" note="держим темп" />
      <MetricCard title="Средний балл заявки" value="78" delta="5,2%" trend="up" icon={<Sparkles size={18} />} tone="lilac" note="к прошлому месяцу" />
    </div>
    <div className="main-grid">
      <section className="panel pipeline-panel"><PanelHeader title="Воронка продаж" meta="Все активные сделки" action="Открыть все" onAction={() => onNavigate('Deals')} /><div className="pipeline-value"><strong>{money(pipelineValue)}</strong><span><ArrowUpRight size={14} /> 18,4%</span></div><div className="pipeline-chart"><div className="pipeline-area" /><div className="chart-line" /><div className="chart-labels"><span>Янв</span><span>Фев</span><span>Мар</span><span>Апр</span><span>Май</span><span>Июн</span></div></div><div className="stage-row">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage, index) => <div key={stage} className="stage"><span className={`stage-bar stage-${index}`} /><div><strong>{leads.filter((lead) => lead.status === stage).length}</strong><small>{statusLabel(stage)}</small></div></div>)}</div></section>
      <section className="panel action-panel"><PanelHeader title="Фокус на сегодня" meta={`${openTasks} открытых задач`} action="Все задачи" onAction={() => onNavigate('Tasks')} /><div className="task-list">{tasks.slice(0, 3).map((task) => <TaskRow key={task.id} task={task} onToggle={() => onToggleTask(task.id)} />)}</div><button className="add-task-link" onClick={onNavigate.bind(null, 'Tasks')}><Plus size={15} /> Добавить задачу</button></section>
    </div>
    <div className="main-grid lower-grid">
      <section className="panel leads-panel"><PanelHeader title="Заявки, требующие внимания" meta="Приоритет по AI-оценке" action="Открыть заявки" onAction={() => onNavigate('Leads')} /><div className="lead-mini-list">{leads.filter((lead) => lead.status !== 'Won').slice(0, 4).map((lead) => <LeadMini key={lead.id} lead={lead} />)}</div></section>
      <section className="panel insight-panel"><div className="insight-icon"><Sparkles size={18} /></div><div><span className="eyebrow">Рекомендация AI</span><h3>Свяжитесь с Gabriela сегодня</h3><p>Она дважды открывала предложение и всё ещё находится в ожидаемом окне принятия решения. Короткий звонок может перевести сделку на переговоры.</p><button className="text-button" onClick={() => onNavigate('Leads')}>Открыть заявку <ArrowUpRight size={15} /></button></div></section>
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
  return <div className={`task-row ${task.done ? 'task-done' : ''}`}><button className={`task-check ${task.done ? 'checked' : ''}`} onClick={onToggle} aria-label={`Отметить задачу ${task.done ? 'как открытую' : 'выполненной'}`}>{task.done && <Check size={13} />}</button><div><strong>{task.title}</strong><small>{task.client}</small></div><div className="task-time"><span className={`priority-dot priority-${task.priority.toLowerCase()}`} />{task.date}</div></div>
}

function LeadMini({ lead }: { lead: Lead }) {
  return <div className="lead-mini"><span className="avatar" style={{ background: lead.color }}>{lead.initials}</span><div className="lead-mini-main"><strong>{lead.name}</strong><small>{lead.company} · {lead.nextAction}</small></div><span className="score-pill">{lead.score}</span><ChevronRight size={16} className="muted-icon" /></div>
}

function LeadsPage({ leads, search, viewMode, setViewMode, selectedLead, onSelect, onAdd, onStatus, onDelete }: { leads: Lead[]; search: string; viewMode: 'list' | 'board'; setViewMode: (mode: 'list' | 'board') => void; selectedLead: Lead; onSelect: (id: number) => void; onAdd: () => void; onStatus: (id: number, status: LeadStatus) => void; onDelete: (id: number) => void }) {
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><Inbox size={14} /> Рабочее пространство отношений</div><h1>Заявки</h1><p>Держите каждую возможность в движении и всегда видьте следующий шаг.</p></div><button className="button button-dark" onClick={onAdd}><Plus size={17} /> Новая заявка</button></div><div className="toolbar"><div className="toolbar-search"><Search size={16} /><input value={search} readOnly placeholder="Поиск заявок" /></div><button className="filter-button"><Filter size={16} /> Фильтры <span className="filter-count">2</span></button><div className="view-toggle"><button className={viewMode === 'list' ? 'selected' : ''} onClick={() => setViewMode('list')} aria-label="Список"><ListFilter size={16} /></button><button className={viewMode === 'board' ? 'selected' : ''} onClick={() => setViewMode('board')} aria-label="Доска"><KanbanSquare size={16} /></button></div></div>{viewMode === 'list' ? <div className="leads-layout"><section className="panel table-panel"><div className="table-head"><span>Заявка</span><span>Компания</span><span>Этап</span><span>Балл</span><span>Сумма</span><span /></div>{leads.map((lead) => <button className={`table-row ${selectedLead?.id === lead.id ? 'row-selected' : ''}`} key={lead.id} onClick={() => onSelect(lead.id)}><span className="table-person"><span className="avatar" style={{ background: lead.color }}>{lead.initials}</span><span><strong>{lead.name}</strong><small>{lead.role}</small></span></span><span className="muted-cell">{lead.company}</span><span><select value={lead.status} onChange={(event) => onStatus(lead.id, event.target.value as LeadStatus)} onClick={(event) => event.stopPropagation()}><option value="New">Новая</option><option value="Qualified">Квалификация</option><option value="Proposal">Предложение</option><option value="Negotiation">Переговоры</option><option value="Won">Успешно</option></select></span><span><span className={`score-pill ${lead.score >= 85 ? 'score-good' : ''}`}>{lead.score}</span></span><span className="value-cell">{money(lead.value)}</span><span className="row-more" onClick={(event) => { event.stopPropagation(); onDelete(lead.id) }}><Trash2 size={16} /></span></button>)}{leads.length === 0 && <div className="empty-state"><Search size={22} /><strong>Заявки не найдены</strong><span>Попробуйте изменить поиск или добавьте новую заявку.</span></div>}</section><LeadDetail lead={selectedLead} onStatus={onStatus} /></div> : <Board leads={leads} onSelect={onSelect} onStatus={onStatus} />}</section>
}

function LeadDetail({ lead, onStatus }: { lead: Lead; onStatus: (id: number, status: LeadStatus) => void }) {
  if (!lead) return <div className="panel detail-panel empty-detail">Выберите заявку, чтобы увидеть её контекст.</div>
  return <aside className="panel detail-panel"><div className="detail-head"><div className="avatar avatar-large" style={{ background: lead.color }}>{lead.initials}</div><div><span className="eyebrow">Профиль заявки</span><h2>{lead.name}</h2><p>{lead.role}, {lead.company}</p></div><button className="icon-button"><MoreHorizontal size={18} /></button></div><div className="detail-actions"><button className="button button-dark"><Mail size={15} /> Написать</button><button className="button button-secondary"><CalendarDays size={15} /> Запланировать</button></div><div className="detail-score"><div><span>Балл заявки</span><strong>{lead.score}</strong></div><div className="score-ring" style={{ '--score': `${lead.score * 3.6}deg` } as React.CSSProperties}><span>{lead.score}</span></div></div><div className="detail-section"><div className="detail-section-header"><h3>Процесс продажи</h3><ChevronDown size={16} /></div><div className="process"><span className="process-active">{statusLabel(lead.status)}</span><ChevronRight size={14} /><span>Развитие</span><ChevronRight size={14} /><span>Закрытие</span></div></div><div className="detail-section"><div className="detail-section-header"><h3>Контактная информация</h3><Pencil size={14} /></div><dl className="contact-list"><div><dt>Почта</dt><dd>{lead.email}</dd></div><div><dt>Следующий шаг</dt><dd>{lead.nextAction}</dd></div><div><dt>Последний контакт</dt><dd>{lead.lastTouch}</dd></div></dl></div><div className="detail-section"><div className="detail-section-header"><h3>Перевести на этап</h3><SlidersHorizontal size={15} /></div><div className="stage-buttons">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage) => <button key={stage} className={stage === lead.status ? 'active' : ''} onClick={() => onStatus(lead.id, stage)}>{statusLabel(stage)}</button>)}</div></div></aside>
}

function Board({ leads, onSelect, onStatus }: { leads: Lead[]; onSelect: (id: number) => void; onStatus: (id: number, status: LeadStatus) => void }) {
  return <div className="board-grid">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage) => <section className="board-column" key={stage}><div className="board-column-head"><span><i className={`stage-dot stage-${stage}`} />{statusLabel(stage)}</span><strong>{leads.filter((lead) => lead.status === stage).length}</strong></div>{leads.filter((lead) => lead.status === stage).map((lead) => <button className="board-card" key={lead.id} onClick={() => onSelect(lead.id)}><div className="board-card-top"><span className="avatar avatar-small" style={{ background: lead.color }}>{lead.initials}</span><MoreHorizontal size={15} /></div><strong>{lead.name}</strong><small>{lead.company}</small><div className="board-card-bottom"><span className="score-pill">{lead.score}</span><span>{money(lead.value)}</span></div><select value={lead.status} onChange={(event) => onStatus(lead.id, event.target.value as LeadStatus)} onClick={(event) => event.stopPropagation()}><option value="New">Новая</option><option value="Qualified">Квалификация</option><option value="Proposal">Предложение</option><option value="Negotiation">Переговоры</option><option value="Won">Успешно</option></select></button>)}</section>)}</div>
}

function ClientsPage({ leads, search }: { leads: Lead[]; search: string }) {
  const clients = leads.map((lead) => ({ ...lead, health: lead.score > 80 ? 'Healthy' : lead.score > 65 ? 'At risk' : 'New' }))
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><UsersRound size={14} /> История отношений</div><h1>Клиенты</h1><p>Единый обзор людей, компаний и контекста всех разговоров.</p></div><button className="button button-dark"><Plus size={17} /> Добавить клиента</button></div><div className="client-summary"><div><span>Активные аккаунты</span><strong>24</strong><small><ArrowUpRight size={13} /> 8,1% за месяц</small></div><div><span>Среднее состояние</span><strong>84%</strong><small>По всем аккаунтам</small></div><div><span>Продления в квартале</span><strong>07</strong><small>2 требуют внимания</small></div></div><section className="panel table-panel client-table"><div className="table-head"><span>Клиент</span><span>Компания</span><span>Отношения</span><span>Балл заявки</span><span>Состояние</span><span /></div>{clients.filter((client) => !search || `${client.name} ${client.company}`.toLowerCase().includes(search.toLowerCase())).map((client) => <div className="table-row" key={client.id}><span className="table-person"><span className="avatar" style={{ background: client.color }}>{client.initials}</span><span><strong>{client.name}</strong><small>{client.role}</small></span></span><span className="muted-cell">{client.company}</span><span><span className="tag tag-blue">{client.status === 'Won' ? 'Клиент' : 'Потенциальный клиент'}</span></span><span><span className="score-pill">{client.score}</span></span><span><span className={`health-pill health-${client.health.toLowerCase().replace(' ', '-')}`}><i />{client.health === 'Healthy' ? 'Хорошее' : client.health === 'At risk' ? 'Под риском' : 'Новый'}</span></span><MoreHorizontal size={17} className="muted-icon" /></div>)}</section></section>
}

function DealsPage({ leads, onStatus }: { leads: Lead[]; onStatus: (id: number, status: LeadStatus) => void }) {
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><CircleDollarSign size={14} /> Рабочее пространство выручки</div><h1>Сделки</h1><p>Видьте, что движется, где всё застопорилось и какое действие нужно дальше.</p></div><button className="button button-dark"><Plus size={17} /> Новая сделка</button></div><div className="deal-funnel"><div className="funnel-head"><span>Процесс продажи</span><span>Взвешенная воронка <strong>$126,400</strong></span></div><div className="funnel-track">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage, index) => <div key={stage} className={`funnel-segment funnel-${index}`}><strong>{leads.filter((lead) => lead.status === stage).length}</strong><span>{statusLabel(stage)}</span></div>)}</div></div><section className="panel table-panel"><div className="table-head"><span>Возможность</span><span>Ответственный</span><span>Этап</span><span>Дата закрытия</span><span>Сумма</span><span /></div>{leads.map((lead) => <div className="table-row" key={lead.id}><span className="table-person"><span className="avatar" style={{ background: lead.color }}>{lead.initials}</span><span><strong>{lead.company}</strong><small>{lead.name}</small></span></span><span className="muted-cell">Alex Morgan</span><span><select value={lead.status} onChange={(event) => onStatus(lead.id, event.target.value as LeadStatus)}><option value="New">Новая</option><option value="Qualified">Квалификация</option><option value="Proposal">Предложение</option><option value="Negotiation">Переговоры</option><option value="Won">Успешно</option></select></span><span className="muted-cell">{12 + lead.id} июня 2024</span><span className="value-cell">{money(lead.value)}</span><MoreHorizontal size={17} className="muted-icon" /></div>)}</section></section>
}

function TasksPage({ tasks, onToggleTask, onAdd }: { tasks: Task[]; onToggleTask: (id: number) => void; onAdd: () => void }) {
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><ClipboardList size={14} /> Выполнение</div><h1>Задачи</h1><p>Небольшие понятные действия, которые двигают работу с клиентами.</p></div><button className="button button-dark" onClick={onAdd}><Plus size={17} /> Новая задача</button></div><div className="tasks-layout"><section className="panel task-board"><div className="task-board-head"><div><h2>Моя работа</h2><span>3–9 июня 2024</span></div><button className="filter-button"><Filter size={15} /> Фильтр</button></div><div className="task-date"><span>Сегодня</span><span className="date-line" /></div>{tasks.map((task) => <div className={`task-card ${task.done ? 'task-card-done' : ''}`} key={task.id}><button className={`task-check ${task.done ? 'checked' : ''}`} onClick={() => onToggleTask(task.id)}>{task.done && <Check size={13} />}</button><div><strong>{task.title}</strong><small>{task.client}</small></div><span className={`tag tag-${task.priority.toLowerCase()}`}>{priorityLabel(task.priority)}</span><span className="task-card-date"><Clock3 size={14} />{task.date}</span><MoreHorizontal size={17} className="muted-icon" /></div>)}</section><aside className="panel task-summary"><div className="summary-circle"><strong>{tasks.filter((task) => task.done).length}</strong><span>из {tasks.length}<br />готово</span></div><h3>Эта неделя</h3><div className="summary-stat"><span>Высокий приоритет</span><strong>{tasks.filter((task) => task.priority === 'High' && !task.done).length}</strong></div><div className="summary-stat"><span>На сегодня</span><strong>03</strong></div><div className="summary-stat"><span>Просрочено</span><strong className="red-text">00</strong></div><div className="summary-tip"><Sparkles size={16} /><span>Оставьте время для звонка с Gabriela сегодня.</span></div></aside></div></section>
}

function ReportsPage({ leads, pipelineValue }: { leads: Lead[]; pipelineValue: number }) {
  const won = leads.filter((lead) => lead.status === 'Won').length
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><TrendingUp size={14} /> Снимок эффективности</div><h1>Отчёты</h1><p>Понимайте динамику продаж и отношений с клиентами.</p></div><button className="button button-secondary"><CalendarDays size={16} /> Последние 30 дней <ChevronDown size={14} /></button></div><div className="report-grid"><div className="panel report-card report-wide"><div className="panel-header"><div><h2>Динамика выручки</h2><span>Успешно закрытые сделки за последние 6 месяцев</span></div><span className="report-total">$238k <small>всего</small></span></div><div className="bar-chart">{[42, 55, 48, 69, 62, 86].map((height, index) => <div className="bar-column" key={index}><div className={`bar ${index === 5 ? 'bar-current' : ''}`} style={{ height: `${height}%` }} /><small>{['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'][index]}</small></div>)}</div></div><div className="panel report-card conversion-card"><div className="eyebrow">Конверсия</div><strong>32,8%</strong><span><ArrowUpRight size={14} /> 4,6% к прошлому месяцу</span><div className="progress-ring"><div className="progress-ring-inner">32<span>%</span></div></div></div><div className="panel report-card"><div className="panel-header"><div><h2>Воронка по этапам</h2><span>Текущие открытые возможности</span></div><MoreHorizontal size={17} /></div><div className="report-rows">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage, index) => <div className="report-row" key={stage}><span className={`stage-dot stage-${stage}`} /> <span>{statusLabel(stage)}</span><div className="report-progress"><i style={{ width: `${[34, 57, 72, 46, 90][index]}%` }} /></div><strong>{money(leads.filter((lead) => lead.status === stage).reduce((sum, lead) => sum + lead.value, 0))}</strong></div>)}</div></div><div className="panel report-card"><div className="eyebrow">Конверсия в успех</div><strong>{won ? '24,6%' : '0%'}</strong><span>По {leads.length} отслеживаемым сделкам</span><div className="mini-spark"><span /><span /><span /><span /><span /><span /><span /></div></div></div></section>
}

function SettingsPage() {
  const [saved, setSaved] = useState(false)
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><Settings size={14} /> Настройка рабочего пространства</div><h1>Настройки</h1><p>Настройте, как команда сохраняет контекст, ведёт сделки и получает подсказки.</p></div><button className="button button-dark" onClick={() => setSaved(true)}>{saved ? <Check size={16} /> : null}{saved ? 'Сохранено' : 'Сохранить изменения'}</button></div><div className="settings-layout"><section className="panel settings-card"><div className="settings-section"><div><h2>Данные рабочего пространства</h2><p>Эти данные появляются в рабочем пространстве и клиентских выгрузках.</p></div><div className="form-grid"><label>Название пространства<input defaultValue="Brightline Studio" /></label><label>Валюта по умолчанию<select defaultValue="USD"><option>USD — Доллар США</option><option>EUR — Евро</option><option>GBP — Фунт стерлингов</option></select></label><label className="full">Описание пространства<textarea defaultValue="Рабочее пространство digital-агентства и консалтинговой команды." /></label></div></div><div className="settings-section"><div><h2>Этапы сделки</h2><p>Короткий процесс помогает всегда видеть следующий шаг.</p></div><div className="settings-stage-list">{['Новая заявка', 'Квалификация', 'Предложение', 'Переговоры', 'Успешно'].map((stage, index) => <div key={stage}><span className={`stage-dot stage-${index}`} /><strong>{stage}</strong><GripIcon /><MoreHorizontal size={17} /></div>)}</div></div></section><aside className="panel settings-aside"><div className="settings-icon"><Sparkles size={19} /></div><h3>Пусть CRM работает как ваша команда</h3><p>Добавьте поля и подсказки, которые помогают ответить на главный вопрос: что делать дальше?</p><button className="text-button">Открыть инструкцию <ArrowUpRight size={15} /></button></aside></div></section>
}

function GripIcon() { return <span className="grip-icon">⠿</span> }

function NewLeadModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (lead: Lead) => void }) {
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [value, setValue] = useState('25000')
  const canSubmit = name.trim() && company.trim()
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return
    const initials = name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
    onSubmit({ id: Date.now(), name, company, role: 'Новый контакт', email: email || 'hello@company.com', value: Number(value) || 0, status: 'New', score: 70, lastTouch: 'Только что', color: '#f3d9a4', initials, nextAction: 'Квалифицировать заявку', priority: 'Medium' })
  }
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow"><Plus size={14} /> Новая запись в воронке</span><h2>Добавить заявку</h2><p>Сохраним достаточно контекста, чтобы следующий контакт был понятен.</p></div><button className="icon-button" onClick={onClose}><X size={18} /></button></div><form onSubmit={submit}><div className="modal-form-grid"><label>Имя контакта<input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="например, Алексей Иванов" required /></label><label>Компания<input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="например, Northstar Studio" required /></label><label>Электронная почта<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="alex@company.com" /></label><label>Потенциальная сумма<input type="number" value={value} onChange={(event) => setValue(event.target.value)} /></label></div><div className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Отмена</button><button type="submit" className="button button-dark" disabled={!canSubmit}>Создать заявку <ChevronRight size={16} /></button></div></form></div></div>
}

export default App

createRoot(document.getElementById('root')!).render(<App />)
