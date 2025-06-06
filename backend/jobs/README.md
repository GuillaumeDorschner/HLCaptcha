# Jobs Service — Captcha

This service is responsible for **ground truth computation**, **OOD detection**. It is written in TypeScript and runs as a Node.js job communicate with LabelStudio to synconys the Redis and MongoDB.

## Overview

This service automates background jobs for:

- Computing ground truth (GT) from annotations
- Verifying annotations using overlap and OOD metrics
- Cleaning MongoDB and Redis
- Syncing Redis and MongoDB states
- Injecting validated results into Label Studio

## Structure

```
jobs/
├── src/
│ ├── index.ts
│ ├── campaignsManager.ts
│ ├── groundTruthManager.ts
│ ├── syncRedisManager.ts
│ ├── deleteMongo.ts
│ └── deleteRedis.ts
├── package.json
└── tsconfig.json
```

## Getting Started

### Prerequisites

- **Node.js** ≥ v23.11.x & **pnpm**
- MongoDB + Redis accessible (usually via Docker)
- TypeScript (`tsc`) and TSX runner

### Install dependencies

```bash
pnpm install
```

## ️ Configuration

Configuration is done via environment variables. So configure your `.env` file from the `.env.example` file.

## Testing

```bash
pnpm test
# or
pnpm test:watch
```

## License

See the [LICENSE](../../LICENSE) file at the root of this repository for details.

## Author

**Guillaume Dorschner**
[guillaume.dorschner@gmail.com](mailto:guillaume.dorschner@gmail.com)
