# Cloud Connections

A Vue 3 frontend and Node.js/Express backend for managing cloud account connections.

## Structure

```
/
├── frontend/    Vue 3 + Vite
├── backend/     Node.js + Express
└── README.md
```

## Backend

```bash
cd backend
npm install
npm start
```

Runs on `http://localhost:3001`

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/connections | Returns all connections |
| POST | /api/connections/active | Sets active connection by `{ "id": "conn_001" }` |
| GET | /api/connections/active | Returns the current active connection |

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173`

The frontend uses mocked data and does not require the backend to run.

## Assumptions

- Active connection state resets on page refresh — no persistence layer was required.
- Frontend mock data matches the backend data exactly.
- CORS is enabled on the backend to support the Vite dev server.
- Dark mode is applied by default, following the OS preference.
