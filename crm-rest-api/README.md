# CRM REST API

Backend CRM на Node.js, Express и TypeScript с хранением клиентов в MongoDB Atlas.

## Структура

```text
crm-rest-api/
├── src/server.ts
├── .env                # локальные секреты, не коммитится
├── .env.example        # пример переменных окружения
├── .gitignore
├── package.json
└── tsconfig.json
```

## Переменные окружения

Создай файл `.env` рядом с `package.json`:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/
MONGODB_DB_NAME=crm
```

Настоящую строку подключения храни только в `.env`. Файл уже добавлен в `.gitignore`, поэтому он не попадёт на GitHub.

## Установка и запуск

В PowerShell:

```powershell
cd crm-rest-api
npm install
npm run dev
```

Сервер запускается на `http://localhost:3000`. При первом подключении создаётся база `crm`, коллекция `clients` и тестовый клиент `Алина`, если коллекция пустая.

Для production-сборки:

```powershell
npm run build
npm start
```

## API-маршруты

### GET `/api/health`

Проверяет сервер и соединение с MongoDB.

Ожидаемый ответ `200`:

```json
{
  "status": "ok",
  "message": "CRM API работает",
  "database": "connected"
}
```

### GET `/api/clients`

Возвращает всех клиентов из коллекции `clients`.

### POST `/api/clients`

Добавляет клиента. Тело запроса:

```json
{
  "name": "Данияр"
}
```

Успешный ответ — `201`. Если `name` отсутствует или пустой, сервер вернёт `400`.

### PUT/PATCH `/api/clients/:id`

Редактирует клиента. Пример тела:

```json
{
  "name": "Алина Сапарова"
}
```

Возвращает `200`. Если клиента нет, возвращается `404`.

### DELETE `/api/clients/:id`

Удаляет клиента и его задачи. Возвращает `200` с удалённым клиентом.

### GET `/api/tasks`

Возвращает все задачи из коллекции `tasks`.

### POST `/api/tasks`

Создаёт задачу. Обязательные поля — `title` и `clientId`:

```json
{
  "title": "Подготовить коммерческое предложение",
  "clientId": 1,
  "status": "В работе",
  "dueDate": "2026-12-14",
  "comment": "Связаться до конца дня"
}
```

### PUT/PATCH `/api/tasks/:id`

Обновляет задачу. Можно передать одно или несколько полей: `title`, `clientId`, `status`, `dueDate`, `comment`.

### DELETE `/api/tasks/:id`

Удаляет задачу. Возвращает `200` с удалённой задачей.

### GET `/api/deals`

Возвращает все сделки из коллекции `deals`.

### POST `/api/deals`

Создаёт сделку. Обязательные поля — `clientId`, `company`, `stage` и `amount`:

```json
{
  "clientId": 1,
  "company": "Qazaq Digital",
  "stage": "Квалификация",
  "amount": 5000000,
  "closeDate": "2026-12-20",
  "owner": "Алия Касымова",
  "comment": "Нужна финальная презентация"
}
```

### PUT/PATCH `/api/deals/:id`

Обновляет сделку. Можно изменить клиента, компанию, этап, сумму, дату закрытия, ответственного или комментарий.

### DELETE `/api/deals/:id`

Удаляет сделку. Возвращает `200` с удалённой сделкой.

### GET `/api/applications`

Возвращает все заявки из коллекции `applications`.

### POST `/api/applications`

Создаёт заявку. Обязательные поля — `clientId`, `company`, `stage`, `score` и `amount`:

```json
{
  "clientId": 1,
  "company": "Qazaq Digital",
  "stage": "Квалификация",
  "score": 90,
  "status": "Новая",
  "amount": 5000000,
  "comment": "Нужно связаться с клиентом"
}
```

### PUT/PATCH `/api/applications/:id`

Обновляет заявку. Можно изменить клиента, компанию, этап, балл, статус, сумму или комментарий.

### DELETE `/api/applications/:id`

Удаляет заявку. Возвращает `200` с удалённой заявкой.

## Данные для демонстрации

В MongoDB Atlas добавлены 10 клиентов, 20 задач, 10 сделок и 10 заявок. Повторный запуск API их не дублирует.

## Важно для GitHub и Vercel

Не добавляй `.env` в Git. Для Vercel или другого хостинга нужно отдельно создать переменную `MONGODB_URI` в настройках проекта, потому что локальный `.env` туда не загружается.
