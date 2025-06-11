# 📦 Shared

The `shared` package contains common TypeScript types and service utilities used across all services in the Captcha ecosystem including the frontend, MITM server, jobs, and backend logic.

This ensures consistency, reusability, and type safety throughout the monorepo.

## What It Contains

### Types (`src/types/`)

this part of the codebase contains types that are shared across the entire codebase.

<!-- TODO: create the user task and annotation -->

- `WebSocketEvents.ts` — Type-safe definitions of all WebSocket messages (`InitCaptcha`, `TaskAssigned`, etc.)
- `User.ts` — Common user structure (e.g. score, ID, campaign state)
- `Task.ts` — Task schema across Redis/Mongo
- `Annotation.ts` — Label Studio-compliant annotation format

### Services (`src/services/`)

<!-- TODO: create the class for project -->

the current folder is for database services.

#### Redis

redis class is a singleton class that provides a connection to the redis database.

```javascript
import { RedisClient } from 'shared';

const client = RedisClient.getInstance();
client
  .set('key', 'value')
  .then(() => console.log('Value set successfully'))
  .catch((err) => console.error('Error setting value:', err));
```

#### Database

the database is a factory class that provides a connection to the database, because will defind the choice of database in the future currently it is using mongodb, and OpenSearch.

```javascript
// TODO: Example code for database connection
```

All the classes behind should be signleton classes, so that we can use them in the whole application.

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
