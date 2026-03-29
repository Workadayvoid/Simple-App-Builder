# VisualAppForge Workspace

## Overview

pnpm workspace monorepo using TypeScript. VisualAppForge is a Scratch-like, drag-and-drop block builder for React Native apps.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React 18 + Vite + Tailwind v4 + shadcn/ui
- **Auth**: Replit Auth (OIDC/PKCE)
- **Block editor**: Blockly (drag-and-drop)
- **Export**: JSZip → Expo project
- **AI**: OpenAI GPT-4o-mini for code refinement

## Architecture

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express 5 API server (auth, projects, AI refine)
│   └── visual-app-forge/   # React+Vite frontend (Dashboard + Editor)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   └── replit-auth-web/    # Browser auth hook (useAuth)
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Key Features

- **Drag-and-drop block editor** (Blockly): UI, Control, Data, Navigation blocks
- **Real-time code generation**: Blocks → React Native JSX
- **Phone preview panel**: Simulated mobile preview
- **Code panel**: Syntax-highlighted generated RN code
- **Save/Load**: Block XML persisted to PostgreSQL
- **AI Refine**: GPT-4o-mini refines block JSON into polished RN code (requires OPENAI_API_KEY)
- **Export**: JSZip generates complete Expo project download
- **Authentication**: Replit OIDC via `/api/login`
- **Dark mode**: Professional dark IDE theme
- **Todo template**: Pre-configured starter template

## Database Schema

- `users` — Replit auth users
- `sessions` — OIDC sessions
- `projects` — User block projects (id, name, slug, userId, blockXml, templateType)

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (auto-provisioned)
- `SESSION_SECRET` — Session signing secret
- `OPENAI_API_KEY` — Required for AI Refine feature
- `PORT` — Auto-assigned by Replit per service

## Routes

### API Server (`/api`)
- `GET /api/healthz` — Health check
- `GET /api/auth/user` — Current auth state
- `GET /api/login` — OIDC login redirect
- `GET /api/callback` — OIDC callback
- `GET /api/logout` — Logout
- `GET /api/projects` — List user's projects
- `POST /api/projects` — Create project
- `GET /api/projects/:id` — Get project
- `PUT /api/projects/:id` — Update project (name, blockXml)
- `DELETE /api/projects/:id` — Delete project
- `POST /api/projects/:id/ai-refine` — AI refine block JSON

### Frontend (`/`)
- `/` — Dashboard (project grid, login wall)
- `/editor/:id` — Block editor (Blockly workspace + code/preview panel)

## Package Scripts

- `pnpm --filter @workspace/api-server run dev` — Run API server
- `pnpm --filter @workspace/visual-app-forge run dev` — Run frontend
- `pnpm --filter @workspace/api-spec run codegen` — Regenerate API hooks/schemas
- `pnpm --filter @workspace/db run push` — Push DB schema changes

## TypeScript & Composite Projects

- `lib/*` packages are composite with declaration emit
- `artifacts/*` are leaf packages (typecheck only, no emit)
- Root `tsconfig.json` references composite libs only
