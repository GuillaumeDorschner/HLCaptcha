#!/bin/bash

SESSION_NAME="captcha"
LABEL_STUDIO_DATA_DIR="./backend/label_studio/data"

# load environment variables the launch script needs bash
set -a
source .env
set +a

if [ ! -d "$LABEL_STUDIO_DATA_DIR" ]; then
    echo "Creating Label Studio data dir"
    sudo mkdir -p "$LABEL_STUDIO_DATA_DIR"
    sudo chown -R 1001:1001 "$LABEL_STUDIO_DATA_DIR"
    sudo chmod -R 755 "$LABEL_STUDIO_DATA_DIR"
fi

if ! tmux has-session -t $SESSION_NAME 2>/dev/null; then
    tmux new-session -d -s $SESSION_NAME


    LABEL_STUDIO_CONTAINER=$(docker ps --format '{{.Names}}' | grep -m1 -oE "^${label_studio}.*$")
  
    if [ -n "$LABEL_STUDIO_CONTAINER" ]; then
        tmux send-keys -t $SESSION_NAME "cd backend/label_studio && docker compose up -d && docker compose logs --tail=10 -f" C-m
    else
        tmux send-keys -t $SESSION_NAME "cd backend/label_studio && docker compose logs --tail=10 -f" C-m
    fi


    tmux split-window -h -t $SESSION_NAME
    REDIS_CONTAINER=$(docker ps --format '{{.Names}}' | grep -m1 -oE "^${redis}.*$")
  
    if [ -n "$REDIS_CONTAINER" ]; then
        tmux send-keys -t $SESSION_NAME "cd database/redis && docker compose up -d && docker compose logs -f" C-m
    else
        tmux send-keys -t $SESSION_NAME "cd database/redis && docker compose logs logs --tail=10 -f" C-m
    fi


    tmux split-window -h -t $SESSION_NAME
    MONGODB_CONTAINER=$(docker ps --format '{{.Names}}' | grep -m1 -oE "^${mongoDB}.*$")
  
    if [ -n "$MONGODB_CONTAINER" ]; then
        tmux send-keys -t $SESSION_NAME "cd database/mongoDB && docker compose up -d && docker compose logs -f" C-m
    else
        tmux send-keys -t $SESSION_NAME "cd database/mongoDB && docker compose logs -f" C-m
    fi

    tmux split-window -h -t $SESSION_NAME
    tmux send-keys -t $SESSION_NAME "cd backend/consensus_engine/src && python main.py" C-m

    # tmux split-window -h -t $SESSION_NAME
    # tmux send-keys -t $SESSION_NAME "cd backend/mitm_server && pnpm run dev" C-m

    tmux split-window -h -t $SESSION_NAME
    tmux send-keys -t $SESSION_NAME "cd backend/jobs && pnpm run dev" C-m

    # tmux split-window -h -t $SESSION_NAME
    # tmux send-keys -t $SESSION_NAME "cd frontend && pnpm run dev" C-m

    tmux select-layout -t $SESSION_NAME even-horizontal
    tmux set-option -t $SESSION_NAME mouse on
fi

tmux attach -t $SESSION_NAME
