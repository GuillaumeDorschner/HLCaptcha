FROM python:3.11-slim AS base

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONFAULTHANDLER=1

FROM base AS python-deps

WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends gcc

RUN python -m venv .venv
COPY backend/consensus_engine/requirements.txt requirements.txt
RUN pip install -r requirements.txt


FROM gcr.io/distroless/python3

WORKDIR /app

COPY --from=python-deps /app/.venv/lib/python3.11/site-packages /app/site-packages

ENV PYTHONPATH=/app/site-packages
COPY backend/consensus_engine /app

EXPOSE 5000
ENTRYPOINT ["python", "/app/src/main.py"]