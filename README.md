# NDR Frontend

Веб-панель учебной системы **Network Detection and Response** (React + TypeScript + Vite).

Панель показывает обзор трафика, журнал инцидентов и топологию сети.  
Пока dashboard API на backend не готов — UI работает на **моках**. Автоматическая блокировка хостов **не выполняется**: кнопки изоляции — только рекомендация оператору (как в ТЗ backend).

Дизайн-референс (Google Stitch): `../design-reference/` (`dashboard/`, `incidents/`, `topology/`).

---

## Стек

| Технология | Назначение |
|------------|------------|
| React 19 + TypeScript | UI |
| Vite 8 | сборка и dev-сервер |
| Tailwind CSS 4 | тема / стили |
| React Router | маршруты |
| Recharts | график трафика на обзоре |
| `@xyflow/react` | интерактивная топология |

Шрифты: Syne, Plus Jakarta Sans, JetBrains Mono + Material Symbols.

---

## Быстрый старт

```bash
cd frontend
cp .env.example .env   # если ещё нет .env
npm install
npm run dev
```

Открыть: [http://127.0.0.1:5173/dashboard](http://127.0.0.1:5173/dashboard)

| Команда | Назначение |
|---------|------------|
| `npm run dev` | dev-сервер на `127.0.0.1:5173` |
| `npm run build` | production-сборка |
| `npm run preview` | просмотр сборки |

CORS на backend уже допускает `http://localhost:5173` и `http://localhost:3000` (см. `CORS_ALLOWED_ORIGINS`).

---

## Что уже сделано

### Оболочка и маршруты
- Layout: Sidebar + Header + область контента
- Маршруты:
  - `/` → редирект на `/dashboard`
  - `/dashboard` — обзор
  - `/incidents` — инциденты
  - `/topology` — топология
- В меню только три раздела: Обзор, Инциденты, Топология сети

### Dashboard (`/dashboard`)
- KPI-карточки
- График PPS (вх/исх) + протоколы / TCP-флаги
- Превью топологии → ссылка на `/topology`
- Панель агента с рекомендацией (изоляция disabled)
- Журнал инцидентов + телеметрия сенсоров (мок)

### Incidents (`/incidents`)
- KPI-полоса
- Фильтры: severity, status, confirmed/FP, IP, MAC
- Таблица + inspector
- Локальная смена статуса через service-слой (на моках):  
  `OPEN` | `ACKNOWLEDGED` | `RESOLVED` | `FALSE_POSITIVE`
- Значения severity/status/attack_class согласованы с domain backend

### Topology (`/topology`)
- React Flow: узлы, рёбра, zoom, minimap
- Раскладки: иерархическая / радиальная / силовая
- Режим фокуса атаки
- Inspector узла (IP/MAC/`mac:…`|`ip:…`, порты, связанные инциденты)
- Рекомендация изоляции без реального действия

### Общие UI и данные
- Общие компоненты: `src/components/ui/`
- Моки: `src/mocks/`
- Services: `src/services/` (готовы к подмене на API)
- Бейдж источника данных: **Мок-данные** / **API**

---

## Структура `src/`

```
src/
├── components/
│   ├── layout/       # Sidebar, Header, AppLayout
│   ├── dashboard/    # секции обзора
│   ├── incidents/    # таблица, фильтры, inspector
│   ├── topology/     # canvas, ноды, inspector
│   └── ui/           # общие UI-примитивы
├── pages/            # Dashboard / Incidents / Topology
├── services/         # HTTP-клиент и API-обёртки
├── mocks/            # мок-данные (пока VITE_USE_MOCKS=true)
├── types/            # TypeScript-модели
├── hooks/            # useAsyncResource
├── config/env.ts     # VITE_* настройки
└── lib/cn.ts
```

---

## Переменные окружения

См. `.env.example`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8080
VITE_USE_MOCKS=true
```

| Переменная | Описание |
|------------|----------|
| `VITE_API_BASE_URL` | Базовый URL backend |
| `VITE_USE_MOCKS` | `true` — моки; `false` — запросы к API |

Файл `.env` в git не коммитится.

---

## Для backend-разработчика

### Текущее состояние backend (на момент интеграции UI)
- Готово: `GET /healthz`, `GET /readyz`, `POST /api/v1/flows` (сенсор)
- Нет: dashboard API для панели
- Пользовательской auth у панели нет (учебный стенд)
- WebSocket — в планах

### Ожидаемый envelope ответов
Успех:
```json
{ "data": { } }
```

Ошибка:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "…"
  }
}
```

Frontend уже умеет разбирать такой формат (`src/services/http.ts`).

### Endpoints, которые ждёт UI

Пути зашиты в services как будущий контракт (пока при `VITE_USE_MOCKS=false` будут 404, пока их не реализуют):

| Метод | URL | Назначение | Service |
|-------|-----|------------|---------|
| `GET` | `/api/v1/dashboard` | Сводка обзора (KPI, traffic, agent, incidents preview, sensors) | `dashboardService.ts` |
| `GET` | `/api/v1/incidents` | Список инцидентов + summary | `incidentsService.ts` |
| `PATCH` | `/api/v1/incidents/:id` | Смена `status` | `incidentsService.ts` |
| `GET` | `/api/v1/topology` | Узлы, рёбра, summary | `topologyService.ts` |

Точные JSON-поля лучше согласовать с типами:
- `src/types/dashboard.ts`
- `src/types/incident.ts`
- `src/types/topology.ts`
- примеры в `src/mocks/`

### Модели, на которые ориентируется UI

**Incident**
- `severity`: `LOW` \| `MEDIUM` \| `HIGH` \| `CRITICAL`
- `status`: `OPEN` \| `ACKNOWLEDGED` \| `RESOLVED` \| `FALSE_POSITIVE`
- `attackClass`: `Normal` \| `PortScan` \| `DDoS` \| `BruteForce` \| `Unknown`
- плюс IP/MAC, `mlConfidence`, `agentVerdict`, `recommendedAction`

**Node / Edge**
- node id в стиле backend: `mac:AA:BB:…` или `ip:10.…`
- `isCompromised`, `deviceType`, протокол на ребре

### Как проверить связку
1. Backend на `:8080`, миграции применены.
2. В `frontend/.env`: `VITE_USE_MOCKS=false`.
3. Реализовать хотя бы один из GET выше.
4. `npm run dev` — бейдж должен стать **API**, данные с сервера.

---

## Аккаунт и Telegram

На `/account` доступны:

- привязка / отключение Telegram (существующий flow);
- блок **«Уведомления в Telegram»**: toggle, порог `MEDIUM|HIGH|CRITICAL`, статус `effective.can_receive`.

API: `GET|PUT /api/v1/telegram/notification-settings` (session; PUT через cookie CSRF Origin). BotFather token во Frontend **не** передаётся.

---

## Важно по продуктовым правилам

- Автоизоляция / quarantine в UI **disabled** — только текст рекомендации.
- PCAP / экспорт CSV — заглушки до появления API.
- Realtime (WebSocket) пока не подключён.

---

## Что дальше (без / с backend)

**Можно без backend:** полировка под `design-reference`, адаптив, тесты фильтров, расширение моков.

**Нужен backend:** реальные `GET/PATCH` выше, затем отключение моков и (опционально) WebSocket для live-обновлений.
