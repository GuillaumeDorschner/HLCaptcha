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