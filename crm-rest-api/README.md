# CRM REST API

Простой Backend для CRM-системы на Node.js, Express.js и TypeScript.

Данные клиентов хранятся в обычном массиве в памяти сервера. База данных и авторизация не используются.

## 1. Проверка Node.js на Windows

Открой PowerShell или Command Prompt и выполни:

```powershell
node --version
npm --version
```

Если обе команды показывают версии, всё готово.

Если появляется сообщение, что `node` или `npm` не найден, установи Node.js LTS с официального сайта:

https://nodejs.org/en/download

Во время установки оставь стандартные настройки. После установки закрой и заново открой терминал, затем повтори команды проверки.

## 2. Создание проекта

В PowerShell выполни:

```powershell
mkdir crm-rest-api
cd crm-rest-api
npm init -y
```

Команда `npm init -y` создаст файл `package.json`.

## 3. Установка зависимостей

Установи Express:

```powershell
npm install express
```

Установи TypeScript и типы для разработки:

```powershell
npm install --save-dev typescript ts-node-dev @types/node @types/express
```

Что делает каждая зависимость:

- `express` — создаёт HTTP-сервер и API-маршруты;
- `typescript` — проверяет и компилирует TypeScript;
- `ts-node-dev` — запускает TypeScript в режиме разработки и перезапускает сервер после изменений;
- `@types/node` — типы для Node.js;
- `@types/express` — типы для Express.js.

## 4. Настройка TypeScript

Создай файл `tsconfig.json` в корне проекта и вставь:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*.ts"]
}
```

Основные настройки:

- `rootDir` — папка с исходным TypeScript-кодом;
- `outDir` — папка для скомпилированного JavaScript;
- `strict` — строгая проверка типов;
- `esModuleInterop` — позволяет удобно импортировать Express.

## 5. Структура проекта

```text
crm-rest-api/
├── src/
│   └── server.ts
├── .gitignore
├── package.json
├── README.md
└── tsconfig.json
```

## 6. Код Backend

Создай папку `src`, а внутри неё файл `src/server.ts`.

Вставь полный код:

```typescript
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
```

Важные части:

- `express.json()` позволяет серверу читать JSON из POST-запроса;
- `clients` — массив клиентов в памяти;
- `nextId` автоматически выдаёт следующий уникальный ID;
- проверка `typeof name` не позволяет отправить число, объект или пустое значение;
- `name.trim()` убирает лишние пробелы по краям.

## 7. Скрипты в package.json

Замени содержимое `package.json` на:

```json
{
  "name": "crm-rest-api",
  "version": "1.0.0",
  "description": "Простой REST API для CRM на Node.js, Express и TypeScript",
  "main": "dist/server.js",
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "express": "^4.21.2"
  },
  "devDependencies": {
    "@types/express": "^5.0.5",
    "@types/node": "^22.10.2",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.7.3"
  }
}
```

## 8. Запуск Backend на порту 3000

Для разработки:

```powershell
npm run dev
```

Ожидаемый вывод:

```text
CRM API запущен на http://localhost:3000
```

Для обычного запуска через скомпилированный JavaScript:

```powershell
npm run build
npm start
```

Остановить сервер можно клавишами `Ctrl + C`.

## 9. Тестирование через Postman

Сначала запусти сервер командой `npm run dev`, затем открой Postman.

### Проверка сервера

1. Нажми **New Request**.
2. Выбери метод **GET**.
3. Вставь URL:

```text
http://localhost:3000/api/health
```

4. Нажми **Send**.

Ожидаемый статус: `200 OK`.

Ответ:

```json
{
  "status": "ok",
  "message": "CRM API работает"
}
```

### Получение всех клиентов

1. Выбери метод **GET**.
2. Вставь URL:

```text
http://localhost:3000/api/clients
```

3. Нажми **Send**.

Ожидаемый статус: `200 OK`.

Ответ до добавления нового клиента:

```json
[
  {
    "id": 1,
    "name": "Алина"
  }
]
```

### Добавление клиента

1. Выбери метод **POST**.
2. Вставь URL:

```text
http://localhost:3000/api/clients
```

3. Открой вкладку **Body**.
4. Выбери **raw**.
5. В выпадающем списке справа выбери **JSON**.
6. Вставь:

```json
{
  "name": "Данияр"
}
```

7. Нажми **Send**.

Ожидаемый статус: `201 Created`.

Ответ:

```json
{
  "id": 2,
  "name": "Данияр"
}
```

После этого повторный GET `/api/clients` покажет Алину и Данияра.

### Проверка ошибки пустого имени

1. Оставь метод **POST** и тот же URL.
2. В **Body → raw → JSON** вставь:

```json
{
  "name": "   "
}
```

3. Нажми **Send**.

Ожидаемый статус: `400 Bad Request`.

Ответ:

```json
{
  "error": "Поле name должно быть непустой строкой"
}
```

Также ошибка вернётся, если отправить `{}`, число вместо имени или имя не строкой.

## 10. Загрузка проекта на GitHub

1. На GitHub создай новый пустой репозиторий, например `crm-rest-api`.
2. Не добавляй к нему README и `.gitignore`, потому что они уже есть локально.
3. В PowerShell перейди в папку проекта:

```powershell
cd путь\к\crm-rest-api
```

4. Выполни команды:

```powershell
git init
git add .
git commit -m "Create CRM REST API"
git branch -M main
git remote add origin https://github.com/ТВОЙ_ЛОГИН/crm-rest-api.git
git push -u origin main
```

Замени `ТВОЙ_ЛОГИН` на свой логин GitHub. Если Git попросит авторизацию, войди через GitHub Credential Manager или используй Personal Access Token вместо пароля.

## Ограничения проекта

- Данные хранятся только в памяти процесса.
- После остановки или перезапуска сервера новые клиенты исчезнут.
- MongoDB, другие базы данных и авторизация не используются.
