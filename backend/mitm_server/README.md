# MITM Server

The **MITM (Man-In-The-Middle) Server** is the core gateway between the frontend CAPTCHA pop-up and backend services such as Redis, MongoDB, and Label Studio. It routes tasks to users, validates their annotations, manages WebSocket events, and stores/verifies annotations based on their score and trust level.

## Getting Started

### Prerequisites

- Node.js ≥ 18.x
- pnpm
- Redis and MongoDB running (see root `.env`)

### Run Locally

Make sure .env is set up with Redis, Mongo, and JWT (use to identify the user).

```bash
pnpm run dev
```

## API Endpoints

| Event     | Payload            | Description          |
| --------- | ------------------ | -------------------- |
| `/health` | `{ status: 'ok' }` | Healthcheck endpoint |

## WebSocket Events

### From Frontend → Server

| Event            | Payload                            | Description           |
| ---------------- | ---------------------------------- | --------------------- |
| `InitCaptcha`    | `{ JWTtoken }`                     | Start captcha session |
| `TasksCompleted` | `{ token, project, taskId, data }` | User completed a task |

### From Server → Frontend

| Event             | Payload                                | Description                    |
| ----------------- | -------------------------------------- | ------------------------------ |
| `TaskAssigned`    | `{ project, taskId, lsConfig }`        | Assigns a task to the user     |
| `CaptchaComplete` | `{ status: "done \| faill \| error" }` | Marks captcha flow as complete |

## Healthcheck

Used for docker & kubernetes liveness/readiness probes:

```bash
node healthcheck.js
```

Checks if the API is responsive on `/api/health`.

## How It Works

See the full [Technical Design System](../../docs/Technical%20Design%20System.md) for diagrams and flow.

## License

See the [LICENSE](../../LICENSE) file at the root of this repository for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
