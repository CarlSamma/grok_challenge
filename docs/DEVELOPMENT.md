# Development Guide

## Setup Instructions

### 1. Prerequisites
Before starting, make sure you have the following installed:
- **Node.js 20+** - [Download](https://nodejs.org/)
- **npm 10+** - Comes with Node.js
- **Docker & Docker Compose** - [Download](https://www.docker.com/)
- **Git** - [Download](https://git-scm.com/)

### 2. Clone and Install

```bash
# Clone the repository
git clone <repo-url>
cd grok_challenge

# Install dependencies for all workspaces
npm install
```

### 3. Environment Setup

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and add your credentials:
# - Set XAI_API_KEY with your xAI API key
# - Update DB credentials if needed (default: postgres/postgres)
nano .env
```

### 4. Start Local Services

```bash
# From the project root, start PostgreSQL and Redis
docker compose -f infra/docker-compose.yml up -d

# Verify services are running
docker compose -f infra/docker-compose.yml ps
```

Expected output should show:
- `grok_postgres` (healthy)
- `grok_redis` (healthy)

### 5. Start Development Servers

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
npm run dev --workspace=@grok/backend
# Should show: Backend server running on http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
npm run dev --workspace=@grok/frontend
# Should show: ▲ Next.js running on http://localhost:3000
```

### 6. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001/api
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## Project Organization

### Monorepo Structure

The project uses npm workspaces for code organization:

```
packages/
  └── shared/          # Shared types and utilities
      └── types.ts     # Core domain types used by frontend and backend

backend/               # NestJS backend
  ├── src/
  │   ├── main.ts      # Entry point
  │   └── app.module.ts # Root module
  └── package.json

frontend/              # Next.js frontend
  ├── app/
  │   ├── layout.tsx
  │   └── page.tsx
  └── package.json

infra/                 # Infrastructure
  ├── docker-compose.yml
  ├── docker-compose.prod.yml
  └── postgres-init.sql
```

## Common Development Tasks

### Install Dependencies
```bash
# Install for all workspaces
npm install

# Install in specific workspace
npm install --workspace=@grok/backend
```

### Build
```bash
# Build all packages
npm run build

# Build specific workspace
npm run build --workspace=@grok/frontend
```

### Code Formatting
```bash
# Format all code
npm run format

# Check formatting
npm run format:check
```

### Database

#### View Database
```bash
# Connect to PostgreSQL
psql -h localhost -U postgres -d grok_chatbot

# List tables
\dt

# Exit
\q
```

#### Reset Database
```bash
# Stop containers
docker compose -f infra/docker-compose.yml down

# Remove volumes (WARNING: deletes data)
docker compose -f infra/docker-compose.yml down -v

# Restart (database will be reinitialized)
docker compose -f infra/docker-compose.yml up -d
```

### Redis

#### View Redis Data
```bash
# Connect to Redis
redis-cli

# Check keys
keys *

# Exit
exit
```

## Debugging

### Backend Debug Logs
Set environment variable:
```bash
DEBUG=grok:* npm run dev --workspace=@grok/backend
```

### Frontend Debug
Use browser DevTools (F12 or Cmd+Option+I) and check Console tab.

### Database Queries
Enable TypeORM logging by setting in `.env`:
```bash
NODE_ENV=development
```

## Testing

### Run Tests
```bash
npm run test
```

### Run Tests in Specific Workspace
```bash
npm run test --workspace=@grok/backend
```

## Production Deployment

### Build Docker Images
```bash
# From project root
docker compose -f infra/docker-compose.prod.yml build
```

### Run Production Stack
```bash
# Set production environment variables
export NODE_ENV=production
export XAI_API_KEY=<your-key>

# Start services
docker compose -f infra/docker-compose.prod.yml up -d
```

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Docker Issues
```bash
# View logs
docker compose -f infra/docker-compose.yml logs -f

# Restart specific service
docker compose -f infra/docker-compose.yml restart postgres

# Remove and restart everything
docker compose -f infra/docker-compose.yml down -v
docker compose -f infra/docker-compose.yml up -d
```

### npm Module Resolution
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Or for specific workspace
rm -rf backend/node_modules
npm install --workspace=@grok/backend
```

## Code Style

The project uses:
- **ESLint** for linting
- **Prettier** for code formatting

Both are configured in `.eslintrc.json` and `.prettierrc.json`.

### Pre-commit Recommendations

Before committing, run:
```bash
npm run format
npm run lint
npm run build
```

## Next Steps

After setup is complete:

1. **Backend**: Create first API endpoint in `backend/src/auth/` module
2. **Frontend**: Build login page at `frontend/app/auth/`
3. **Database**: Add migrations for initial tables
4. **Integration**: Connect frontend to backend API

See the main README.md for feature roadmap and implementation phases.

## Getting Help

- Check `.env.example` for environment variable options
- Review spec-chatbot-grok-x-memory.md for complete technical requirements
- Check Docker logs for container issues
- Verify Node.js and npm versions match prerequisites

## Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [Next.js Documentation](https://nextjs.org/docs)
- [TypeORM Documentation](https://typeorm.io/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Docker Documentation](https://docs.docker.com/)
