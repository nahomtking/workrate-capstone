# WorkRate – Deployment Guide

This document explains how the WorkRate application is deployed and how to configure its production environment.

## 1. Deployment Architecture

WorkRate uses three main services:

| Component | Platform | Purpose |
|---|---|---|
| Frontend | Vercel | Hosts the React application |
| Backend | Render | Hosts the NestJS API |
| Database | Neon PostgreSQL | Stores application data |

### Live Application URLs

- **Frontend:** https://workrate-capstone.vercel.app
- **Backend API:** https://workrate-api.onrender.com
- **GitHub Repository:** https://github.com/nahomtking/workrate-capstone

## 2. Frontend Deployment – Vercel

The frontend is built with React, TypeScript, and Vite.

### Configuration

| Setting | Value |
|---|---|
| Git Repository | `nahomtking/workrate-capstone` |
| Root Directory | `client` |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

### Environment Variables

Configure the following environment variable in Vercel:

```env
VITE_API_URL=https://workrate-api.onrender.com
```

Set it for the appropriate deployment environments.

### Deployment Process

1. Connect the GitHub repository to Vercel.
2. Set the root directory to `client`.
3. Configure the build command and output directory.
4. Add the `VITE_API_URL` environment variable.
5. Deploy the application.

Vercel can automatically redeploy the frontend when changes are pushed to the connected GitHub branch.

### React Router Configuration

The frontend uses React Router for client-side navigation.

The `client/vercel.json` file contains a rewrite rule that directs application routes to the frontend entry point. This allows routes such as `/login`, `/register`, and `/dashboard` to work when users refresh the page.

## 3. Backend Deployment – Render

The backend is built with NestJS and Prisma.

### Configuration

| Setting | Value |
|---|---|
| Git Repository | `nahomtking/workrate-capstone` |
| Root Directory | `api` |
| Build Command | `npm install --include=dev && npx prisma generate && npm run build` |
| Start Command | `npx prisma migrate deploy && npm run start:prod` |

### Environment Variables

Configure the following environment variables in Render:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `JWT_SECRET` | Secret used for signing JWT authentication tokens |
| `NODE_ENV` | Production environment |
| `PORT` | Port provided by Render |

**Security note:** Production credentials must be stored in the hosting provider's environment-variable settings. Never commit passwords, database connection strings, or JWT secrets to GitHub.

### Deployment Process

1. Create a Web Service in Render.
2. Connect the GitHub repository.
3. Set the root directory to `api`.
4. Configure the build and start commands.
5. Add the required environment variables.
6. Deploy the backend.

Render can automatically deploy new backend changes when the connected GitHub branch is updated.

## 4. Database Deployment – Neon PostgreSQL

WorkRate uses Neon PostgreSQL as its production database.

The backend connects to the database through Prisma using the `DATABASE_URL` environment variable.

### Database Configuration

1. Create a PostgreSQL project in Neon.
2. Obtain the database connection string.
3. Add the connection string to Render as `DATABASE_URL`.
4. Generate the Prisma client during the backend build.
5. Apply committed database migrations during deployment.

The production start command runs:

```bash
npx prisma migrate deploy
```

This applies existing migrations without creating new development migrations.

### Database Security

- Keep database credentials private.
- Do not commit production `.env` files.
- Use environment variables for database configuration.
- Commit Prisma migration files so production schema changes can be applied consistently.

## 5. Local Development Environment

For local development, create separate environment files.

### Backend

Create `api/.env`:

```env
DATABASE_URL="your_local_postgresql_connection_string"
JWT_SECRET="your_local_secret"
PORT=3000
```

Run:

```bash
cd api
npm install
npx prisma generate
npx prisma migrate dev
npm run start:dev
```

### Frontend

Create `client/.env`:

```env
VITE_API_URL=http://localhost:3000
```

Run:

```bash
cd client
npm install
npm run dev
```

## 6. Updating the Deployed Application

The GitHub repository is connected to the deployment platforms.

For normal code updates:

1. Make and test the changes locally.
2. Commit the changes to Git.
3. Push the changes to the `main` branch.
4. Allow Vercel and Render to deploy their respective changes.
5. Verify the updated application.

Frontend changes are deployed through Vercel, while backend changes are deployed through Render.

Database schema changes should be accompanied by committed Prisma migrations.

## 7. Deployment Verification

After deployment, verify:

- The frontend loads successfully.
- Registration and login work.
- Authenticated users can access their dashboards.
- The frontend communicates with the deployed API.
- Dashboard routes continue working after a browser refresh.
- Database operations work against the production database.

Deployment should be considered successful only after the relevant workflows have been tested.

## 8. Troubleshooting

### Frontend cannot communicate with the API

Check that the Vercel `VITE_API_URL` variable points to the correct backend URL and that the frontend has been redeployed after any environment-variable changes.

### Dashboard returns a 404 after refreshing

Check the `client/vercel.json` rewrite configuration and redeploy the frontend.

### Backend fails to start

Check the Render deployment logs, build command, environment variables, and database connection.

### Database migration fails

Verify that `DATABASE_URL` is correct and that the required migration files are committed to GitHub.

---

**WorkRate – Deployment Guide**