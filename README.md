# Combined IT Digital Card Backend

Express + MongoDB backend for the Combined IT digital business card dashboard.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB Atlas database access
- Firebase project API key for admin token verification

## Local Setup

1. Clone the repository.

```bash
git clone https://github.com/zabirarkam27/combinedit-project-zarif-server.git
cd combinedit-project-zarif-server
```

2. Install dependencies.

```bash
npm install
```

3. Create the local environment file.

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

4. Fill in `.env`.

```env
PORT=5000
MONGODB_URI=
DB_USER=
DB_PASS=
FIREBASE_API_KEY=
ADMIN_EMAILS=
FALLBACK_API_BASE=https://digital-visiting-card-server.vercel.app
```

Use either `MONGODB_URI` or `DB_USER` and `DB_PASS`. `MONGODB_URI` is recommended.

`ADMIN_EMAILS` should be a comma-separated list, for example:

```env
ADMIN_EMAILS=owner@example.com,admin@example.com
```

5. Start the local server.

```bash
npm start
```

The API should run at:

```text
http://localhost:5000
```

## API Routes

Main resources are mounted under:

```text
/products
/orders
/admin-profile
/marketing-tools
/landing-pages
```

Admin write actions require a Firebase bearer token from an allowed admin email.

## Frontend

Frontend repository:

```text
https://github.com/zabirarkam27/combinedit-project-zarif
```

For local frontend development, set this in the frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:5000
```

## Deployment

This repo includes `vercel.json` and an `api` entry for Vercel deployment.

Set all required environment variables in Vercel before deploying:

- `MONGODB_URI`
- `FIREBASE_API_KEY`
- `ADMIN_EMAILS`
- `FALLBACK_API_BASE` if needed

## Security Notes

- Do not commit `.env`.
- Keep `.env.example` free of real credentials.
- Rotate MongoDB and Firebase credentials if they were ever exposed.
