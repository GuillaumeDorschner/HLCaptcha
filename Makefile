test: test_consensus test_jobs test_mitm test_frontend

test_consensus:
	cd backend/consensus_engine && pytest

## TODO: make jobs test
# test_jobs:
# 	cd backend/jobs && pnpm install && pnpm test

test_mitm:
	cd backend/mitm_server && pnpm install && pnpm test

test_frontend:
	cd frontend && pnpm install && pnpm exec playwright test
