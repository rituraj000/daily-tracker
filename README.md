# Daily Tracker

Daily Tracker is a React dashboard with an Express/MongoDB API for managing study tasks, timers, exam dates, and streaks.

## Run locally

Requirements: Node.js 20.19 or newer and MongoDB.

1. Copy `.env.example` to `.env` and set `MONGODB_URI` and `JWT_SECRET`.
2. Install dependencies:

   ```sh
   npm install
   cd client
   npm install
   cd ..
   ```

3. Start the API and Vite development server:

   ```sh
   npm run dev
   ```

The client runs on Vite and proxies `/api` requests to `http://localhost:5000`.

## Deploy

### GitHub

This working copy is already a Git repository on `main`, and its existing `origin` points to another repository. Create an **empty** GitHub repository (do not initialize it with a README), then add it as a separate remote so the existing remote is preserved:

```sh
git add .
git commit -m "Prepare Daily Tracker for deployment"
git remote add daily-tracker https://github.com/rituraj000/daily-tracker.git
git push -u daily-tracker main
```

### Backend on Render

The root `render.yaml` defines the web service on Render's Free compute plan. In Render, create a Blueprint from the GitHub repository and provide these secret environment variables:

- `MONGODB_URI`: your MongoDB connection string. In MongoDB Atlas, allow connections from Render (or use an appropriately restricted network policy).
- `JWT_SECRET`: a long, unique random secret.
- `CORS_ORIGIN`: the deployed Vercel site origin, for example `https://daily-tracker.vercel.app` (no trailing slash). Separate multiple allowed origins with commas.

Render supplies `PORT`; `NODE_ENV` is set to `production` by the Blueprint. The health endpoint is `/api/health`.

### Frontend on Vercel

Import the same GitHub repository as a Vercel project and set the **Root Directory** to `client`. Vercel uses `client/vercel.json` for the SPA route fallback. Add this environment variable before deploying:

- `VITE_API_URL`: `https://<your-render-service>.onrender.com/api`

After the Vercel deployment, make sure Render's `CORS_ORIGIN` matches the deployed site origin and redeploy the backend if you changed it.

### Create the first account

The app currently provides a login screen but no sign-up form. Create your account by sending a `POST` request to `https://<your-render-service>.onrender.com/api/auth/register` with JSON fields `name`, `email`, and `password` (and optionally `targetExam`). Do not use or publish shared demo credentials.

## Environment variables

See `.env.example` for local development settings. Never commit `.env` or put backend secrets in Vercel's `VITE_*` variables; Vite exposes those values to browsers.
