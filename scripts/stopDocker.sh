#!/bin/bash

echo "Stopping all running Docker containers..."
docker stop $(docker ps -q)

echo "All containers have been stopped."
