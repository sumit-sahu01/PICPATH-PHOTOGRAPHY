# PicPath Photography

**Find a location, plan the shoot and keep the photographs together.**

![React](https://img.shields.io/badge/React-18-087ea4) ![Express](https://img.shields.io/badge/Express-5-333333) ![MongoDB](https://img.shields.io/badge/MongoDB-8.0.16-137547) ![Docker](https://img.shields.io/badge/Docker-Compose-2463eb)

[Modes](#modes) · [Setup](#setup) · [Architecture](#architecture) · [API](#api) · [Verification](#verification) · [Operations](#operations) · [Credits](#credits)

Scouting locations, saving pose references and tracking equipment often involve several tools. PicPath brings those tasks into a single responsive workspace. Explore Indian destinations on a Leaflet map, bookmark poses, build checklists and organize a private gallery. The camera guide, inspiration library, simulated assistant and sample weather forecasts work without paid services.

![Guest dashboard](docs/dashboard.png)

## Classroom demonstration

1. Open the dashboard as a guest. Save a location, favourite a pose and refresh to show browser persistence.
2. Open **My Profile → New collection** and create a collection. Use **Photo Planner** to add a shoot with a checklist.
3. Choose **Signup**, create an account and accept the guest merge. No OTP is needed.
4. Edit the profile and rename the collection. Tick a checklist item, sign out and sign back in to show that the changes persist.
5. Remove a favourite or delete the demo plan. Open [health](http://localhost:5000/api/health) to show the database connection.

### How it works

React displays the same pages in both modes. For guests, the app reads and writes LocalStorage. For signed-in users, Express checks the JWT cookie and session before loading the user's MongoDB document. The browser sends the updated workspace with its revision on each save. Mongoose updates the matching account, and React displays the saved result. Docker runs only MongoDB.

## Modes

- **Guest** opens by default. Public screens are available without registration. The guest profile, preferences, collections, photos, favourites and shoot plans use browser storage under `picpath-guest-v2`. Anyone sharing the browser profile can see those saves. Storage quotas apply.
- **Registered** users choose Signup or Login. Signup takes a name, email, password and confirmation. There is no OTP or verification step. Use 10 or more characters and at most 72 UTF-8 bytes. Sign out from the avatar menu to return to guest mode.
- **Merge** is optional on signup or login. A confirmation offers to combine favourites, saved inspiration, recent locations, collections, plans and gallery items. Lists use set union and records use IDs. A conflicting record aborts the merge. Guest saves are cleared only after successful synchronization if the local snapshot is unchanged. Guest profile, preferences and activity remain local. Declining leaves guest saves in place. The legacy seeded `picpath-demo-india-v1` key is untouched and excluded from import.

## Setup

Use a current Node 22 LTS patch or Node 24 LTS, compatible npm, Docker Desktop or Engine with Compose and Git. Start Docker first. Reserve localhost ports 5173, 5000 and 27018.

```sh
git clone https://github.com/sumit-sahu01/PICPATH-PHOTOGRAPHY.git
cd PICPATH-PHOTOGRAPHY
npm run setup
docker compose ps
npm run dev
```

Setup creates missing environment files with random secrets, installs dependencies and runs `docker compose up -d --wait`. Run setup before starting Compose on a fresh checkout. Development runs Vite and Express together. Open [PicPath](http://localhost:5173) and [API health](http://localhost:5000/api/health). After stopping the web processes, MongoDB continues running. Use `docker compose stop mongo` to pause it.

| Configuration | Purpose |
| --- | --- |
| .env | VITE_API_BASE_URL defaults to /api. MONGO_ROOT, APP_PASSWORD and TEST_PASSWORD initialize Docker users. |
| backend/.env | MONGODB_URI and TEST_URI select separate databases. JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be distinct. Expiries default to 15m and 7d. |
| Runtime | PORT defaults to 5000. FRONTEND_URL is the exact browser origin. MAX_FILE_SIZE_MB defaults to 10. UPLOAD_DIR is relative to the project root. |

Use the example files as references. Keep generated files private and backed up. Setup preserves existing files. Docker initialization runs once per empty volume. Changing an environment value alone will not rotate an existing database password. Use the same origin for the frontend and /api, including photo URLs.

## Architecture

```mermaid
flowchart LR
  Browser --> React[React Router and AppContext]
  React -->|Guest| LocalStorage
  React -->|Fetch via Vite proxy| Express
  Express --> Auth[Session and validation middleware]
  Auth --> Routes[Account and workspace routes]
  Routes --> Mongoose --> Mongo[(Docker MongoDB)]
  Routes --> Sharp --> Disk[Private photo directory]
```

```mermaid
sequenceDiagram
  participant UI
  participant API
  participant MongoDB
  UI->>API: GET auth/session
  API-->>UI: Guest or current account
  UI->>API: Optional signup or login
  API->>MongoDB: Create or validate user and create session
  API-->>UI: HttpOnly cookies and workspace
  opt User approves guest merge
    UI->>API: PUT workspace with revision
    API-->>UI: Updated revision
  end
  UI->>API: POST auth/refresh on access expiry
  API->>MongoDB: Rotate refresh digest atomically
  UI->>API: POST auth/logout
  API-->>UI: Revoke session and clear cookies
```

| Collection | Data and relationships |
| --- | --- |
| users | Unique normalized email, bcrypt hash, password version, revision and embedded workspace. Profile, gallery, plans with checklists, collection names, bookmarks, activity and preferences share one revision. |
| sessions | Indexed owner referencing users, refresh digest, version and TTL expiry. Multiple devices can sign in. |
| photos | UUID, indexed user owner, byte size and timestamps. Gallery and avatar references resolve through authorized routes. |

All models have timestamps. A conditional workspace write checks the session owner and revision. A stale client gets HTTP 409 and must reload. Deleting a collection keeps its photos. Removing the final workspace reference to a photo removes its file and metadata.

```text
src/           React pages, layouts, components, context and catalog
public/        bundled photography
scripts/       asset preparation
backend/
  server.js    Start Express and handle shutdown
  app.js       HTTP configuration, health check and photo routes
  config/      Connect to MongoDB
  models/      Mongoose models and input schemas
  routes/      Account and authentication endpoints
  controllers/ Save workspace edits and manage photo references
  middleware/  Check the current session
  utils/       Sign and verify tokens, set cookies and format responses
docs/          Playwright screenshots
docker-compose.yml
```

The browser uses React, Vite, Tailwind, Framer Motion, Lucide and React Leaflet. Express uses Mongoose, Zod, bcryptjs, JWT, Helmet, restricted CORS, rate limits, Multer and Sharp. Password changes revoke prior sessions. Cookies are HttpOnly and SameSite Lax with Secure in production. Mutations require a custom header and enforce the configured origin when present. JSON is limited to 1 MiB. The upload endpoint checks media type and decoding, limits pixels and re-encodes as JPEG.

## API

Paths are relative to `/api`. Include credentials and `X-PicPath: 1` on writes. Errors use `{"error":"message"}`.

| Method and path | Behavior |
| --- | --- |
| GET /health | Public readiness, 200 or 503 |
| GET /auth/session | Public session probe, null for a new guest |
| POST /auth/signup | name, email, password, confirmPassword. Returns 201 and signs in |
| POST /auth/login | email and password |
| POST /auth/refresh | Rotate cookies with a valid refresh cookie |
| POST /auth/logout | End current session |
| GET /auth/me | Current account and workspace |
| GET, PATCH /users/profile | Read or update profile fields. Use workspace for uploaded avatar references |
| PATCH /users/change-password | currentPassword and password |
| GET, PUT /workspace | Read or replace private state with id, rev and state |
| POST /photos | Multipart field photo, JPEG, PNG or WebP. Returns src |
| GET, DELETE /photos/:id | Read an owned image or discard an unreferenced upload |

Example from a signed-in browser on the application origin

```js
const response = await fetch('/api/users/profile', {
  method: 'PATCH',
  headers: {'Content-Type': 'application/json', 'X-PicPath': '1'},
  body: JSON.stringify({location: 'Jaipur'})
})
const profile = await response.json()
```

A healthy GET /api/health returns `{"ok":true}`. Incorrect credentials return HTTP 401 with `{"error":"Incorrect email or password"}`.

## Verification

Keep the frontend running for the browser suite. The default Playwright channel is msedge. Set BROWSER to chrome for installed Google Chrome. Tests select picpath_test with a separate database user. Browser requests to /api are routed to an isolated Express listener. Test uploads use backend/uploads/test. Runs create random test accounts and leave test fixtures for inspection.

| Command | Local result |
| --- | --- |
| npm test | 26 Node test runner and Supertest API cases plus 3 guest merge cases passed |
| npm run e2e | One Playwright workflow passed in Edge |
| npm run lint | ESLint passed |
| npm run build | Vite production build passed |

The browser workflow covers guest navigation, mobile width, map mounting, favourites, planning, collection creation, guest continuation, signup, migration, session restoration, logout, login, profile editing and gallery upload. The API suite covers isolation, invalid credentials, token rotation, validation, revisions and deletion. A separate local review account retained its database ID across a backend restart, MongoDB restart and container recreation with the same volume.

![Registered planner](docs/planner.png)

<img src="docs/mobile.png" width="300" alt="Mobile guest dashboard">

## Operations

The pinned official mongo:8.0.16 container uses the Compose network, restart policy unless-stopped and localhost port 27018. The picpath_data and picpath_config volumes persist independently of container lifetime. The app and test users each have readWrite on only their own database. A mongosh health check authenticates as the app user.

For connection issues check `docker compose ps`, `docker compose logs --tail 40 mongo` and `docker volume ls --filter name=picpath`. Check Docker readiness, port conflicts and preserved credentials. Never discard a volume to solve a login failure.

### Backup and recovery

Pause writes and back up the private upload directory alongside the database. In a POSIX shell with the Compose project selected, the following creates an archive and restores into a separate recovery database for inspection. Keep archives outside the repository. These recovery instructions were not exercised during local QA.

```sh
docker compose exec -T mongo sh -c 'mongodump -u admin -p "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --db picpath --archive=/tmp/picpath.gz --gzip'
docker compose cp mongo:/tmp/picpath.gz ../picpath.gz
docker compose cp ../picpath.gz mongo:/tmp/restore.gz
docker compose exec -T mongo sh -c 'mongorestore -u admin -p "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --gzip --archive=/tmp/restore.gz --nsFrom="picpath.*" --nsTo="picpath_recovery.*"'
```

Verify counts, ownership and files before any cutover. Invalidate restored sessions and rotate secrets.

### Deployment and limitations

Serve dist over HTTPS and reverse proxy /api to the loopback Express listener. Run `node --env-file=backend/.env backend/server.js` from the repository root with production secrets, NODE_ENV=production and a matching FRONTEND_URL. Keep MongoDB and uploads private on durable storage. Review trusted proxy settings and shared rate limiting before scaling. Never serve the project directory.

Guest storage has a browser quota. Registered workspaces sync on load and save, without live collaboration. Very large libraries will need pagination and incremental writes. Interrupted uploads can leave unreferenced files. A cleanup job, broader browser coverage and tested restoration are future improvements. Map tiles need internet access. Assistant guidance and forecasts are simulated. No account recovery or public profile sharing is included.

## Credits

Contribute focused changes with tests, run the checks above and include screenshots for interface changes. Keep credentials and personal media out of Git. The original checkout contained no standalone project license. Third-party assets retain their own terms.

## India location data and map

The discovery catalog contains 88 India destinations across 19 states and union territories. Coordinates use the GeoNames geographical database; large regions and landmarks use a representative nearby center. Map imagery comes from OpenStreetMap's standard tile service and is attributed in the map. See the [GeoNames data license](https://www.geonames.org/terms.html) and [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/) before changing data sources or tile behavior.

## Photography

Photos are bundled in `public/images` for reliable offline display. The original Unsplash image identifiers are listed in `scripts/fetch-assets.py`. The banner combines a [photographer on a mountain](https://unsplash.com/photos/silhouette-photography-of-person-seating-on-rock-in-front-of-mountains-IZ1MgnHQKms) with a [mountain landscape](https://images.unsplash.com/photo-1506905925346-21bda4d32df4). The photographer photo is color graded for the banner. The profile portrait is cropped from [Tarikul Raana's photograph](https://unsplash.com/photos/a-man-wearing-sunglasses-and-a-black-shirt-cPrYrZpPwsI). See the [Unsplash License](https://unsplash.com/license) for usage terms.

To fetch the original photos again, run `python3 scripts/fetch-assets.py`. The prepared banner and avatar are already included.
