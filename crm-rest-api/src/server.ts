import 'dotenv/config'
import express, { Request, Response } from 'express'
import { Collection, MongoClient } from 'mongodb'

type Client = {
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

type Task = {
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

type Deal = {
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

type Application = {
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

const app = express()
const PORT = Number(process.env.PORT) || 3000
const MONGODB_URI = process.env.MONGODB_URI
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'crm'
const mongoClient = MONGODB_URI ? new MongoClient(MONGODB_URI) : null
let clientsCollection: Collection<Client>
let tasksCollection: Collection<Task>
let dealsCollection: Collection<Deal>
let applicationsCollection: Collection<Application>
let databaseConnection: Promise<void> | null = null

function isIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept')
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
  res.header('Cache-Control', 'no-store, max-age=0')
  if (req.method === 'OPTIONS') {
    res.sendStatus(204)
    return
  }
  next()
})
app.use(express.json())

async function connectToDatabase() {
  if (clientsCollection && tasksCollection && dealsCollection && applicationsCollection) return
  if (databaseConnection) return databaseConnection
  if (!mongoClient) throw new Error('Переменная MONGODB_URI не задана')

  databaseConnection = (async () => {
    await mongoClient.connect()

    const database = mongoClient.db(MONGODB_DB_NAME)
    clientsCollection = database.collection<Client>('clients')
    tasksCollection = database.collection<Task>('tasks')
    dealsCollection = database.collection<Deal>('deals')
    applicationsCollection = database.collection<Application>('applications')
    await clientsCollection.createIndex({ id: 1 }, { unique: true })
    await tasksCollection.createIndex({ id: 1 }, { unique: true })
    await dealsCollection.createIndex({ id: 1 }, { unique: true })
    await applicationsCollection.createIndex({ id: 1 }, { unique: true })

    const clientsCount = await clientsCollection.countDocuments()
    if (clientsCount === 0) {
      await clientsCollection.insertOne({ id: 1, name: 'Алина' })
    }
  })()

  try {
    await databaseConnection
  } catch (error) {
    databaseConnection = null
    throw error
  }
}

app.use(async (_req, _res, next) => {
  try {
    await connectToDatabase()
    next()
  } catch (error) {
    next(error)
  }
})

app.get('/api/health', async (_req: Request, res: Response) => {
  await mongoClient!.db(MONGODB_DB_NAME).command({ ping: 1 })

  res.status(200).json({
    status: 'ok',
    message: 'CRM API работает',
    database: 'connected',
  })
})

app.get('/api/clients', async (_req: Request, res: Response) => {
  const clients = await clientsCollection
    .find({}, { projection: { _id: 0 } })
    .sort({ id: 1 })
    .toArray()

  res.status(200).json(clients)
})

app.post('/api/clients', async (req: Request, res: Response) => {
  const { name, company, role, email, phone, assignee, comment, closeDate, value, status, score, lastTouch } = req.body as {
    name?: unknown
    company?: unknown
    role?: unknown
    email?: unknown
    phone?: unknown
    assignee?: unknown
    comment?: unknown
    closeDate?: unknown
    value?: unknown
    status?: unknown
    score?: unknown
    lastTouch?: unknown
  }

  if (typeof name !== 'string' || name.trim().length === 0) {
    res.status(400).json({
      error: 'Поле name должно быть непустой строкой',
    })
    return
  }

  const lastClient = await clientsCollection.findOne(
    {},
    { sort: { id: -1 }, projection: { id: 1 } },
  )

  const client: Client = {
    id: (lastClient?.id ?? 0) + 1,
    name: name.trim(),
    ...(typeof company === 'string' && company.trim() ? { company: company.trim() } : {}),
    ...(typeof role === 'string' && role.trim() ? { role: role.trim() } : {}),
    ...(typeof email === 'string' && email.trim() ? { email: email.trim() } : {}),
    ...(typeof phone === 'string' && phone.trim() ? { phone: phone.trim() } : {}),
    ...(typeof assignee === 'string' && assignee.trim() ? { assignee: assignee.trim() } : {}),
    ...(typeof comment === 'string' && comment.trim() ? { comment: comment.trim() } : {}),
    ...(typeof closeDate === 'string' && closeDate.trim() ? { closeDate: closeDate.trim() } : {}),
    ...(typeof value === 'number' && Number.isFinite(value) ? { value } : {}),
    ...(typeof status === 'string' && status.trim() ? { status: status.trim() } : {}),
    ...(typeof score === 'number' && Number.isFinite(score) ? { score } : {}),
    ...(typeof lastTouch === 'string' && lastTouch.trim() ? { lastTouch: lastTouch.trim() } : {}),
  }

  await clientsCollection.insertOne(client)
  res.status(201).json({ ...client })
})

async function updateClient(req: Request, res: Response) {
  const id = Number(req.params.id)
  const { name, company, role, email, phone, assignee, comment, closeDate, value, status, score, lastTouch } = req.body as {
    name?: unknown
    company?: unknown
    role?: unknown
    email?: unknown
    phone?: unknown
    assignee?: unknown
    comment?: unknown
    closeDate?: unknown
    value?: unknown
    status?: unknown
    score?: unknown
    lastTouch?: unknown
  }

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID клиента должен быть положительным целым числом' })
    return
  }

  if (typeof name !== 'string' || name.trim().length === 0) {
    res.status(400).json({ error: 'Поле name должно быть непустой строкой' })
    return
  }

  const updates: Partial<Client> = { name: name.trim() }
  for (const [field, value] of Object.entries({ company, role, email, phone, assignee, comment, closeDate, status, lastTouch })) {
    if (value !== undefined && (typeof value !== 'string' || value.trim().length === 0)) {
      res.status(400).json({ error: `Поле ${field} должно быть непустой строкой` })
      return
    }
    if (typeof value === 'string') updates[field as 'company' | 'role' | 'email' | 'phone' | 'assignee' | 'comment' | 'closeDate' | 'status' | 'lastTouch'] = value.trim()
  }
  if (value !== undefined) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      res.status(400).json({ error: 'Поле value должно быть неотрицательным числом' })
      return
    }
    updates.value = value
  }
  if (score !== undefined) {
    if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 100) {
      res.status(400).json({ error: 'Поле score должно быть числом от 0 до 100' })
      return
    }
    updates.score = score
  }

  const updatedClient = await clientsCollection.findOneAndUpdate(
    { id },
    { $set: updates },
    { returnDocument: 'after', projection: { _id: 0 } },
  )

  if (!updatedClient) {
    res.status(404).json({ error: 'Клиент не найден' })
    return
  }

  res.status(200).json(updatedClient)
}

app.put('/api/clients/:id', updateClient)
app.patch('/api/clients/:id', updateClient)

app.delete('/api/clients/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id)

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID клиента должен быть положительным целым числом' })
    return
  }

  const deletedClient = await clientsCollection.findOneAndDelete(
    { id },
    { projection: { _id: 0 } },
  )

  if (!deletedClient) {
    res.status(404).json({ error: 'Клиент не найден' })
    return
  }

  await tasksCollection.deleteMany({ clientId: id })
  await dealsCollection.deleteMany({ clientId: id })
  await applicationsCollection.deleteMany({ clientId: id })
  res.status(200).json({ message: 'Клиент удалён', client: deletedClient })
})

app.get('/api/tasks', async (_req: Request, res: Response) => {
  const tasks = await tasksCollection
    .find({}, { projection: { _id: 0 } })
    .sort({ id: 1 })
    .toArray()

  res.status(200).json(tasks)
})

app.post('/api/tasks', async (req: Request, res: Response) => {
  const { title, clientId, client, status, dueDate, date, priority, category, assignee, comment, done } = req.body as {
    title?: unknown
    clientId?: unknown
    client?: unknown
    status?: unknown
    dueDate?: unknown
    date?: unknown
    priority?: unknown
    category?: unknown
    assignee?: unknown
    comment?: unknown
    done?: unknown
  }

  if (typeof title !== 'string' || title.trim().length === 0) {
    res.status(400).json({ error: 'Поле title должно быть непустой строкой' })
    return
  }

  if (clientId !== undefined && (!Number.isInteger(clientId) || Number(clientId) <= 0)) {
    res.status(400).json({ error: 'Поле clientId должно быть положительным целым числом' })
    return
  }

  if (clientId === undefined && (typeof client !== 'string' || client.trim().length === 0)) {
    res.status(400).json({ error: 'Передай clientId или непустое поле client' })
    return
  }

  const normalizedClientId = clientId === undefined ? undefined : Number(clientId)
  if (normalizedClientId !== undefined) {
    const clientExists = await clientsCollection.countDocuments({ id: normalizedClientId }, { limit: 1 })
    if (clientExists === 0) {
      res.status(404).json({ error: 'Клиент для задачи не найден' })
      return
    }
  }

  if (status !== undefined && typeof status !== 'string') {
    res.status(400).json({ error: 'Поле status должно быть строкой' })
    return
  }

  if (dueDate !== undefined && typeof dueDate !== 'string') {
    res.status(400).json({ error: 'Поле dueDate должно быть строкой' })
    return
  }

  if (typeof dueDate === 'string' && !isIsoDate(dueDate)) {
    res.status(400).json({ error: 'Поле dueDate должно быть датой в формате ГГГГ-ММ-ДД' })
    return
  }

  if (comment !== undefined && typeof comment !== 'string') {
    res.status(400).json({ error: 'Поле comment должно быть строкой' })
    return
  }

  for (const [field, value] of Object.entries({ client, date, priority, category, assignee })) {
    if (value !== undefined && (typeof value !== 'string' || value.trim().length === 0)) {
      res.status(400).json({ error: `Поле ${field} должно быть непустой строкой` })
      return
    }
  }

  if (done !== undefined && typeof done !== 'boolean') {
    res.status(400).json({ error: 'Поле done должно быть boolean' })
    return
  }

  const lastTask = await tasksCollection.findOne(
    {},
    { sort: { id: -1 }, projection: { id: 1 } },
  )

  const task: Task = {
    id: (lastTask?.id ?? 0) + 1,
    title: title.trim(),
    status: typeof status === 'string' && status.trim() ? status.trim() : 'Новая',
    done: typeof done === 'boolean' ? done : status === 'Выполнена',
    ...(normalizedClientId !== undefined ? { clientId: normalizedClientId } : {}),
    ...(typeof client === 'string' && client.trim() ? { client: client.trim() } : {}),
    ...(typeof dueDate === 'string' && dueDate.trim() ? { dueDate: dueDate.trim() } : {}),
    ...(typeof date === 'string' && date.trim() ? { date: date.trim() } : {}),
    ...(typeof priority === 'string' && priority.trim() ? { priority: priority.trim() } : {}),
    ...(typeof category === 'string' && category.trim() ? { category: category.trim() } : {}),
    ...(typeof assignee === 'string' && assignee.trim() ? { assignee: assignee.trim() } : {}),
    ...(typeof comment === 'string' && comment.trim() ? { comment: comment.trim() } : {}),
  }

  await tasksCollection.insertOne(task)
  res.status(201).json({ ...task })
})

async function updateTask(req: Request, res: Response) {
  const id = Number(req.params.id)
  const { title, clientId, client, status, dueDate, date, priority, category, assignee, comment, done } = req.body as {
    title?: unknown
    clientId?: unknown
    client?: unknown
    status?: unknown
    dueDate?: unknown
    date?: unknown
    priority?: unknown
    category?: unknown
    assignee?: unknown
    comment?: unknown
    done?: unknown
  }

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID задачи должен быть положительным целым числом' })
    return
  }

  const updates: Partial<Task> = {}
  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      res.status(400).json({ error: 'Поле title должно быть непустой строкой' })
      return
    }
    updates.title = title.trim()
  }

  if (clientId !== undefined) {
    if (!Number.isInteger(clientId) || Number(clientId) <= 0) {
      res.status(400).json({ error: 'Поле clientId должно быть положительным целым числом' })
      return
    }
    const normalizedClientId = Number(clientId)
    const clientExists = await clientsCollection.countDocuments({ id: normalizedClientId }, { limit: 1 })
    if (clientExists === 0) {
      res.status(404).json({ error: 'Клиент для задачи не найден' })
      return
    }
    updates.clientId = normalizedClientId
  }

  if (dueDate !== undefined && (typeof dueDate !== 'string' || !isIsoDate(dueDate))) {
    res.status(400).json({ error: 'Поле dueDate должно быть датой в формате ГГГГ-ММ-ДД' })
    return
  }

  for (const [field, value] of Object.entries({ client, status, dueDate, date, priority, category, assignee, comment })) {
    if (value !== undefined && typeof value !== 'string') {
      res.status(400).json({ error: `Поле ${field} должно быть строкой` })
      return
    }
    if (typeof value === 'string' && value.trim().length === 0) {
      res.status(400).json({ error: `Поле ${field} должно быть непустой строкой` })
      return
    }
    if (typeof value === 'string') updates[field as 'client' | 'status' | 'dueDate' | 'date' | 'priority' | 'category' | 'assignee' | 'comment'] = value.trim()
  }

  if (done !== undefined) {
    if (typeof done !== 'boolean') {
      res.status(400).json({ error: 'Поле done должно быть boolean' })
      return
    }
    updates.done = done
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: 'Передай хотя бы одно поле для изменения' })
    return
  }

  const updatedTask = await tasksCollection.findOneAndUpdate(
    { id },
    { $set: updates },
    { returnDocument: 'after', projection: { _id: 0 } },
  )

  if (!updatedTask) {
    res.status(404).json({ error: 'Задача не найдена' })
    return
  }

  res.status(200).json(updatedTask)
}

app.put('/api/tasks/:id', updateTask)
app.patch('/api/tasks/:id', updateTask)

app.delete('/api/tasks/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id)

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID задачи должен быть положительным целым числом' })
    return
  }

  const deletedTask = await tasksCollection.findOneAndDelete(
    { id },
    { projection: { _id: 0 } },
  )

  if (!deletedTask) {
    res.status(404).json({ error: 'Задача не найдена' })
    return
  }

  res.status(200).json({ message: 'Задача удалена', task: deletedTask })
})

app.get('/api/deals', async (_req: Request, res: Response) => {
  const deals = await dealsCollection
    .find({}, { projection: { _id: 0 } })
    .sort({ id: 1 })
    .toArray()

  res.status(200).json(deals)
})

app.post('/api/deals', async (req: Request, res: Response) => {
  const { clientId, company, stage, amount, closeDate, owner, assignee, comment, name, role, email, phone, score, priority, nextAction, lastTouch } = req.body as {
    clientId?: unknown
    company?: unknown
    stage?: unknown
    amount?: unknown
    closeDate?: unknown
    owner?: unknown
    assignee?: unknown
    comment?: unknown
    name?: unknown
    role?: unknown
    email?: unknown
    phone?: unknown
    score?: unknown
    priority?: unknown
    nextAction?: unknown
    lastTouch?: unknown
  }

  if (!Number.isInteger(clientId) || Number(clientId) <= 0) {
    res.status(400).json({ error: 'Поле clientId должно быть положительным целым числом' })
    return
  }

  if (typeof company !== 'string' || company.trim().length === 0) {
    res.status(400).json({ error: 'Поле company должно быть непустой строкой' })
    return
  }

  if (typeof stage !== 'string' || stage.trim().length === 0) {
    res.status(400).json({ error: 'Поле stage должно быть непустой строкой' })
    return
  }

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
    res.status(400).json({ error: 'Поле amount должно быть неотрицательным числом' })
    return
  }

  const normalizedClientId = Number(clientId)
  const clientExists = await clientsCollection.countDocuments({ id: normalizedClientId }, { limit: 1 })
  if (clientExists === 0) {
    res.status(404).json({ error: 'Клиент для сделки не найден' })
    return
  }

  for (const [field, value] of Object.entries({ closeDate, owner, assignee, comment, name, role, email, phone, priority, nextAction, lastTouch })) {
    if (value !== undefined && (typeof value !== 'string' || value.trim().length === 0)) {
      res.status(400).json({ error: `Поле ${field} должно быть строкой` })
      return
    }
  }

  if (score !== undefined && (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 100)) {
    res.status(400).json({ error: 'Поле score должно быть числом от 0 до 100' })
    return
  }

  const lastDeal = await dealsCollection.findOne(
    {},
    { sort: { id: -1 }, projection: { id: 1 } },
  )

  const deal: Deal = {
    id: (lastDeal?.id ?? 0) + 1,
    clientId: normalizedClientId,
    company: company.trim(),
    stage: stage.trim(),
    amount,
    ...(typeof closeDate === 'string' && closeDate.trim() ? { closeDate: closeDate.trim() } : {}),
    ...(typeof owner === 'string' && owner.trim() ? { owner: owner.trim() } : typeof assignee === 'string' && assignee.trim() ? { owner: assignee.trim() } : {}),
    ...(typeof comment === 'string' && comment.trim() ? { comment: comment.trim() } : {}),
    ...(typeof name === 'string' && name.trim() ? { name: name.trim() } : {}),
    ...(typeof role === 'string' && role.trim() ? { role: role.trim() } : {}),
    ...(typeof email === 'string' && email.trim() ? { email: email.trim() } : {}),
    ...(typeof phone === 'string' && phone.trim() ? { phone: phone.trim() } : {}),
    ...(typeof score === 'number' ? { score } : {}),
    ...(typeof priority === 'string' && priority.trim() ? { priority: priority.trim() } : {}),
    ...(typeof nextAction === 'string' && nextAction.trim() ? { nextAction: nextAction.trim() } : {}),
    ...(typeof lastTouch === 'string' && lastTouch.trim() ? { lastTouch: lastTouch.trim() } : {}),
  }

  await dealsCollection.insertOne(deal)
  res.status(201).json({ ...deal })
})

async function updateDeal(req: Request, res: Response) {
  const id = Number(req.params.id)
  const { clientId, company, stage, amount, closeDate, owner, assignee, comment, name, role, email, phone, score, priority, nextAction, lastTouch } = req.body as {
    clientId?: unknown
    company?: unknown
    stage?: unknown
    amount?: unknown
    closeDate?: unknown
    owner?: unknown
    assignee?: unknown
    comment?: unknown
    name?: unknown
    role?: unknown
    email?: unknown
    phone?: unknown
    score?: unknown
    priority?: unknown
    nextAction?: unknown
    lastTouch?: unknown
  }

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID сделки должен быть положительным целым числом' })
    return
  }

  const updates: Partial<Deal> = {}

  if (clientId !== undefined) {
    if (!Number.isInteger(clientId) || Number(clientId) <= 0) {
      res.status(400).json({ error: 'Поле clientId должно быть положительным целым числом' })
      return
    }
    const normalizedClientId = Number(clientId)
    const clientExists = await clientsCollection.countDocuments({ id: normalizedClientId }, { limit: 1 })
    if (clientExists === 0) {
      res.status(404).json({ error: 'Клиент для сделки не найден' })
      return
    }
    updates.clientId = normalizedClientId
  }

  for (const [field, value] of Object.entries({ company, stage, closeDate, owner, assignee, comment, name, role, email, phone, priority, nextAction, lastTouch })) {
    if (value !== undefined && (typeof value !== 'string' || value.trim().length === 0)) {
      res.status(400).json({ error: `Поле ${field} должно быть непустой строкой` })
      return
    }
    if (typeof value === 'string') {
      const normalizedField = field === 'assignee' ? 'owner' : field
      updates[normalizedField as 'company' | 'stage' | 'closeDate' | 'owner' | 'comment' | 'name' | 'role' | 'email' | 'phone' | 'priority' | 'nextAction' | 'lastTouch'] = value.trim()
    }
  }

  if (amount !== undefined) {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
      res.status(400).json({ error: 'Поле amount должно быть неотрицательным числом' })
      return
    }
    updates.amount = amount
  }

  if (score !== undefined) {
    if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 100) {
      res.status(400).json({ error: 'Поле score должно быть числом от 0 до 100' })
      return
    }
    updates.score = score
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: 'Передай хотя бы одно поле для изменения' })
    return
  }

  const updatedDeal = await dealsCollection.findOneAndUpdate(
    { id },
    { $set: updates },
    { returnDocument: 'after', projection: { _id: 0 } },
  )

  if (!updatedDeal) {
    res.status(404).json({ error: 'Сделка не найдена' })
    return
  }

  res.status(200).json(updatedDeal)
}

app.put('/api/deals/:id', updateDeal)
app.patch('/api/deals/:id', updateDeal)

app.delete('/api/deals/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id)

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID сделки должен быть положительным целым числом' })
    return
  }

  const deletedDeal = await dealsCollection.findOneAndDelete(
    { id },
    { projection: { _id: 0 } },
  )

  if (!deletedDeal) {
    res.status(404).json({ error: 'Сделка не найдена' })
    return
  }

  res.status(200).json({ message: 'Сделка удалена', deal: deletedDeal })
})

app.get('/api/applications', async (_req: Request, res: Response) => {
  const applications = await applicationsCollection
    .find({}, { projection: { _id: 0 } })
    .sort({ id: 1 })
    .toArray()

  res.status(200).json(applications)
})

app.post('/api/applications', async (req: Request, res: Response) => {
  const { clientId, company, stage, score, status, amount, comment, name, role, email, phone, assignee, closeDate, value, priority, nextAction, lastTouch } = req.body as {
    clientId?: unknown
    company?: unknown
    stage?: unknown
    score?: unknown
    status?: unknown
    amount?: unknown
    comment?: unknown
    name?: unknown
    role?: unknown
    email?: unknown
    phone?: unknown
    assignee?: unknown
    closeDate?: unknown
    value?: unknown
    priority?: unknown
    nextAction?: unknown
    lastTouch?: unknown
  }

  if (!Number.isInteger(clientId) || Number(clientId) <= 0) {
    res.status(400).json({ error: 'Поле clientId должно быть положительным целым числом' })
    return
  }

  if (typeof company !== 'string' || company.trim().length === 0) {
    res.status(400).json({ error: 'Поле company должно быть непустой строкой' })
    return
  }

  if (typeof stage !== 'string' || stage.trim().length === 0) {
    res.status(400).json({ error: 'Поле stage должно быть непустой строкой' })
    return
  }

  if (!Number.isInteger(score) || Number(score) < 0 || Number(score) > 100) {
    res.status(400).json({ error: 'Поле score должно быть целым числом от 0 до 100' })
    return
  }

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
    res.status(400).json({ error: 'Поле amount должно быть неотрицательным числом' })
    return
  }

  if (status !== undefined && (typeof status !== 'string' || status.trim().length === 0)) {
    res.status(400).json({ error: 'Поле status должно быть непустой строкой' })
    return
  }

  for (const [field, fieldValue] of Object.entries({ comment, name, role, email, phone, assignee, closeDate, priority, nextAction, lastTouch })) {
    if (fieldValue !== undefined && (typeof fieldValue !== 'string' || fieldValue.trim().length === 0)) {
      res.status(400).json({ error: `Поле ${field} должно быть непустой строкой` })
      return
    }
  }

  if (value !== undefined && (typeof value !== 'number' || !Number.isFinite(value) || value < 0)) {
    res.status(400).json({ error: 'Поле value должно быть неотрицательным числом' })
    return
  }

  const normalizedClientId = Number(clientId)
  const clientExists = await clientsCollection.countDocuments({ id: normalizedClientId }, { limit: 1 })
  if (clientExists === 0) {
    res.status(404).json({ error: 'Клиент для заявки не найден' })
    return
  }

  const lastApplication = await applicationsCollection.findOne(
    {},
    { sort: { id: -1 }, projection: { id: 1 } },
  )

  const application: Application = {
    id: (lastApplication?.id ?? 0) + 1,
    clientId: normalizedClientId,
    company: company.trim(),
    stage: stage.trim(),
    score: Number(score),
    status: typeof status === 'string' && status.trim() ? status.trim() : 'Новая',
    amount,
    ...(typeof comment === 'string' && comment.trim() ? { comment: comment.trim() } : {}),
    ...(typeof name === 'string' && name.trim() ? { name: name.trim() } : {}),
    ...(typeof role === 'string' && role.trim() ? { role: role.trim() } : {}),
    ...(typeof email === 'string' && email.trim() ? { email: email.trim() } : {}),
    ...(typeof phone === 'string' && phone.trim() ? { phone: phone.trim() } : {}),
    ...(typeof assignee === 'string' && assignee.trim() ? { assignee: assignee.trim() } : {}),
    ...(typeof closeDate === 'string' && closeDate.trim() ? { closeDate: closeDate.trim() } : {}),
    ...(typeof value === 'number' ? { value } : {}),
    ...(typeof priority === 'string' && priority.trim() ? { priority: priority.trim() } : {}),
    ...(typeof nextAction === 'string' && nextAction.trim() ? { nextAction: nextAction.trim() } : {}),
    ...(typeof lastTouch === 'string' && lastTouch.trim() ? { lastTouch: lastTouch.trim() } : {}),
  }

  await applicationsCollection.insertOne(application)
  res.status(201).json({ ...application })
})

async function updateApplication(req: Request, res: Response) {
  const id = Number(req.params.id)
  const { clientId, company, stage, score, status, amount, comment, name, role, email, phone, assignee, closeDate, value, priority, nextAction, lastTouch } = req.body as {
    clientId?: unknown
    company?: unknown
    stage?: unknown
    score?: unknown
    status?: unknown
    amount?: unknown
    comment?: unknown
    name?: unknown
    role?: unknown
    email?: unknown
    phone?: unknown
    assignee?: unknown
    closeDate?: unknown
    value?: unknown
    priority?: unknown
    nextAction?: unknown
    lastTouch?: unknown
  }

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID заявки должен быть положительным целым числом' })
    return
  }

  const updates: Partial<Application> = {}

  if (clientId !== undefined) {
    if (!Number.isInteger(clientId) || Number(clientId) <= 0) {
      res.status(400).json({ error: 'Поле clientId должно быть положительным целым числом' })
      return
    }
    const normalizedClientId = Number(clientId)
    const clientExists = await clientsCollection.countDocuments({ id: normalizedClientId }, { limit: 1 })
    if (clientExists === 0) {
      res.status(404).json({ error: 'Клиент для заявки не найден' })
      return
    }
    updates.clientId = normalizedClientId
  }

  for (const [field, fieldValue] of Object.entries({ company, stage, status, comment, name, role, email, phone, assignee, closeDate, priority, nextAction, lastTouch })) {
    if (fieldValue !== undefined && (typeof fieldValue !== 'string' || fieldValue.trim().length === 0)) {
      res.status(400).json({ error: `Поле ${field} должно быть непустой строкой` })
      return
    }
    if (typeof fieldValue === 'string') {
      updates[field as 'company' | 'stage' | 'status' | 'comment' | 'name' | 'role' | 'email' | 'phone' | 'assignee' | 'closeDate' | 'priority' | 'nextAction' | 'lastTouch'] = fieldValue.trim()
    }
  }

  if (score !== undefined) {
    if (!Number.isInteger(score) || Number(score) < 0 || Number(score) > 100) {
      res.status(400).json({ error: 'Поле score должно быть целым числом от 0 до 100' })
      return
    }
    updates.score = Number(score)
  }

  if (amount !== undefined) {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
      res.status(400).json({ error: 'Поле amount должно быть неотрицательным числом' })
      return
    }
    updates.amount = amount
  }

  if (value !== undefined) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      res.status(400).json({ error: 'Поле value должно быть неотрицательным числом' })
      return
    }
    updates.value = value
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: 'Передай хотя бы одно поле для изменения' })
    return
  }

  const updatedApplication = await applicationsCollection.findOneAndUpdate(
    { id },
    { $set: updates },
    { returnDocument: 'after', projection: { _id: 0 } },
  )

  if (!updatedApplication) {
    res.status(404).json({ error: 'Заявка не найдена' })
    return
  }

  res.status(200).json(updatedApplication)
}

app.put('/api/applications/:id', updateApplication)
app.patch('/api/applications/:id', updateApplication)

app.delete('/api/applications/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id)

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID заявки должен быть положительным целым числом' })
    return
  }

  const deletedApplication = await applicationsCollection.findOneAndDelete(
    { id },
    { projection: { _id: 0 } },
  )

  if (!deletedApplication) {
    res.status(404).json({ error: 'Заявка не найдена' })
    return
  }

  res.status(200).json({ message: 'Заявка удалена', application: deletedApplication })
})

async function startServer() {
  await connectToDatabase()

  app.listen(PORT, () => {
    console.log(`CRM API запущен на http://localhost:${PORT}`)
    console.log(`MongoDB подключена: база «${MONGODB_DB_NAME}», коллекция «clients»`)
  })
}

export default app

if (!process.env.VERCEL) {
  startServer().catch(async (error: unknown) => {
    const message = error instanceof Error ? error.message : 'неизвестная ошибка'
    console.error(`Не удалось подключиться к MongoDB: ${message}`)
    await mongoClient?.close()
    process.exit(1)
  })
}
