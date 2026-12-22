# Deployment: Neon + Render + Vercel

Architecture:

- **Database:** Neon (PostgreSQL)
- **Backend:** Render web service (Docker, .NET 8 API in `Backend/`)
- **Frontend:** Vercel (React/Vite app in `Frontend/`)

The backend was converted from SQL Server to PostgreSQL (Npgsql EF Core
provider). The old SQL Server migrations were replaced with a single
PostgreSQL `InitialCreate` migration, which the app applies automatically on
startup, followed by seeding roles/permissions and the first admin user.

Deploy in this order: Neon → Render → Vercel → update Render CORS.

## 1. Neon (database)

1. Create a project at <https://console.neon.tech> — pick a region close to
   the Render region (`render.yaml` uses Frankfurt, so Neon
   `eu-central-1` / Frankfurt is a good match).
2. On the project dashboard, copy the **pooled** connection string. It looks
   like:

   ```text
   postgresql://<user>:<password>@ep-xxxx-pooler.<region>.aws.neon.tech/<database>?sslmode=require
   ```

   Keep it private — it goes into Render as an environment variable, never
   into git or chat.

## 2. Render (backend)

1. In Render, choose **New → Blueprint** and select this repository.
   Render reads `render.yaml` and creates the `jordan-performance-api`
   Docker web service.
2. Fill in the environment variables it prompts for:

   | Variable | Value |
   | --- | --- |
   | `ConnectionStrings__DefaultConnection` | The Neon pooled connection string from step 1 |
   | `Jwt__Key` | A fresh random secret, at least 32 characters, e.g. output of `openssl rand -base64 48` |
   | `Cors__AllowedOrigins` | Leave blank for the first deploy; set it in step 4 |
   | `Seed__AdminPassword` | The password for the first `admin` user — choose a strong one and store it in a password manager |

3. Deploy. On first start the app creates the schema in Neon and seeds the
   admin user (`admin` / the password above).
4. Verify: open `https://jordan-performance-api.onrender.com/health` —
   it should return `{"status":"ok"}`.

Notes:

- The free Render plan sleeps after inactivity, so the first request after a
  quiet period can take ~30–60 seconds. Upgrade the plan in `render.yaml`
  if that is a problem.
- `Seed__AdminPassword` is only used when the `Users` table is empty.
  Changing it later does not change the existing admin password.

## 3. Vercel (frontend)

1. In Vercel, **Add New → Project** and import this repository.
2. Set **Root Directory** to `Frontend`. Framework preset: **Vite**
   (build `npm run build`, output `dist` — also pinned in
   `Frontend/vercel.json`).
3. Add an environment variable (Production):

   | Variable | Value |
   | --- | --- |
   | `VITE_API_BASE_URL` | `https://jordan-performance-api.onrender.com/api` |

   Use your actual Render URL if it differs. Vite bakes this in at build
   time, so changing it later requires a redeploy.
4. Deploy and note the production URL, e.g.
   `https://jordan-performance.vercel.app`.

## 4. Connect CORS

1. Back in Render → `jordan-performance-api` → Environment, set:

   ```text
   Cors__AllowedOrigins=https://jordan-performance.vercel.app
   ```

   (Comma-separate multiple origins, e.g. to also allow a custom domain.
   No trailing slash.)
2. Save — Render redeploys automatically.
3. Open the Vercel URL and log in as `admin` with the seed password.

## Local development

Backend (needs a local PostgreSQL, or a Neon dev branch):

```bash
cd Backend
export ConnectionStrings__DefaultConnection="Host=localhost;Port=5432;Database=jordan_performance;Username=postgres;Password=postgres"
export Jwt__Key="local-dev-secret-at-least-32-characters-long"
export Seed__AdminPassword="choose-a-local-password"
dotnet run
```

Frontend:

```bash
cd Frontend
npm install
npm run dev   # http://localhost:5173, /api proxied to the backend
```

## Security notes

- Secrets (`ConnectionStrings__DefaultConnection`, `Jwt__Key`,
  `Seed__AdminPassword`) live only in Render environment variables.
  `Backend/appsettings.json` intentionally contains empty placeholders.
- A JWT key and a hard-coded admin password were previously committed to
  this repository. They are no longer used, but treat them as compromised:
  always set fresh values in Render, as described above.
