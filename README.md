# Grok Chatbot with X Search and Memory

A full-stack agentic chatbot application that integrates with xAI's Responses API for stateful conversations, public X (Twitter) search via the `x_search` tool, and persistent application-level memory.

## Project Structure

```
grok_challenge/
├── backend/              # NestJS backend server
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
├── frontend/             # Next.js React application
│   ├── app/
│   ├── components/
│   ├── package.json
│   └── tsconfig.json
├── packages/
│   └── shared/          # Shared types and utilities
├── infra/               # Infrastructure and database
│   ├── docker-compose.yml
│   └── postgres-init.sql
├── .env.example         # Environment variables template
└── package.json         # Monorepo root
```

## Quick Start

### Prerequisites
- Node.js 20+
- npm 10+
- Docker & Docker Compose

### Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start local services (PostgreSQL, Redis):**
   ```bash
   docker compose -f infra/docker-compose.yml up -d
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env and add your xAI API key
   ```

4. **Run development servers:**
   
   In separate terminals:
   ```bash
   # Backend
   npm run dev --workspace=@grok/backend
   
   # Frontend
   npm run dev --workspace=@grok/frontend
   ```

   Or use the convenience script:
   ```bash
   npm run dev
   ```

### Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api

## Architecture Overview

### Technology Stack
- **Backend**: NestJS + TypeORM + PostgreSQL
- **Frontend**: Next.js + React + TailwindCSS
- **Real-time**: Server-Sent Events for streaming responses
- **Database**: PostgreSQL with pgvector for semantic search
- **Message Queue**: Redis with BullMQ
- **xAI Integration**: Responses API

### Core Modules

#### Backend (Phase 1)
- **AuthModule**: JWT authentication
- **SessionsModule**: Chat session management
- **ChatModule**: Message processing and streaming
- **WorkspaceModule**: Workspace context and access control
- **XaiIntegrationModule**: Responses API wrapper with streaming

#### Frontend (Phase 1)
- **Chat Interface**: Real-time message display
- **Workspace Selection**: Multi-tenant support
- **Session Management**: Resume previous conversations

#### Phase 2 (Memory & Reporting)
- **MemoryModule**: Persistent application memory layer
- **ReportModule**: Markdown, HTML, and PDF generation
- **Memory Retrieval**: Pre-chat context enrichment

#### Phase 3 (Audit & Compliance)
- **AuditModule**: Complete event logging
- **Compliance**: Export controls and retention policies

## Database Schema

Core tables created in `infra/postgres-init.sql`:
- `users` - User accounts and roles
- `workspaces` - Tenant workspaces
- `workspace_members` - Workspace access control
- `chat_sessions` - Conversation sessions
- `chat_turns` - Individual messages
- `memory_items` - Persistent memory with embeddings
- `reports` - Generated analysis reports
- `audit_events` - Complete audit trail

## Development

### Build all packages:
```bash
npm run build
```

### Run tests:
```bash
npm run test
```

### Format code:
```bash
npm run format
```

### Check formatting:
```bash
npm run format:check
```

## Key Features

### Current (MVP - Sprint 1)
- [ ] User authentication with JWT
- [ ] Workspace management
- [ ] Chat UI with streaming responses
- [ ] xAI Responses API integration
- [ ] x_search tool parameter validation
- [ ] Session persistence and resumption
- [ ] Chat transcript storage

### Planned (Sprint 2)
- [ ] Memory layer (user, workspace, session)
- [ ] Report generation (Markdown, PDF)
- [ ] Thread inspector view
- [ ] Semantic memory retrieval
- [ ] Basic audit logging

### Future (Sprint 3)
- [ ] Advanced RBAC
- [ ] Compliance export controls
- [ ] Dashboard and analytics
- [ ] Batch analysis jobs
- [ ] Integration with external systems

## Environment Variables

See `.env.example` for all required environment variables.

Key variables:
- `XAI_API_KEY` - Your xAI API key (required for xAI integration)
- `DB_*` - PostgreSQL connection details
- `JWT_SECRET` - JWT signing secret (change in production)
- `NODE_ENV` - Set to "production" in production deployments

## Contributing

Follow the code style enforced by ESLint and Prettier. Run `npm run format` before committing.

## License

Proprietary - All rights reserved
