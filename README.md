# GuardBoard

GuardBoard is a team task board built with React, Express, and [GuardKit](https://github.com/aminkhandev92/guardkit). It demonstrates GuardKit’s validation, authentication, role checks, security middleware, uploads, pagination, caching, and logging.

> **Development demo:** GuardBoard is under development. It uses in-memory task data and a single demo admin account. Don’t use it to store real or sensitive information.

## Features

- Sign in with a demo admin account using a GuardKit Bearer token.
- Create and delete tasks, and move them between board columns.
- Validate task input with GuardKit.
- Attach and download JPEG or PNG images.
- Apply security headers, CORS, rate limiting, and JSON body limits.
- Paginate task lists, cache them briefly, and log API requests.

## Requirements

- Node.js 22.12 or later.
- npm.
- The GuardKit repository cloned beside GuardBoard.

## Setup

GuardKit is not published on npm yet. Clone both repositories into the same parent folder so GuardBoard can use GuardKit as a local dependency:

```text
projects/
├── guardkit/
└── guardboard/
```

Build GuardKit first:

```powershell
cd guardkit
npm ci
npm run build
```

Then install GuardBoard:

```powershell
cd ../guardboard
npm ci
```

Create a `.env` file in the GuardBoard root using `.env.example` as a template. Set these values:

- `GUARDBOARD_JWT_SECRET`: generate a private secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`.
- `GUARDBOARD_ADMIN_EMAIL`: the demo admin email.
- `GUARDBOARD_ADMIN_PASSWORD`: a private demo password with at least eight characters.
- `PORT`: leave this as `3001` for local development.

Keep `.env` private. It is excluded from Git.

## Run locally

Open two terminals in the GuardBoard root.

In the first terminal, start the API:

```powershell
npm run dev:api
```

In the second terminal, start the React app:

```powershell
npm run dev:web
```

Open the local address printed by Vite, usually `http://localhost:5173`. Sign in with the admin email and password from `.env`.

## Checks and build

Run these commands from the GuardBoard root:

```powershell
npm run check
npm run build
```

## Project layout

- `apps/api` — Express API using GuardKit.
- `apps/web` — React and TypeScript frontend.
- `apps/api/uploads` — local uploaded images; excluded from Git.

## Demo limitations

- Tasks and attachment metadata are stored in memory and reset when the API restarts.
- Uploaded image files are stored locally and aren’t shared across machines.
- The demo has one admin account; it doesn’t include user registration or a database.
- The access token is kept in the browser’s memory and clears when the page reloads.
- Uploads are limited to JPEG and PNG, and GuardKit checks the client-reported MIME type rather than inspecting file signatures.
- The application is for local learning and demonstration, not production deployment.
