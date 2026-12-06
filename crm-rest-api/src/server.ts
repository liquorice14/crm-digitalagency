import express, { Request, Response } from 'express'

type Client = {
  id: number
  name: string
}

const app = express()
const PORT = Number(process.env.PORT) || 3000

app.use(express.json())

let nextId = 2
const clients: Client[] = [
  { id: 1, name: 'Алина' },
]

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    message: 'CRM API работает',
  })
})

app.get('/api/clients', (_req: Request, res: Response) => {
  res.status(200).json(clients)
})

app.post('/api/clients', (req: Request, res: Response) => {
  const { name } = req.body as { name?: unknown }

  if (typeof name !== 'string' || name.trim().length === 0) {
    res.status(400).json({
      error: 'Поле name должно быть непустой строкой',
    })
    return
  }

  const client: Client = {
    id: nextId++,
    name: name.trim(),
  }

  clients.push(client)
  res.status(201).json(client)
})

app.listen(PORT, () => {
  console.log(`CRM API запущен на http://localhost:${PORT}`)
})
