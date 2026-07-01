# Real-Time Analog Clock

A real-time analog clock built with **Next.js + React + TypeScript** (statically exported) and a **Python + Flask** API exposed as Vercel serverless functions. Deployed as a single Vercel project.

## Features

- SVG analog clock face with hour, minute, and second hands
- Multiple timezones (IANA names)
- Light / dark theme toggle (persisted)
- Smooth-sweeping or classic ticking second hand
- Digital time + date readout

## Architecture

```
Real-Time-Analog-Clock/
├── frontend/      # Next.js (App Router, TS) -> static export to frontend/out
├── api/           # Flask app exposed as Vercel Python serverless functions
└── vercel.json    # Routes /api/* to the Flask function; serves frontend/out statically
```

On Vercel, the Next.js static export is served by Vercel's edge CDN. The Flask app only handles `/api/*` routes as serverless functions (Vercel does not run a long-running Flask server).

### API

- `GET /api/time?tz=<IANA>` — current time in the given timezone
- `GET /api/timezones` — list of available IANA timezones

## Local development

### Frontend (hot reload)

```bash
cd frontend
npm install
npm run dev
```

### Backend (Flask)

```bash
pip install -r api/requirements.txt
flask --app api/index.py --debug run
```

### Full stack (Vercel locally)

```bash
npm i -g vercel
vercel dev
```

## Deploy

```bash
vercel        # preview
vercel --prod # production
```

`vercel.json` runs `cd frontend && npm install && npm run build` and serves `frontend/out`.
