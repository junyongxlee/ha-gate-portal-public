# Gate Portal — Guest Frontend

Mobile-first static guest portal for the [ha-gate-portal](https://github.com/ha-gate-portal/ha-gate-portal) Home Assistant integration. Guests enter a shared PIN and control allowlisted entities (gates, doors, etc.).

No build step is required for production — deploy the static files directly.

## Prerequisites

1. Install the **Gate Portal** custom integration in Home Assistant.
2. Configure exposed entities, guest PIN, and enable the portal.
3. Host this frontend behind nginx with a reverse proxy to Home Assistant (recommended).

## Quick start (local dev)

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The dev server proxies `/api/gate_portal/*` to `http://localhost:8123`.

Optional branding: copy `config.json.example` to `config.json` and edit the title/subtitle.

## Production deployment (Proxmox / nginx)

### 1. Copy files

Copy the portal files to your web root (no build step):

```
index.html
css/
js/
config.json   # optional
```

### 2. Configure nginx

Use [`nginx.conf.example`](nginx.conf.example) as a template. Replace `HOMEASSISTANT_IP` with your HA host address.

The portal uses **relative API paths** (`/api/gate_portal/status`, `/api/gate_portal/action`). nginx proxies those requests to Home Assistant on the same origin — no CORS configuration needed in HA.

### 3. Docker

Copy and edit environment variables:

```bash
cp .env.example .env
# Set HA_HOST to your Home Assistant IP (reachable from the container)
```

Start with Docker Compose:

```bash
docker compose up -d --build
```

Open `http://localhost:8080` (or the `PORT` from `.env`).

| Variable | Description |
|----------|-------------|
| `HA_HOST` | Home Assistant hostname or IP (from inside the container) |
| `HA_PORT` | Home Assistant HTTP port (default `8123`) |
| `PORT` | Host port mapped to the portal (default `8080`) |

On Linux, `host.docker.internal` is available via `extra_hosts` in `docker-compose.yml`. For HA on another machine, set `HA_HOST` to its LAN IP (e.g. `192.168.1.100`).

## User flow

1. Guest enters PIN on the login screen.
2. Portal validates via `GET /api/gate_portal/status` (PIN sent in `X-Gate-Portal-Pin` header).
3. Control screen shows one card per exposed entity with action buttons from the API.
4. Tapping an action calls `POST /api/gate_portal/action`.
5. PIN is stored in `sessionStorage` for the browser session only.

## API reference

See the [ha-gate-portal README](https://github.com/ha-gate-portal/ha-gate-portal) for the full API contract.

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/gate_portal/status` | GET | Validate PIN, list entities |
| `/api/gate_portal/action` | POST | Execute entity action |

## Error handling

| Status | Guest sees |
|--------|------------|
| 401 | Incorrect access code / session expired |
| 503 | Portal unavailable |
| 404 | Device not available |
| Network error | Connection failure message |

## Project structure

```
index.html          # PIN and control views
css/styles.css      # Mobile-first styles
js/
  app.js            # Entry point, session restore
  api.js            # Gate Portal API client
  session.js        # PIN in sessionStorage
  ui.js             # View rendering
  actionLabels.js   # Human-readable action names
config.json.example # Optional branding
vite.config.js      # Dev server + API proxy only
nginx.conf.example  # Production nginx template
```
