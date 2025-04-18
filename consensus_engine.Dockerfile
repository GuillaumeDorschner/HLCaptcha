FROM python:3.11-slim

WORKDIR /app

COPY backend/consensus_engine/healthcheck.sh ./healthcheck.sh
COPY backend/consensus_engine/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/consensus_engine/src ./src

EXPOSE 5000

CMD ["python", "src/main.py"]


# TODO: For the futur distroless

# FROM python:3-slim AS build-env
# WORKDIR /app

# COPY requirements.txt .
# RUN pip install --upgrade pip \
 # && pip install --target=/app/libs -r requirements.txt

# COPY . .

# FROM gcr.io/distroless/python3
# COPY --from=build-env /app /app
# WORKDIR /app
# ENV PYTHONPATH=/app/libs
# CMD ["/app/src/main.py"]
# # TODO: problem with pydantic and distroless image   File "/app/libs/pydantic_core/__init__.py", line 6, in <module>
# #    from ._pydantic_core import (
# #        ModuleNotFoundError: No module named 'pydantic_core._pydantic_core'