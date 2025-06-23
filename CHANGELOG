# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

<!--
### Changed
- N/A for initial release

### Fixed
- N/A for initial release

### Removed
- N/A for initial release
-->

## \[Unreleased]

### Added

- AI pre-annotation for object detection
- LLM scoring implementation
- MITM will verify if the user is tasked to the annotaion data before sending it to the user for security reasons

## \[0.2.0] - 30-06-2025

### Added

- **Database Enhancements**
  - **Optimization** of Redis and database interactions for better performance using the Singleton pattern
  - Implementation of Factory pattern for database abstractions (MongoDB and Opensearch)
  - **Opensearch** integration providing advanced search capabilities

## \[0.1.0] - 02-06-2025

### Added

- **Monorepo structure** managed with pnpm, including packages:

  - `backend`, `frontend`, `shared`, `jobs`, `consensus_engine`, `mitm_server`

- **Frontend** (Next.js, React, TypeScript)

  - Integration of `shadcn/ui` for reusable design components
  - Popup-based Label Studio integration for task annotation

- **Backend services**

  - **Consensus Engine** (Python & FastAPI)

    - Ground-truth computation and verification for object detection annotations

  - **MITM proxy** (Express & TypeScript)

    - Intercepts Label Studio traffic
    - Task management and WebSocket-based real-time updates

  - **Jobs service** (Node.js & TypeScript)

    - Schedules ground-truth computations
    - Synchronizes Label Studio with Redis and MongoDB

- **Databases**

  - **Redis** for fair task distribution among users
  - **MongoDB** for persisting campaigns, tasks, and annotations
  - **MinIO** for storing images and videos (optional)
  - **PostgreSQL (labelstudio)** for storing user data and task metadata (optional but recommended for heavy usage)

- **Orchestration & Deployment**

  - Docker Compose setup for local development
  - Kubernetes manifests and Helm chart located in `deployments/`

- **CI/CD**

  - GitHub Actions and GitLab CI pipelines for all services

- **Security & Configuration**

  - JWT/OIDC-based authentication
  - Environment variable management via `.env` and Kubernetes Secrets

- **Documentation**
  - README files for each service
  - API documentation for backend services
  - Technical design system documentation in `docs/` using PlantUML and markdown.
