test: test_consensus test_jobs test_mitm test_frontend test_shared

test_consensus:
	cd backend/consensus_engine && pytest

test_jobs:
	cd backend/jobs && pnpm install && pnpm test

test_mitm:
	cd backend/mitm_server && pnpm install && pnpm test

test_frontend:
	cd frontend && pnpm install && pnpm test

test_shared:
	cd shared && pnpm test

build: build_consensus build_jobs build_mitm build_frontend build_shared

build_consensus:
	docker build -t consensus_engine:latest -f consensus_engine.Dockerfile .

build_jobs:
	docker build -t jobs:latest -f jobs.Dockerfile .

build_mitm:
	docker build -t mitm_server:latest -f mitm_server.Dockerfile .

build_frontend:
	docker build -t frontend:latest -f frontend.Dockerfile .

build_shared:
	docker build -t shared:latest -f shared.Dockerfile .
