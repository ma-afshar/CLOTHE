# CLOTHÉ

An online clothing store with a customer storefront and an admin panel.

## Tech Stack
- **Client:** React 19, Vite, Tailwind CSS 4, TypeScript
- **Server:** Bun, Elysia, Prisma 7
- **Database:** PostgreSQL

## Running the Project Locally

### 1. Prerequisites
Install the following first:
- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 20 or newer (for the client)
- [Bun](https://bun.sh/) (for the server)
- [PostgreSQL](https://www.postgresql.org/download/) 14 or newer, running locally

### 2. Clone the repository
```bash
git clone https://github.com/ma-afshar/CLOTHE.git
cd CLOTHE
```

### 3. Create the database
Create an empty PostgreSQL database named `clothe`:
```bash
psql -U postgres -c "CREATE DATABASE clothe;"
```
(Or create it with pgAdmin or any other tool.)

### 4. Set up the server
```bash
cd server
cp .env.example .env
```
Open `server/.env` and set `DATABASE_URL` to match your PostgreSQL user, password and port:
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/clothe"
```
Then install dependencies, create the tables, load the sample data and start the API:
```bash
bun install
bun run db:generate
bun run db:migrate
bun run db:seed
bun run dev
```
The API now runs at `http://localhost:3000`.

### 5. Set up the client
Open a **second terminal** from the project root:
```bash
cd client
npm install
npm run dev
```
The site now runs at `http://localhost:5173`. In development, Vite forwards all `/api` requests to the server on port 3000, so no extra configuration is needed.

### 6. Use the site
- Storefront: `http://localhost:5173`
- Admin panel: sign in with one of the admin accounts created by the seed script (see `server/prisma/seed.ts`).

## Useful Commands

| Where | Command | What it does |
| --- | --- | --- |
| `server` | `bun run dev` | Start the API with auto-reload |
| `server` | `bun run db:migrate` | Apply database migrations |
| `server` | `bun run db:seed` | Load sample data |
| `server` | `bun run typecheck` | Type-check the server |
| `client` | `npm run dev` | Start the dev server |
| `client` | `npm run build` | Create a production build |
| `client` | `npm run lint` | Lint the code |

## Troubleshooting
- **Database connection error:** check that PostgreSQL is running and that `DATABASE_URL` in `server/.env` has the right user, password and port.
- **Port already in use:** the API uses port 3000 and the client uses 5173. Stop whatever else is using them.
- **Empty pages or failed requests:** make sure the server is running before opening the site.
