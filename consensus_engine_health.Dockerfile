FROM python:3.11-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONFAULTHANDLER=1

FROM base AS python-deps

RUN pip install pipenv \
    && apt-get update \
    && apt-get install -y --no-install-recommends gcc

COPY ./backend/consensus_engine/Pipfile .
COPY ./backend/consensus_engine/Pipfile.lock .
RUN PIPENV_VENV_IN_PROJECT=1 pipenv install --deploy

FROM gcr.io/distroless/python3

WORKDIR /app
COPY --from=python-deps /.venv/lib/python3.11/site-packages /app/site-packages
ENV PYTHONPATH=/app/site-packages
COPY backend/consensus_engine/src /app/src
COPY backend/consensus_engine/healthcheck.py /app/healthcheck.py

EXPOSE 6000
ENTRYPOINT ["python", "healthcheck.py"]