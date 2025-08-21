# Contributing Guidelines

Thank you for your interest in contributing to this project! 🚀
Please follow these rules to ensure code quality, consistency, and maintainability.

## 📌 Contribution Process

1. **Fork** the repository and create a new branch:

   ```bash
   git checkout -b feat/new-feature
   ```

2. **Develop** your feature or fix while respecting:

   - Coding conventions (see below).
   - Unit and integration tests.
   - Documentation.

3. **Test** your changes locally:

   - `ake tes` for global testing
   - `pytest` for the backend (`backend/consensus_engine/tests`).
   - `pnpm test` for the frontend, jobs, and MITM server (`frontend/`, `jobs/`, `mitm_server/`, `shared/`).

4. **Commit & Push** following [Conventional Commits](https://www.conventionalcommits.org/).
   Examples:

   - `feat: add new object detection model`
   - `fix: correct Redis client bug`

5. **Open a Pull Request (PR)** and fill in the PR template if available.

## ⚠️ Mandatory Rule: Documentation & Diagrams

➡️ **Important**:
If you modify the **functionality** of any module (backend, frontend, jobs, mitm server, shared, etc.):

- Update the **PlantUML diagrams** in `docs/diagram/` you can use the plantuml code and regenerate the PNG images.
- Ensure the related documentation `Technical Design System.md` and `README.md` reflects your changes.

**Pull Requests will not be accepted unless diagrams and docs are updated accordingly.**

## 📂 Project Structure

The repository is organized as follows:

- **consensus/** → Consensus engine, ground truth, verify, time series, computer vision.
- **jobs/** → Job management (Mongo/Redis cleanup, sync, ground truth manager).
- **mitm_server/** → Man-in-the-middle server (API, WS, task manager) operate the logique.
- **frontend/** → Web interface (Next.js, Tailwind, shadcn/ui).
- **shared/** → Shared library (DB clients, Redis, OpenSearch).
- **deployments/** → Helm charts & Kubernetes manifests.
- **docs/** → Technical documentation, UML diagrams, architecture.
- **infra/** → Infrastructure configs (Prometheus, Nginx templates).
- **scripts/** → Utility scripts (launch, redis, stopDocker).

## 📝 Code Style & Conventions

- **Python**: PEP8, type hints recommended, format with `black`.
- **TypeScript**: ESLint + Prettier enforced.
- **Commits**: Follow Conventional Commits (`feat`, `fix`, `docs`, `refactor`).
- **Branches**:

  - `feat/*` → new features.
  - `fix/*` → bug fixes.
  - `docs/*` → documentation updates.

## ✅ Pull Request Checklist

Before submitting a PR, make sure:

- [ ] Code compiles and all tests pass.
- [ ] Documentation is updated if necessary.
- [ ] UML diagrams + PNG images are updated and synchronized with code changes.
- [ ] Code style follows project rules.
- [ ] Commits follow Conventional Commits.
