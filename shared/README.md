# 📦 Shared

The `shared` package contains common TypeScript types and service utilities used across all services in the Captcha ecosystem including the frontend, MITM server, jobs, and backend logic.

This ensures consistency, reusability, and type safety throughout the monorepo.

## What It Contains

### Types (`src/types/`)

<!-- TODO: create the user task and annotation -->

- `WebSocketEvents.ts` — Type-safe definitions of all WebSocket messages (`InitCaptcha`, `TaskAssigned`, etc.)
- `User.ts` — Common user structure (e.g. score, ID, campaign state)
- `Task.ts` — Task schema across Redis/Mongo
- `Annotation.ts` — Label Studio-compliant annotation format

### Services (`src/services/`)

<!-- TODO: create the class for project -->

## Usage

Install via workspace reference:

```ts
// frontend/src/utils/ws.ts
import { WebSocketEvents } from 'shared/types/WebSocketEvents';
```

Or from a service:

```ts
import { RedisService } from 'shared/services/RedisService';
```

## Build & Compile

Use `pnpm` to build the package:

```bash
pnpm --filter @captcha/shared build
```

## Testing

To run unit tests for shared logic:

```bash
pnpm --filter @captcha/shared test
```

## Linked Workspaces

This package is consumed by:

- `frontend`
- `mitm_server`
- `jobs`

All services import this via the shared `pnpm-workspace.yaml`.

## License

See the [LICENSE](../LICENSE) file at the root of this repository for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
