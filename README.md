# crm-digitalagency

CRM-интерфейс для digital-агентства: заявки, клиенты, сделки, задачи и отчёты.

## Запуск

Сначала запусти backend в отдельном PowerShell:

```powershell
cd crm-rest-api
npm install
npm run dev
```

Затем в другом PowerShell запусти фронтенд из корня репозитория:

```bash
pnpm install
pnpm dev
```

Фронтенд будет доступен по адресу `http://localhost:5173`, а API — по адресу `http://localhost:3000`.

Во время локальной разработки запросы `/api` проксируются Vite на backend. Подключение MongoDB хранится в `crm-rest-api/.env` и не попадает в Git.

## Сборка

```bash
pnpm build
```
