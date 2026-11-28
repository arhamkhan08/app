# Decision Studio

Decision Studio is a web and mobile app for recording decisions, comparing options against priorities, capturing research, and reviewing outcomes.

## Local development on Windows

```powershell
npm install
Copy-Item apps\api\.env.example apps\api\.env
Copy-Item apps\web\.env.example apps\web\.env.local
npm run db:generate --workspace=@repo/database
docker compose up -d postgres
npm run db:push --workspace=@repo/database
npm run dev
```

The web app is at http://localhost:3000. The API health check is at http://localhost:4000/api/health and Swagger is at http://localhost:4000/docs. Replace the placeholder `JWT_SECRET` in the local API env file with a random local-only value; use a separate long random secret in production.

To run the mobile app in another terminal:

```powershell
npm run start --workspace=mobile
```

For a physical phone, update `apiUrl` in `apps/mobile/app.json` to your computer's LAN IP instead of `localhost`.

## Deploy web to Vercel and API to Render

The Next.js web app is deployed separately from the NestJS API. The API uses PostgreSQL; do not use the local SQLite file for production.

1. Create a Render PostgreSQL database and a Render **Web Service** from this repository. Use the repository root as the service root.
2. Set the Render build command:

   ```sh
   npm ci --include=dev && npm run build --workspace=@repo/database && npm run build --workspace=api
   ```

3. Configure Render environment variables:
   - `NODE_ENV=production`
   - `DATABASE_URL`: the Render database's **internal** connection string, including `schema=public` in its query parameters
   - `JWT_SECRET`: a newly generated, long random secret
   - `WEB_URL`: your exact Vercel production origin, for example `https://your-project.vercel.app` (no trailing slash). Add trusted preview origins separated by commas if needed.
4. Set the Render start command to `npm run db:deploy --workspace=@repo/database && npm run start:prod --workspace=api`; this applies database migrations before the API starts. Set the health-check path to `/api/health`.
5. In Vercel, import the repository and set the project root directory to `apps/web`. Enable inclusion of files outside that directory for the monorepo workspace package. Use the Next.js framework preset, Node.js `24.x`, and build command `npm run build`. Set the install command to `npm ci --prefix=../.. --include=dev`; this installs from the root lockfile and keeps build tools available even when `NODE_ENV=production`.
6. Add the Vercel production environment variable `NEXT_PUBLIC_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api`, then deploy. Set it for Preview deployments too if previews should use the API, and include those preview origins in Render's comma-separated `WEB_URL`.
7. Verify `https://YOUR-RENDER-SERVICE.onrender.com/api/health`, then try registering on the Vercel site.

The production web build intentionally fails if `NEXT_PUBLIC_API_URL` is missing, rather than silently sending browser requests to localhost. Do not use the placeholder from `apps/api/.env.example` in production.
The root npm configuration accepts npm `11.19.1` through the latest npm 11 release. If Vercel still reports an `Unknown env config "cache-dir"` warning, remove any `npm_config_cache_dir` / `NPM_CONFIG_CACHE_DIR` project environment variable; this setting is not present in the repository.

## Checks

```powershell
npm run check-types
npm run build
npm run test --workspace=api
```
