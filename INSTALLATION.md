# Installation Guide — Prime S D Sion Matriculation Higher Secondary School Portal

This guide walks you through installing and running the Student Academic Portal from
scratch, whether you just want to try it on your laptop or put it live for the school.

---

## 1. Prerequisites

Install these before you start:

| Tool | Minimum version | Check with | Download |
|---|---|---|---|
| Node.js | 18.17 or newer (20 LTS recommended) | `node -v` | https://nodejs.org |
| npm | comes with Node.js | `npm -v` | — |

You do **not** need to install any database (PostgreSQL, MySQL, MongoDB, etc.) — the
app reads directly from an Excel file.

> **Windows users:** install Node.js from the link above, then use PowerShell or
> Command Prompt for all commands below. Everything works identically on
> Windows, macOS, and Linux.

---

## 2. Unzip the project

Unzip `student-academic-portal.zip` anywhere on your computer, then open a terminal
inside the extracted folder:

```bash
cd student-portal
```

You should see a `package.json` file in this folder — if you don't, `cd` into the
folder that contains it.

---

## 3. Install dependencies

```bash
npm install
```

This downloads Next.js, React, Tailwind CSS, Framer Motion, Recharts, and the `xlsx`
library into a `node_modules` folder. It usually takes 1–3 minutes.

---

## 4. Configure environment variables

The project already ships with a working `.env.local` file so you can try it
immediately. Open it in any text editor:

```
student-portal/.env.local
```

```env
SESSION_SECRET=demo-session-secret-please-change-in-production-1234567890
ADMIN_PASSWORD=admin123
NEXT_PUBLIC_SCHOOL_NAME=Prime S D Sion Matriculation Higher Secondary School
```

| Variable | What it does | Action needed |
|---|---|---|
| `SESSION_SECRET` | Signs student/admin login cookies | Change to a long random string before going live |
| `ADMIN_PASSWORD` | Password for `/admin` | Change to something only staff know |
| `NEXT_PUBLIC_SCHOOL_NAME` | Shown on login page, header, dashboard | Already set for your school |

To generate a strong random secret, run:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the output as the value of `SESSION_SECRET`.

---

## 5. Add your student data

The project already includes a **sample** `data/students.xlsx` with 3 demo students,
so you can try the whole app before adding real data. When you're ready to switch to
real records, you have two options:

**Option A — Replace the file directly:**
Save your school's Excel export as `data/students.xlsx` (same file name, same
folder), overwriting the sample. The app reads it fresh every time — no restart
needed.

**Option B — Upload through the Admin Panel (recommended):**
Once the app is running (see Step 6), go to `/admin/login`, sign in, and use
**Upload File** under "Student Records (Excel)". This is the same method your school
staff will use going forward, including replacing the file later.

### Required column format

One row per student. Column headers (case-insensitive):

- `Student Name`
- `Gmail ID` — used for login, must be unique per student
- `Class`, `Section`, `Roll Number`
- `Teacher Remarks`
- `Photo` (optional — a public image URL)
- Subject/exam columns, e.g. `Mathematics - Term 1`, `Mathematics - Term 2`,
  `Science - Unit Test 3` — there's no fixed subject list. Any new column becomes a
  new subject card automatically (e.g. add `Computer Science - Term 1` and a
  "Computer Science" card just appears), and each subject can have any number of
  exam columns. See the main `README.md` for full details.

---

## 6. Run the app locally

```bash
npm run dev
```

Once you see `Ready in ...ms`, open your browser to:

```
http://localhost:3000
```

**Student login (sample data):**
- `aarav.kumar@gmail.com`
- `meera.iyer@gmail.com`
- `rohan.das@gmail.com`

**Admin panel:** http://localhost:3000/admin/login — password `admin123` (or whatever
you set in `.env.local`)

Stop the server anytime with `Ctrl + C` in the terminal.

---

## 7. (Optional) Regenerate sample data

If you ever want to reset back to the sample dataset for testing:

```bash
npm run seed
```

This overwrites `data/students.xlsx` with the 3 demo students.

---

## 8. Building for production

To create an optimized production build:

```bash
npm run build
npm run start
```

`npm run start` serves the production build, by default on port 3000. Set a
different port with `PORT=4000 npm run start` if needed.

---

## 9. Deploying for free

Because the app **writes to the local filesystem** — `data/students.xlsx` and
`public/branding/logo.*` change whenever the admin uploads a new file — it needs a
host with a **real, persistent disk**. This rules out pure serverless platforms.
Below are three genuinely free ways to host it, from easiest to most control.

> **Not suitable without changes:** Vercel, Netlify, and similar "serverless"
> platforms. Their filesystem is read-only (or wiped) between requests, so an
> admin's uploaded Excel file or logo would vanish almost immediately. Skip these
> unless you're willing to swap file storage for something like S3/Blob storage.

---

### Option A — Fly.io (recommended: free, real persistent volume)

Fly.io's free allowance includes small always-on VMs **and** a free persistent
volume, which is exactly what this app needs.

1. **Install the CLI** and sign up (no credit card needed for the free tier):
   ```bash
   # macOS / Linux
   curl -L https://fly.io/install.sh | sh
   # Windows (PowerShell)
   pwsh -Command "iwr https://fly.io/install.ps1 -useb | iex"
   ```
   ```bash
   fly auth signup   # or: fly auth login
   ```

2. **From inside your `student-portal` folder**, launch the app:
   ```bash
   fly launch --no-deploy
   ```
   - Choose an app name (e.g. `prime-sdsion-portal`) — this becomes part of your URL.
   - Pick a region close to your school.
   - When asked about a Postgres/Redis database, say **No** — this app doesn't need one.

3. **Create a persistent volume** for the data folder (1GB is free-tier eligible):
   ```bash
   fly volumes create portal_data --size 1 --region <the region you picked>
   ```

4. **Open the generated `fly.toml`** and add a mount so the volume is attached at
   `/app/data` (adjust the app's internal path if you changed the project layout):
   ```toml
   [mounts]
     source = "portal_data"
     destination = "/app/data"
   ```
   Since `public/branding` also needs to persist, either mount a second small volume
   there, or (simplest) move logo storage under `data/branding` and update
   `LOGO_DIR` in `src/lib/constants.ts` to point inside the mounted volume.

5. **Set your secrets** (never commit real secrets to git):
   ```bash
   fly secrets set SESSION_SECRET="$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")"
   fly secrets set ADMIN_PASSWORD="choose-a-strong-password"
   fly secrets set NEXT_PUBLIC_SCHOOL_NAME="Prime S D Sion Matriculation Higher Secondary School"
   ```

6. **Add a `Dockerfile`** (Fly builds from one) — a minimal one for Next.js:
   ```dockerfile
   FROM node:20-slim
   WORKDIR /app
   COPY package*.json ./
   RUN npm install
   COPY . .
   RUN npm run build
   EXPOSE 3000
   CMD ["npm", "run", "start"]
   ```

7. **Deploy:**
   ```bash
   fly deploy
   ```
   Fly prints your live URL, e.g. `https://prime-sdsion-portal.fly.dev`.

8. **Redeploy after future code changes** with `fly deploy` again — the mounted
   volume (and anything the admin uploaded) survives every redeploy and restart.

---

### Option B — Oracle Cloud Always Free VM (most generous long-term free tier)

Oracle's "Always Free" tier (not a trial — it doesn't expire) includes small VMs
with real disks, so this is a solid free permanent home if you don't mind a bit more
server setup.

1. Sign up at https://www.oracle.com/cloud/free/ and create an **Always Free**
   Ampere (ARM) or Micro VM instance running **Ubuntu 22.04**.
2. In the Oracle Cloud console, open the instance's security list / add an
   **Ingress Rule** allowing TCP port 80 (and 443 if you'll add HTTPS) from `0.0.0.0/0`.
3. SSH into the VM:
   ```bash
   ssh ubuntu@<your-vm-public-ip>
   ```
4. Install Node.js and pm2:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   sudo npm install -g pm2
   ```
5. Upload your project (from your own computer, not the VM):
   ```bash
   scp -r student-portal ubuntu@<your-vm-public-ip>:~/
   ```
6. Back on the VM, install, configure, and build:
   ```bash
   cd ~/student-portal
   npm install
   nano .env.local   # set real SESSION_SECRET and ADMIN_PASSWORD
   npm run build
   ```
7. Run it permanently with pm2:
   ```bash
   pm2 start npm --name student-portal -- start
   pm2 save
   pm2 startup   # copy-paste the command it prints, then press Enter
   ```
8. **Put Nginx in front** so it's reachable on the standard web port 80 instead of
   3000:
   ```bash
   sudo apt-get install -y nginx
   sudo tee /etc/nginx/sites-available/portal > /dev/null <<'EOF'
   server {
       listen 80;
       server_name _;
       location / {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   EOF
   sudo ln -s /etc/nginx/sites-available/portal /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl restart nginx
   ```
9. Visit `http://<your-vm-public-ip>` — your portal is live. For a free HTTPS
   certificate, point a free subdomain (e.g. from [DuckDNS](https://www.duckdns.org))
   at the VM's IP, then run `sudo apt install certbot python3-certbot-nginx && sudo certbot --nginx`.

Files written to `data/` and `public/branding/` live directly on the VM's own disk,
so they survive reboots and redeploys automatically — no extra volume setup needed.

---

### Option C — Render / Railway free web service (quickest, but demo-only)

Both platforms let you deploy straight from a GitHub repo in a few clicks and are
genuinely free to start, **but their free tiers don't include a persistent disk** —
the container's filesystem resets whenever the service restarts or sleeps from
inactivity. This means:
- The bundled sample `data/students.xlsx` (committed to your repo) will always be
  there after every restart, so student logins for the demo data keep working.
- Anything uploaded later through the **Admin Panel** (a real Excel file, a new
  logo) will be lost the next time the service restarts/sleeps.

This makes Option C fine for a **quick demo or trial** — push your real
`data/students.xlsx` and `public/branding/logo.*` directly into the git repo before
each deploy instead of using the admin upload, and redeploy whenever the school
updates the sheet. For real day-to-day admin uploads, use Option A or B instead.

**Steps (Render):**
1. Push the `student-portal` folder to a GitHub repository (commit `data/students.xlsx`
   and `public/branding/logo.*` too, so they ship with each deploy).
2. On https://render.com, click **New → Web Service**, connect the repo.
3. Build command: `npm install && npm run build`. Start command: `npm run start`.
4. Add environment variables `SESSION_SECRET`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SCHOOL_NAME`
   under the service's **Environment** tab.
5. Deploy — Render gives you a free `https://your-app.onrender.com` URL.

---

### Quick comparison

| Option | Cost | Persistent uploads? | Setup effort |
|---|---|---|---|
| A. Fly.io | Free tier | Yes, via mounted volume | Low–medium |
| B. Oracle Always Free VM | Free forever | Yes, it's a real VM disk | Medium |
| C. Render/Railway free web service | Free | No (demo data only) | Lowest |

---

## 10. Troubleshooting

**"Student records are not available yet" on login**
`data/students.xlsx` is missing. Run `npm run seed` for sample data, or upload a
real file via `/admin`.

**"We couldn't find a student record for this Gmail ID"**
The Gmail ID typed doesn't exactly match any row in the `Gmail ID` column of the
sheet. Check for typos, extra spaces, or that the student's row actually has a value
in that column.

**Admin login says "Admin password is not configured on the server"**
`ADMIN_PASSWORD` is missing from `.env.local`. Add it and restart the dev server
(`Ctrl+C` then `npm run dev`) — Next.js only reads `.env.local` at startup.

**Logo or newly uploaded Excel file isn't showing up**
Make sure the server process actually has write permission to the `data/` and
`public/branding/` folders. On a VPS, check folder ownership (`ls -la`) matches the
user running the Node process.

**"The edge runtime does not support Node.js 'path' module" in the terminal**
This was a bug in earlier copies of the project where `middleware.ts` pulled in
`src/lib/constants.ts` (which uses Node's `path` module) — Next.js runs middleware on
the lightweight Edge runtime, which can't load Node built-ins. It's fixed by keeping
cookie-name constants in a separate, dependency-free `src/lib/cookies.ts` that
`middleware.ts` imports instead. If you still see this error, make sure
`src/middleware.ts` imports from `"@/lib/cookies"`, not `"@/lib/constants"`.

**Port 3000 already in use**
Run on a different port: `PORT=3001 npm run dev`

**Changes to `.env.local` don't seem to apply**
Restart the dev/production server — environment variables are only loaded when the
Node process starts.

---

## 11. Quick command reference

```bash
npm install       # install dependencies (once)
npm run seed       # (re)generate sample data/students.xlsx
npm run dev         # start local development server
npm run build       # create a production build
npm run start        # run the production build
```

---

Need more detail on how the Excel data model or security works? See `README.md` in
the same folder for the full technical breakdown.
