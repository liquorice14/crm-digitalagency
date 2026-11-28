import { useMemo, useState } from 'react'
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
  { id: 1, name: 'Gabriela Christiansen', company: 'Consolidated', role: 'Purchasing Manager', email: 'gabriela@consolidated.com', value: 50000, status: 'Qualified', score: 90, lastTouch: 'Today, 9:20 AM', color: '#d6ef76', initials: 'GC', nextAction: 'First customer call', priority: 'High' },
  { id: 2, name: 'Marty Lottenberg', company: 'Omimex Canada Ltd', role: 'Marketing Director', email: 'miguel.madira@corporation.com', value: 32000, status: 'Proposal', score: 85, lastTouch: 'Yesterday', color: '#a7e5d8', initials: 'ML', nextAction: 'Send proposal', priority: 'High' },
  { id: 3, name: 'Jane Doe', company: 'Northstar Studio', role: 'CEO', email: 'jane@northstar.studio', value: 24000, status: 'Negotiation', score: 76, lastTouch: 'May 28', color: '#d7c4e9', initials: 'JD', nextAction: 'Review budget', priority: 'Medium' },
  { id: 4, name: 'Halle Griffiths', company: 'Brightline Health', role: 'Growth Lead', email: 'halle@brightline.health', value: 18000, status: 'New', score: 68, lastTouch: 'May 27', color: '#f5b7b2', initials: 'HG', nextAction: 'Qualify lead', priority: 'Medium' },
  { id: 5, name: 'Jack Donovan', company: 'Acme Holdings', role: 'CEO', email: 'jack@acmeholdings.com', value: 12000, status: 'Won', score: 95, lastTouch: 'May 25', color: '#cde5f3', initials: 'JD', nextAction: 'Start onboarding', priority: 'Low' },
]

const initialTasks: Task[] = [
  { id: 1, title: 'First customer call', client: 'Gabriela Christiansen', date: 'Today · 3:00 PM', priority: 'High', done: false },
  { id: 2, title: 'Send revised proposal', client: 'Marty Lottenberg', date: 'Tomorrow · 10:30 AM', priority: 'High', done: false },
  { id: 3, title: 'Review project scope', client: 'Jane Doe', date: 'Thu · 1:00 PM', priority: 'Medium', done: false },
  { id: 4, title: 'Update CRM notes', client: 'Halle Griffiths', date: 'Fri · 9:00 AM', priority: 'Low', done: true },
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
    if (window.confirm(`Delete ${lead.name} from the pipeline?`)) {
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
          <div className="crumbs"><span className="crumb-muted">Workspace</span><ChevronRight size={15} /><span>{page}</span></div>
          <div className="topbar-actions">
            <label className="global-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search anything" /><kbd>⌘ K</kbd></label>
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
    <div className="sidebar-workspace"><span className="workspace-avatar">A</span><span><small>Workspace</small><strong>Brightline Studio</strong></span><ChevronDown size={14} /></div>
    <nav className="side-nav">
      <span className="nav-caption">Workspace</span>
      {navItems.map(({ label, icon: Icon, section }) => <div key={label}>
        {section && <span className="nav-caption nav-caption-spaced">{section}</span>}
        <button className={`nav-item ${page === label ? 'active' : ''}`} onClick={() => onNavigate(label)}><Icon size={18} /><span>{label}</span>{label === 'Leads' && <em>12</em>}</button>
      </div>)}
    </nav>
    <div className="sidebar-spacer" />
    <div className="sidebar-note"><Sparkles size={16} /><div><strong>AI insights</strong><small>3 recommendations are ready</small></div><ChevronRight size={15} /></div>
    <div className="sidebar-profile"><span className="avatar avatar-small avatar-mint">AM</span><span><strong>Alex Morgan</strong><small>alex@brightline.studio</small></span><MoreHorizontal size={16} /></div>
  </aside>
}

function Dashboard({ leads, tasks, openTasks, pipelineValue, onNavigate, onAdd, onToggleTask }: { leads: Lead[]; tasks: Task[]; openTasks: number; pipelineValue: number; onNavigate: (page: Page) => void; onAdd: () => void; onToggleTask: (id: number) => void }) {
  return <section className="dashboard-page">
    <div className="page-heading"><div><div className="eyebrow"><span className="status-dot dot-lime" /> Monday, June 03, 2024</div><h1>Good morning, Alex <span>✦</span></h1><p>Here’s the pulse of your client relationships today.</p></div><div className="heading-actions"><button className="button button-secondary"><CalendarDays size={16} /> This week <ChevronDown size={14} /></button><button className="button button-dark" onClick={onAdd}><Plus size={17} /> New lead</button></div></div>
    <div className="metric-grid">
      <MetricCard title="Pipeline value" value={money(pipelineValue)} delta="18.4%" trend="up" icon={<CircleDollarSign size={18} />} tone="lime" note="vs. last month" />
      <MetricCard title="Won this month" value="$84,500" delta="12.8%" trend="up" icon={<Target size={18} />} tone="blue" note="vs. last month" />
      <MetricCard title="Open tasks" value={String(openTasks).padStart(2, '0')} delta="3 due today" trend="neutral" icon={<ClipboardList size={18} />} tone="peach" note="keep momentum" />
      <MetricCard title="Avg. lead score" value="78" delta="5.2%" trend="up" icon={<Sparkles size={18} />} tone="lilac" note="vs. last month" />
    </div>
    <div className="main-grid">
      <section className="panel pipeline-panel"><PanelHeader title="Sales pipeline" meta="All active deals" action="View all" onAction={() => onNavigate('Deals')} /><div className="pipeline-value"><strong>{money(pipelineValue)}</strong><span><ArrowUpRight size={14} /> 18.4%</span></div><div className="pipeline-chart"><div className="pipeline-area" /><div className="chart-line" /><div className="chart-labels"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span></div></div><div className="stage-row">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage, index) => <div key={stage} className="stage"><span className={`stage-bar stage-${index}`} /><div><strong>{leads.filter((lead) => lead.status === stage).length}</strong><small>{stage}</small></div></div>)}</div></section>
      <section className="panel action-panel"><PanelHeader title="Today’s focus" meta={`${openTasks} open tasks`} action="See tasks" onAction={() => onNavigate('Tasks')} /><div className="task-list">{tasks.slice(0, 3).map((task) => <TaskRow key={task.id} task={task} onToggle={() => onToggleTask(task.id)} />)}</div><button className="add-task-link" onClick={onNavigate.bind(null, 'Tasks')}><Plus size={15} /> Add task</button></section>
    </div>
    <div className="main-grid lower-grid">
      <section className="panel leads-panel"><PanelHeader title="Leads that need attention" meta="Prioritized by AI score" action="Open leads" onAction={() => onNavigate('Leads')} /><div className="lead-mini-list">{leads.filter((lead) => lead.status !== 'Won').slice(0, 4).map((lead) => <LeadMini key={lead.id} lead={lead} />)}</div></section>
      <section className="panel insight-panel"><div className="insight-icon"><Sparkles size={18} /></div><div><span className="eyebrow">AI recommendation</span><h3>Follow up with Gabriela today</h3><p>She opened the proposal twice and is still within the expected decision window. A short call could move this deal to negotiation.</p><button className="text-button" onClick={() => onNavigate('Leads')}>Review lead <ArrowUpRight size={15} /></button></div></section>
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
  return <div className={`task-row ${task.done ? 'task-done' : ''}`}><button className={`task-check ${task.done ? 'checked' : ''}`} onClick={onToggle} aria-label={`Mark ${task.title} ${task.done ? 'open' : 'done'}`}>{task.done && <Check size={13} />}</button><div><strong>{task.title}</strong><small>{task.client}</small></div><div className="task-time"><span className={`priority-dot priority-${task.priority.toLowerCase()}`} />{task.date}</div></div>
}

function LeadMini({ lead }: { lead: Lead }) {
  return <div className="lead-mini"><span className="avatar" style={{ background: lead.color }}>{lead.initials}</span><div className="lead-mini-main"><strong>{lead.name}</strong><small>{lead.company} · {lead.nextAction}</small></div><span className="score-pill">{lead.score}</span><ChevronRight size={16} className="muted-icon" /></div>
}

function LeadsPage({ leads, search, viewMode, setViewMode, selectedLead, onSelect, onAdd, onStatus, onDelete }: { leads: Lead[]; search: string; viewMode: 'list' | 'board'; setViewMode: (mode: 'list' | 'board') => void; selectedLead: Lead; onSelect: (id: number) => void; onAdd: () => void; onStatus: (id: number, status: LeadStatus) => void; onDelete: (id: number) => void }) {
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><Inbox size={14} /> Relationship workspace</div><h1>Leads</h1><p>Keep every opportunity moving with the next best action.</p></div><button className="button button-dark" onClick={onAdd}><Plus size={17} /> New lead</button></div><div className="toolbar"><div className="toolbar-search"><Search size={16} /><input value={search} readOnly placeholder="Search leads" /></div><button className="filter-button"><Filter size={16} /> Filters <span className="filter-count">2</span></button><div className="view-toggle"><button className={viewMode === 'list' ? 'selected' : ''} onClick={() => setViewMode('list')}><ListFilter size={16} /></button><button className={viewMode === 'board' ? 'selected' : ''} onClick={() => setViewMode('board')}><KanbanSquare size={16} /></button></div></div>{viewMode === 'list' ? <div className="leads-layout"><section className="panel table-panel"><div className="table-head"><span>Lead</span><span>Company</span><span>Stage</span><span>Score</span><span>Value</span><span /></div>{leads.map((lead) => <button className={`table-row ${selectedLead?.id === lead.id ? 'row-selected' : ''}`} key={lead.id} onClick={() => onSelect(lead.id)}><span className="table-person"><span className="avatar" style={{ background: lead.color }}>{lead.initials}</span><span><strong>{lead.name}</strong><small>{lead.role}</small></span></span><span className="muted-cell">{lead.company}</span><span><select value={lead.status} onChange={(event) => onStatus(lead.id, event.target.value as LeadStatus)} onClick={(event) => event.stopPropagation()}><option>New</option><option>Qualified</option><option>Proposal</option><option>Negotiation</option><option>Won</option></select></span><span><span className={`score-pill ${lead.score >= 85 ? 'score-good' : ''}`}>{lead.score}</span></span><span className="value-cell">{money(lead.value)}</span><span className="row-more" onClick={(event) => { event.stopPropagation(); onDelete(lead.id) }}><Trash2 size={16} /></span></button>)}{leads.length === 0 && <div className="empty-state"><Search size={22} /><strong>No leads found</strong><span>Try a different search or add a new lead.</span></div>}</section><LeadDetail lead={selectedLead} onStatus={onStatus} /></div> : <Board leads={leads} onSelect={onSelect} onStatus={onStatus} />}</section>
}

function LeadDetail({ lead, onStatus }: { lead: Lead; onStatus: (id: number, status: LeadStatus) => void }) {
  if (!lead) return <div className="panel detail-panel empty-detail">Select a lead to see its context.</div>
  return <aside className="panel detail-panel"><div className="detail-head"><div className="avatar avatar-large" style={{ background: lead.color }}>{lead.initials}</div><div><span className="eyebrow">Lead profile</span><h2>{lead.name}</h2><p>{lead.role} at {lead.company}</p></div><button className="icon-button"><MoreHorizontal size={18} /></button></div><div className="detail-actions"><button className="button button-dark"><Mail size={15} /> Email</button><button className="button button-secondary"><CalendarDays size={15} /> Schedule</button></div><div className="detail-score"><div><span>Lead score</span><strong>{lead.score}</strong></div><div className="score-ring" style={{ '--score': `${lead.score * 3.6}deg` } as React.CSSProperties}><span>{lead.score}</span></div></div><div className="detail-section"><div className="detail-section-header"><h3>Opportunity sales process</h3><ChevronDown size={16} /></div><div className="process"><span className="process-active">{lead.status}</span><ChevronRight size={14} /><span>Develop</span><ChevronRight size={14} /><span>Close</span></div></div><div className="detail-section"><div className="detail-section-header"><h3>Contact information</h3><Pencil size={14} /></div><dl className="contact-list"><div><dt>Email</dt><dd>{lead.email}</dd></div><div><dt>Next action</dt><dd>{lead.nextAction}</dd></div><div><dt>Last contact</dt><dd>{lead.lastTouch}</dd></div></dl></div><div className="detail-section"><div className="detail-section-header"><h3>Move stage</h3><SlidersHorizontal size={15} /></div><div className="stage-buttons">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage) => <button key={stage} className={stage === lead.status ? 'active' : ''} onClick={() => onStatus(lead.id, stage)}>{stage}</button>)}</div></div></aside>
}

function Board({ leads, onSelect, onStatus }: { leads: Lead[]; onSelect: (id: number) => void; onStatus: (id: number, status: LeadStatus) => void }) {
  return <div className="board-grid">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage) => <section className="board-column" key={stage}><div className="board-column-head"><span><i className={`stage-dot stage-${stage}`} />{stage}</span><strong>{leads.filter((lead) => lead.status === stage).length}</strong></div>{leads.filter((lead) => lead.status === stage).map((lead) => <button className="board-card" key={lead.id} onClick={() => onSelect(lead.id)}><div className="board-card-top"><span className="avatar avatar-small" style={{ background: lead.color }}>{lead.initials}</span><MoreHorizontal size={15} /></div><strong>{lead.name}</strong><small>{lead.company}</small><div className="board-card-bottom"><span className="score-pill">{lead.score}</span><span>{money(lead.value)}</span></div><select value={lead.status} onChange={(event) => onStatus(lead.id, event.target.value as LeadStatus)} onClick={(event) => event.stopPropagation()}><option>New</option><option>Qualified</option><option>Proposal</option><option>Negotiation</option><option>Won</option></select></button>)}</section>)}</div>
}

function ClientsPage({ leads, search }: { leads: Lead[]; search: string }) {
  const clients = leads.map((lead) => ({ ...lead, health: lead.score > 80 ? 'Healthy' : lead.score > 65 ? 'At risk' : 'New' }))
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><UsersRound size={14} /> Relationship history</div><h1>Clients</h1><p>A single view of people, companies, and the context around every conversation.</p></div><button className="button button-dark"><Plus size={17} /> Add client</button></div><div className="client-summary"><div><span>Active accounts</span><strong>24</strong><small><ArrowUpRight size={13} /> 8.1% this month</small></div><div><span>Average health</span><strong>84%</strong><small>Across all accounts</small></div><div><span>Renewals this quarter</span><strong>07</strong><small>2 need attention</small></div></div><section className="panel table-panel client-table"><div className="table-head"><span>Client</span><span>Company</span><span>Relationship</span><span>Lead score</span><span>Health</span><span /></div>{clients.filter((client) => !search || `${client.name} ${client.company}`.toLowerCase().includes(search.toLowerCase())).map((client) => <div className="table-row" key={client.id}><span className="table-person"><span className="avatar" style={{ background: client.color }}>{client.initials}</span><span><strong>{client.name}</strong><small>{client.role}</small></span></span><span className="muted-cell">{client.company}</span><span><span className="tag tag-blue">{client.status === 'Won' ? 'Customer' : 'Prospect'}</span></span><span><span className="score-pill">{client.score}</span></span><span><span className={`health-pill health-${client.health.toLowerCase().replace(' ', '-')}`}><i />{client.health}</span></span><MoreHorizontal size={17} className="muted-icon" /></div>)}</section></section>
}

function DealsPage({ leads, onStatus }: { leads: Lead[]; onStatus: (id: number, status: LeadStatus) => void }) {
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><CircleDollarSign size={14} /> Revenue workspace</div><h1>Deals</h1><p>See what is moving, what is stalled, and where the next action is clear.</p></div><button className="button button-dark"><Plus size={17} /> New deal</button></div><div className="deal-funnel"><div className="funnel-head"><span>Opportunity sales process</span><span>Weighted pipeline <strong>$126,400</strong></span></div><div className="funnel-track">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage, index) => <div key={stage} className={`funnel-segment funnel-${index}`}><strong>{leads.filter((lead) => lead.status === stage).length}</strong><span>{stage}</span></div>)}</div></div><section className="panel table-panel"><div className="table-head"><span>Opportunity</span><span>Owner</span><span>Stage</span><span>Close date</span><span>Amount</span><span /></div>{leads.map((lead) => <div className="table-row" key={lead.id}><span className="table-person"><span className="avatar" style={{ background: lead.color }}>{lead.initials}</span><span><strong>{lead.company}</strong><small>{lead.name}</small></span></span><span className="muted-cell">Alex Morgan</span><span><select value={lead.status} onChange={(event) => onStatus(lead.id, event.target.value as LeadStatus)}><option>New</option><option>Qualified</option><option>Proposal</option><option>Negotiation</option><option>Won</option></select></span><span className="muted-cell">Jun {12 + lead.id}, 2024</span><span className="value-cell">{money(lead.value)}</span><MoreHorizontal size={17} className="muted-icon" /></div>)}</section></section>
}

function TasksPage({ tasks, onToggleTask, onAdd }: { tasks: Task[]; onToggleTask: (id: number) => void; onAdd: () => void }) {
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><ClipboardList size={14} /> Follow-through</div><h1>Tasks</h1><p>Small, clear actions that keep client work moving.</p></div><button className="button button-dark" onClick={onAdd}><Plus size={17} /> New task</button></div><div className="tasks-layout"><section className="panel task-board"><div className="task-board-head"><div><h2>My work</h2><span>June 03 – June 09, 2024</span></div><button className="filter-button"><Filter size={15} /> Filter</button></div><div className="task-date"><span>Today</span><span className="date-line" /></div>{tasks.map((task) => <div className={`task-card ${task.done ? 'task-card-done' : ''}`} key={task.id}><button className={`task-check ${task.done ? 'checked' : ''}`} onClick={() => onToggleTask(task.id)}>{task.done && <Check size={13} />}</button><div><strong>{task.title}</strong><small>{task.client}</small></div><span className={`tag tag-${task.priority.toLowerCase()}`}>{task.priority}</span><span className="task-card-date"><Clock3 size={14} />{task.date}</span><MoreHorizontal size={17} className="muted-icon" /></div>)}</section><aside className="panel task-summary"><div className="summary-circle"><strong>{tasks.filter((task) => task.done).length}</strong><span>of {tasks.length}<br />complete</span></div><h3>This week</h3><div className="summary-stat"><span>High priority</span><strong>{tasks.filter((task) => task.priority === 'High' && !task.done).length}</strong></div><div className="summary-stat"><span>Due today</span><strong>03</strong></div><div className="summary-stat"><span>Overdue</span><strong className="red-text">00</strong></div><div className="summary-tip"><Sparkles size={16} /><span>Protect focus time for the Gabriela call today.</span></div></aside></div></section>
}

function ReportsPage({ leads, pipelineValue }: { leads: Lead[]; pipelineValue: number }) {
  const won = leads.filter((lead) => lead.status === 'Won').length
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><TrendingUp size={14} /> Performance snapshot</div><h1>Reports</h1><p>Understand momentum across your sales process and client relationships.</p></div><button className="button button-secondary"><CalendarDays size={16} /> Last 30 days <ChevronDown size={14} /></button></div><div className="report-grid"><div className="panel report-card report-wide"><div className="panel-header"><div><h2>Revenue trend</h2><span>Closed-won value over the last 6 months</span></div><span className="report-total">$238k <small>total</small></span></div><div className="bar-chart">{[42, 55, 48, 69, 62, 86].map((height, index) => <div className="bar-column" key={index}><div className={`bar ${index === 5 ? 'bar-current' : ''}`} style={{ height: `${height}%` }} /><small>{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][index]}</small></div>)}</div></div><div className="panel report-card conversion-card"><div className="eyebrow">Conversion rate</div><strong>32.8%</strong><span><ArrowUpRight size={14} /> 4.6% vs. last month</span><div className="progress-ring"><div className="progress-ring-inner">32<span>%</span></div></div></div><div className="panel report-card"><div className="panel-header"><div><h2>Pipeline by stage</h2><span>Current open opportunities</span></div><MoreHorizontal size={17} /></div><div className="report-rows">{(['New', 'Qualified', 'Proposal', 'Negotiation', 'Won'] as LeadStatus[]).map((stage, index) => <div className="report-row" key={stage}><span className={`stage-dot stage-${stage}`} /> <span>{stage}</span><div className="report-progress"><i style={{ width: `${[34, 57, 72, 46, 90][index]}%` }} /></div><strong>{money(leads.filter((lead) => lead.status === stage).reduce((sum, lead) => sum + lead.value, 0))}</strong></div>)}</div></div><div className="panel report-card"><div className="eyebrow">Win rate</div><strong>{won ? '24.6%' : '0%'}</strong><span>Across {leads.length} tracked deals</span><div className="mini-spark"><span /><span /><span /><span /><span /><span /><span /></div></div></div></section>
}

function SettingsPage() {
  const [saved, setSaved] = useState(false)
  return <section className="content-page"><div className="page-heading compact"><div><div className="eyebrow"><Settings size={14} /> Workspace configuration</div><h1>Settings</h1><p>Shape how your team captures context, stages opportunities, and receives guidance.</p></div><button className="button button-dark" onClick={() => setSaved(true)}>{saved ? <Check size={16} /> : null}{saved ? 'Saved' : 'Save changes'}</button></div><div className="settings-layout"><section className="panel settings-card"><div className="settings-section"><div><h2>Workspace details</h2><p>These details appear in your team workspace and client-facing exports.</p></div><div className="form-grid"><label>Workspace name<input defaultValue="Brightline Studio" /></label><label>Default currency<select defaultValue="USD"><option>USD — US Dollar</option><option>EUR — Euro</option><option>GBP — Pound Sterling</option></select></label><label className="full">Workspace description<textarea defaultValue="Digital agency and consulting team workspace." /></label></div></div><div className="settings-section"><div><h2>Opportunity stages</h2><p>Use a short process so the next action always stays visible.</p></div><div className="settings-stage-list">{['New lead', 'Qualified', 'Proposal', 'Negotiation', 'Won'].map((stage, index) => <div key={stage}><span className={`stage-dot stage-${index}`} /><strong>{stage}</strong><GripIcon /><MoreHorizontal size={17} /></div>)}</div></div></section><aside className="panel settings-aside"><div className="settings-icon"><Sparkles size={19} /></div><h3>Make your CRM work like your team</h3><p>Add the fields and guidance your managers need to answer one question: what should happen next?</p><button className="text-button">Read setup guide <ArrowUpRight size={15} /></button></aside></div></section>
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
    onSubmit({ id: Date.now(), name, company, role: 'New contact', email: email || 'hello@company.com', value: Number(value) || 0, status: 'New', score: 70, lastTouch: 'Just now', color: '#f3d9a4', initials, nextAction: 'Qualify lead', priority: 'Medium' })
  }
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow"><Plus size={14} /> Pipeline entry</span><h2>Add new lead</h2><p>Capture enough context to make the next follow-up obvious.</p></div><button className="icon-button" onClick={onClose}><X size={18} /></button></div><form onSubmit={submit}><div className="modal-form-grid"><label>Contact name<input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Alex Johnson" required /></label><label>Company<input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="e.g. Northstar Studio" required /></label><label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="alex@company.com" /></label><label>Potential value<input type="number" value={value} onChange={(event) => setValue(event.target.value)} /></label></div><div className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button type="submit" className="button button-dark" disabled={!canSubmit}>Create lead <ChevronRight size={16} /></button></div></form></div></div>
}

export default App
