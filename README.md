# Vayro Medicine Supply Chain

A React + TypeScript demo for tracking medicine batches from manufacture to pharmacy sale and public pack verification.

## Setup

```bash
npm install
npm run dev
```

Open the Vite URL printed in the terminal.

## Environment

Create a `.env.local` file:

```env
VITE_USE_MOCKS=true
VITE_API_URL=http://localhost:8080/api/v1
```

- `VITE_USE_MOCKS=true` starts the browser MSW mock API.
- `VITE_API_URL` selects the backend base URL. It defaults to `http://localhost:8080/api/v1`.

Set `VITE_USE_MOCKS=false` or omit it to call a real backend.

## Demo routes

- `/verify` and `/verify/:serial`
- `/manufacturer`
- `/distributor`
- `/pharmacy`
- `/regulator`
- `/regulator/batches/:id`
- `/regulator/reports`

## Commands

```bash
npm run dev
npm run build
npm run lint
npm run format
npm run preview
```

The mock API is session-only and resets on reload.
