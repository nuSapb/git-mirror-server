# Git Mirror Server

A complete Git Mirror Server with automatic bi-directional synchronization, featuring a Git SSH Server, Backend API with auto-sync service, and a React UI with real-time sync status.

## Features

- **Git SSH Server** (Docker, port 2222) for secure client access
- **Backend API** (Node.js + Express, port 5000) with automatic synchronization
- **React UI** (port 3000) with real-time sync status and GitHub-inspired design
- **Automatic Sync** via node-cron (configurable intervals, default: every 5 minutes)
- **Per-repository sync tracking** with success/error/syncing status
- **Sync history logging** (last 100 entries per repo)
- **Manual sync triggers** with loading states
- **Error handling** per-repository (isolated failures)
- **Production-ready** with health checks, restart policies, and logging

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  Git SSH    │     │   Backend    │     │   React     │
│   Server    │◄────│     API      │◄────│     UI      │
│  (Port 2222)│     │  (Port 5000) │     │ (Port 3000) │
└─────────────┘     └──────────────┘     └─────────────┘
       │                    │
       └────────┬───────────┘
                │
           ┌────▼────┐
           │  Git    │
           │  Repos  │
           │ Volume  │
           └─────────┘
```

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Git installed
- Network access to Azure DevOps (or your remote Git service)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd git-mirror-server
   ```

2. **Run the setup script**
   ```bash
   chmod +x scripts/setup.sh
   ./scripts/setup.sh
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Build and start services**
   ```bash
   docker-compose build
   docker-compose up -d
   ```

5. **Access the UI**
   - Open http://localhost:3000 in your browser

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `GIT_SSH_PORT` | 2222 | SSH server port |
| `BACKEND_PORT` | 5000 | Backend API port |
| `FRONTEND_PORT` | 3000 | Frontend UI port |
| `SYNC_INTERVAL` | `*/5 * * * *` | Cron expression for sync interval |
| `MAX_SYNC_LOGS` | 100 | Maximum sync log entries per repo |
| `NODE_ENV` | production | Node.js environment |
| `LOG_LEVEL` | info | Logging level (debug, info, warn, error) |
| `REACT_APP_API_URL` | http://localhost:5000/api | API URL for frontend |
| `REACT_APP_REFRESH_INTERVAL` | 30000 | UI auto-refresh interval (ms) |

### Sync Interval Examples

- `*/5 * * * *` - Every 5 minutes (default)
- `*/15 * * * *` - Every 15 minutes
- `0 * * * *` - Every hour
- `0 */2 * * *` - Every 2 hours
- `0 0 * * *` - Once daily at midnight

## Adding Repositories

### Using the script

```bash
./scripts/add-repo.sh my-project https://dev.azure.com/org/project/_git/my-project
```

### Using the API

```bash
curl -X POST http://localhost:5000/api/repos \
  -H "Content-Type: application/json" \
  -d '{
    "name": "my-project",
    "remoteUrl": "https://dev.azure.com/org/project/_git/my-project"
  }'
```

### Manually

```bash
# Create bare repository
git init --bare /path/to/repos/my-project.git

# Add remote
cd /path/to/repos/my-project.git
git remote add origin https://dev.azure.com/org/project/_git/my-project
```

## API Endpoints

### Repositories

- `GET /api/repos` - List all repositories with sync status
- `GET /api/repos/:name/commits` - Get commits (query: `limit`, `branch`)
- `GET /api/repos/:name/commits/:hash` - Get commit diff
- `GET /api/repos/:name/branches` - List branches
- `POST /api/repos/:name/sync` - Trigger manual sync
- `GET /api/repos/:name/sync-status` - Get sync status
- `POST /api/repos` - Create new repository

### Sync

- `GET /api/sync/logs` - Get sync history (query: `repo`, `limit`)
- `GET /api/sync/status` - Get all sync statuses
- `POST /api/sync/all` - Trigger sync for all repositories

### Health

- `GET /health` - Health check endpoint

## Frontend Features

### Home Page
- Repository grid with sync status badges (🟢 Success, 🔴 Error, 🟡 Syncing)
- Auto-refresh every 30 seconds
- Manual sync button with loading state
- Last sync timestamp for each repository

### Repository Detail
- Commit history list
- Sync history tab
- Branch information
- Manual sync trigger

### Commit Detail
- Full commit diff with syntax highlighting
- Added/removed lines visualization

### Sync Logs
- Centralized sync history
- Filter by repository
- Duration tracking
- Error messages

## Docker Management

### Start all services
```bash
docker-compose up -d
```

### View logs
```bash
docker-compose logs -f
# Or specific service
docker-compose logs -f backend
```

### Stop all services
```bash
docker-compose down
```

### Rebuild after changes
```bash
docker-compose build --no-cache
docker-compose up -d
```

### Health check
```bash
./scripts/health-check.sh
```

## SSH Access

### Client Configuration

Add to `~/.ssh/config`:

```
Host git-mirror
    HostName localhost
    Port 2222
    User git
    IdentityFile /path/to/keys/id_rsa
```

### Clone Repository

```bash
git clone ssh://git@localhost:2222/git/repos/my-project.git

# Or with SSH config
git clone git-mirror:/git/repos/my-project.git
```

### Add SSH Key

Copy your public key to `./git-server/keys/authorized_keys`:

```bash
cat ~/.ssh/id_rsa.pub >> ./git-server/keys/authorized_keys
```

## Security Considerations

1. **SSH Keys**: Use strong RSA keys (4096 bits recommended)
2. **Network**: Consider running behind a reverse proxy with TLS
3. **Authentication**: Add API authentication for production use
4. **Secrets**: Store Azure PAT and other secrets securely
5. **Firewall**: Restrict access to trusted IPs only

## Monitoring

### Container Health
```bash
docker-compose ps
docker stats
```

### API Health
```bash
curl http://localhost:5000/health
```

### Sync Status
```bash
curl http://localhost:5000/api/sync/status
```

## Troubleshooting

### Common Issues

1. **Sync fails with authentication error**
   - Verify Azure PAT is valid and has proper permissions
   - Check remote URL is correct

2. **SSH connection refused**
   - Ensure git-server container is running
   - Check port mapping in docker-compose.yml
   - Verify authorized_keys file exists and has correct permissions

3. **Frontend can't connect to API**
   - Check REACT_APP_API_URL in environment
   - Verify backend container is healthy
   - Check network connectivity between containers

4. **Repositories not appearing**
   - Ensure repositories are bare (`.git` suffix)
   - Check volume mounting is correct
   - Verify permissions on repository directories

### Logs

```bash
# All services
docker-compose logs

# Backend only
docker-compose logs backend

# Follow logs
docker-compose logs -f --tail=100
```

## Development

### Local Backend Development
```bash
cd backend
npm install
npm run dev
```

### Local Frontend Development
```bash
cd frontend
npm install
npm start
```

## License

MIT License

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Support

For issues and feature requests, please create an issue in the repository.
