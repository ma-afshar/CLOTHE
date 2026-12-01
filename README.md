# CLOTHÉ

An online clothing store.

## Tech Stack
- **Client:** React 19, Vite, Tailwind CSS 4, TypeScript
- **Server:** Bun, Elysia, Prisma 7, PostgreSQL

## Getting Started

### Server
```bash
cd server
cp .env.example .env   # set DATABASE_URL
bun install
bun run db:generate
bun run db:migrate
bun run db:seed
bun run dev
```

### Client
```bash
cd client
npm install
npm run dev
```
