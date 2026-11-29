# Apex Holdings Limited — Corporate Website & Admin CMS

Full-stack corporate platform for **Apex Holdings Limited**, featuring a Next.js App Router public website (with interactive 3D architectural hero, divisions, products, sustainability, CSR, careers, and dark mode) paired with an Express + TypeScript + MongoDB/Mongoose REST API and Admin CMS.

---

## Architecture Overview

This workspace supports two clean run modes using the shared `backend/` MVC codebase:

1. **Unified Mode (Single Port `3000`)**: `server.ts` serves both the Next.js frontend and the Express `/api/v1/*` backend API on `http://localhost:3000`.
2. **Split Mode (Backend `5000` + Frontend `3000`)**: Run `backend/src/server.ts` independently on `http://localhost:5000` while running Next.js (`next dev`) on `http://localhost:3000`.

---

## 1. Required Software & Dependencies

Install the following before setting up the project on Windows:

- **Node.js v20 LTS or newer** (includes `npm`)
- **Git** (optional, for cloning/version control)
- **MongoDB Database** (choose one):
  - **MongoDB Atlas** (Cloud — recommended free M0 cluster), **or**
  - **MongoDB Community Server** (Local Windows service + MongoDB Compass)

---

## 2. Install Node.js on Windows

1. Download **Node.js LTS (v20.x or v22.x)** from [https://nodejs.org](https://nodejs.org).
2. Run the `.msi` installer with default options (ensure **"Add to PATH"** is checked).
3. Open **Windows PowerShell** and verify installation:

```powershell
node -v
npm -v
```

Both commands should print version numbers (e.g., `v20.x.x` and `10.x.x`).

---

## 3. MongoDB Atlas Setup Instructions (Recommended)

1. Sign in or create a free account at [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Click **Create** → choose the **M0 Free** tier cluster → select a nearby cloud region → click **Create Deployment**.
3. Under **Database Access**:
   - Click **Add New Database User**.
   - Choose **Password** authentication.
   - Enter a username (e.g., `apex_admin`) and a strong password.
   - Grant **Read and write to any database** (or `readWrite` on `apex_holdings`).
   - Save the user.
4. Under **Network Access**:
   - Click **Add IP Address**.
   - Click **Add Current IP Address** (or **Allow Access from Anywhere** `0.0.0.0/0` for development/preview environments).
5. Return to **Database** → click **Connect** → choose **Drivers (Node.js)** → copy the SRV connection string:

```text
mongodb+srv://<username>:<password>@<cluster-host>/?retryWrites=true&w=majority&appName=Cluster0
```

> **Note:** If your password contains special characters (`@`, `:`, `/`, `#`, `%`, `?`, `&`), URL-encode them (e.g., `@` → `%40`, `#` → `%23`).

---

## 4. Create the MongoDB Database

- **MongoDB Atlas**: Simply append `/apex_holdings` before the `?` query string in your `MONGODB_URI`. MongoDB automatically creates the `apex_holdings` database and collections on the first seed/write:

```text
mongodb+srv://<username>:<password>@<cluster-host>/apex_holdings?retryWrites=true&w=majority&appName=Cluster0
```

- **Local MongoDB Community Server**:
  - Start the local MongoDB Windows service (`net start MongoDB` in an Administrator terminal, or via `services.msc`).
  - Use the local connection URI:

```text
mongodb://127.0.0.1:27017/apex_holdings
```

---

## 5. Configure `MONGODB_URI`

Copy the environment templates in **Windows PowerShell** from the project root:

```powershell
Copy-Item .env.example .env
Copy-Item backend\.env.example backend\.env
```

Edit both `.env` (for unified mode) and `backend\.env` (for standalone backend mode) and set `MONGODB_URI`:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/apex_holdings?retryWrites=true&w=majority&appName=Cluster0
```

*(Never commit `.env` or `backend\.env` to version control.)*

---

## 6. Generate a Secure `JWT_SECRET`

Run this command in **Windows PowerShell** to generate a cryptographically random 64-character hex secret:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the generated output into `.env` and `backend\.env`:

```env
JWT_SECRET=<paste-generated-64-char-hex-string>
JWT_EXPIRES_IN=7d
```

---

## 7. Configure Initial Super Admin Environment Variables

Set these variables in `.env` / `backend\.env` to automatically create the initial Super Admin without duplicating existing accounts:

```env
ADMIN_NAME=Apex Super Admin
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=ChooseAStrongPassword123!
```

Requirements enforced by the backend:
- `ADMIN_PASSWORD` must be at least **8 characters**.
- Passwords are always hashed with `bcryptjs` (cost factor 12) before storage — plain-text passwords are never stored.
- If a `super_admin` account already exists in MongoDB, automatic seeding skips creating duplicates.

---

## 8. Install Frontend & Backend Dependencies

Open **Windows PowerShell** in the project root directory:

```powershell
# 1. Install root (Next.js frontend + unified server) dependencies
npm install

# 2. Install standalone backend dependencies
Set-Location backend
npm install
Set-Location ..
```

---

## 9. Run the Backend

### Option A: Standalone Express Backend (`PORT=5000`)

Ensure `backend\.env` has `MONGODB_URI`, `JWT_SECRET`, `PORT=5000`, and `CLIENT_URL=http://localhost:3000`.

From **Windows PowerShell** inside `backend\`:

```powershell
Set-Location backend
npm run dev
```

The standalone server validates environment variables and **refuses to start** if `MONGODB_URI` is missing or MongoDB is unreachable, logging clear diagnostic errors in the console.

### Option B: Unified Next.js + Express Server (`PORT=3000`)

Ensure `.env` in the project root has `MONGODB_URI`, `JWT_SECRET`, and `ADMIN_*` configured.

From the **project root**:

```powershell
npm run dev
```

---

## 10. Run the Frontend

- **If using Unified Mode (Option B above)**: The frontend and `/api/v1/*` API are both already running at `http://localhost:3000`.
- **If using Split Mode (Standalone Backend on `:5000`)**:
  1. In root `.env` (or `.env.local`), set:
     ```env
     NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
     ```
  2. Open a second **Windows PowerShell** window in the **project root** and run:
     ```powershell
     npx next dev -p 3000
     ```

---

## 11. Seed Initial Data & Super Admin

Run database seeding from the **`backend\`** directory in **Windows PowerShell**:

```powershell
Set-Location backend

# Seed corporate content + initial Super Admin (from ADMIN_NAME/ADMIN_EMAIL/ADMIN_PASSWORD)
npm run seed

# Or create/promote an initial Super Admin account interactively or via env vars
npm run create-admin
```

Alternatively, once MongoDB is connected and no admin exists yet, opening `/admin/login` automatically prompts the **First-Time Super Admin Setup** screen so you can create your initial Super Admin directly in the browser.

---

## 12. Access the Admin CMS

Open your browser and visit:

- **Admin Login**: `http://localhost:3000/admin/login`
- **Admin Dashboard**: `http://localhost:3000/admin`
- **Public Website**: `http://localhost:3000`
- **API Health Check**: `http://localhost:3000/api/v1/health` (or `http://localhost:5000/api/v1/health` in standalone mode)

---

## 13. Troubleshooting MongoDB Connection Errors

| Error / Symptom | Cause & Fix |
|---|---|
| `MongoDB Connection Required` on `/admin/login` | `MONGODB_URI` is missing or could not connect. Verify `.env` / `backend\.env`, restart the server, and click **Retry MongoDB Connection**. |
| `MongoServerSelectionError` / `ETIMEDOUT` | Atlas Network Access blocked your IP. Add your current IP (or `0.0.0.0/0` for dev) under **MongoDB Atlas → Network Access**. |
| `Authentication failed` (`bad auth`) | Incorrect database username/password, or unencoded special characters (`@`, `#`, `:`, `/`) in the password inside `MONGODB_URI`. |
| `ENOTFOUND _mongodb._tcp...` | Invalid Atlas cluster hostname or local DNS/firewall blocking SRV lookups. Re-copy the exact SRV string from Atlas. |
| `ECONNREFUSED 127.0.0.1:27017` | Local MongoDB Windows service is not running. Start it with `net start MongoDB` in an elevated PowerShell prompt. |

---

## 14. Production Deployment

### Unified Deployment (Next.js + Express on one server)

From the **project root** in Windows PowerShell:

```powershell
npm install
npm run build
$env:NODE_ENV="production"; npm start
```

### Split Deployment (Standalone Express API + Next.js Frontend)

1. **Build & start standalone backend** (inside `backend\`):
   ```powershell
   Set-Location backend
   npm install
   npm run build
   $env:NODE_ENV="production"; npm start
   ```
2. **Build & start frontend** (in project root with `NEXT_PUBLIC_API_URL` pointing to your deployed backend `/api/v1` URL):
   ```powershell
   npm install
   npm run build
   npx next start -p 3000
   ```

Ensure `MONGODB_URI`, a strong 32+ char `JWT_SECRET`, `CLIENT_URL` (matching your production frontend origin), and `NODE_ENV=production` are configured in your hosting provider's environment secrets.
