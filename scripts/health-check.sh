#!/bin/bash

echo "Git Mirror Server Health Check"
echo "==============================="

# Check Git SSH Server
echo -n "Git SSH Server: "
if docker ps --filter "name=git-mirror-ssh" --filter "status=running" | grep -q git-mirror-ssh; then
    echo "Running ✓"
else
    echo "Not Running ✗"
fi

# Check Backend API
echo -n "Backend API: "
if curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/health | grep -q "200"; then
    echo "Healthy ✓"
else
    echo "Unhealthy ✗"
fi

# Check Frontend
echo -n "Frontend UI: "
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ | grep -q "200"; then
    echo "Healthy ✓"
else
    echo "Unhealthy ✗"
fi

# Check Docker volumes
echo ""
echo "Docker Volumes:"
docker volume ls --filter "name=git-mirror" --format "  {{.Name}}: {{.Driver}}"

# Check network
echo ""
echo "Docker Network:"
docker network ls --filter "name=git-mirror" --format "  {{.Name}}: {{.Driver}}"

echo ""
echo "Container Status:"
docker-compose ps
