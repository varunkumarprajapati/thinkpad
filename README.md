# ThinkPad

ThinkPad is a full-stack Google Keep-inspired notes application for creating, organizing, searching, and managing personal notes. The original JavaScript codebase was created in October 2024 and has since been migrated and extended with TypeScript, feature-based server modules, strict validation, dependency injection, background email processing, and a Redux Toolkit client.

The project uses React and Vite on the client and Node.js, Express, MongoDB, Redis, BullMQ, Mongoose, Zod, and Nodemailer on the server. AI features are not used in this project.

## Features

### Notes

- Create, edit, and delete notes
- Archive and pin notes
- Assign note colors and labels
- Add reminder dates
- Filter notes by archive state, pin state, color, and label
- Retrieve the distinct colors used by the signed-in user
- Search-oriented UI and dedicated archive/common/search note views

### Authentication and users

- User registration and login
- Passwords hashed with bcrypt
- JWT-based cookie authentication
- Email verification
- Forgot-password and password-reset flows
- Redis-backed access-token session management
- Get, update, and delete the authenticated user profile

### Email module

- Gmail and Ethereal SMTP providers
- Provider selection through `EMAIL_PROVIDER`
- BullMQ queue and worker-based email processing
- Verification, password-reset, and welcome email templates
- Email templates and provider services separated by responsibility
- Public email module exports through `server/src/modules/email/index.ts`

### Architecture and developer experience

- Feature-based server modules for auth, email, notes, and users
- Strict TypeScript configuration with Node.js-native development
- Zod environment and request validation
- Validation middleware that parses params, query, and body and stores one validated result in `res.locals`
- Global HTTP and not-found error handling
- Constructor dependency injection in application services
- Mongoose models and Redis integration
- SOLID/OOP-oriented service, provider, controller, template, and worker boundaries
- Cookie-based CORS configuration for local and deployed clients
- Production build output generated in `server/dist`
- Postman-compatible API endpoints for manual API testing

## Project structure

```text
thinkpad/
├── client/                 # React 18 + Vite frontend
│   └── src/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       ├── store/
│       └── utils/
├── postman/                # ThinkPad Postman collection
│   └── collections/ThinkPad/
│       ├── Auth/
│       ├── Note/
│       └── User/
└── server/                 # TypeScript Node.js backend
    └── src/
        ├── config/
        ├── database/
        ├── middleware/
        ├── modules/
        │   ├── auth/
        │   ├── email/
        │   ├── notes/
        │   └── user/
        ├── types/
        ├── app.ts
        └── index.ts
```

## Requirements

- Node.js 24 or newer
- npm
- MongoDB
- Redis
- Gmail SMTP credentials or Ethereal SMTP credentials

## Development setup

### 1. Install dependencies

```bash
cd client
npm install

cd ../server
npm install
```

### 2. Configure the server

Create environment files from the example:

```bash
cd server
cp .env.example .env.development
```

Set these values in `server/.env.development`:

```dotenv
NODE_ENV=development
PORT=8080

DATABASE_URL=mongodb://127.0.0.1:27017/thinkpad
REDIS_URL=redis://127.0.0.1:6379

SECRET_KEY=replace-with-a-long-random-secret
ACCESS_TOKEN_EXPIRES_IN=86400000
CLIENT_URL=http://localhost:3000

EMAIL_PROVIDER=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=you@example.com
EMAIL_PASS=your-email-app-password
```

The server loads `.env.development` when `NODE_ENV=development` and `.env.production` when `NODE_ENV=production`. Environment variables are validated with Zod when the server starts.

- `EMAIL_PROVIDER` supports `gmail` or `ethereal`.
- For Gmail, use an account/app password supported by your SMTP setup.
- `ACCESS_TOKEN_EXPIRES_IN` is in milliseconds.
- MongoDB and Redis must be running before starting the backend.

### 3. Configure the client

Create `client/.env.development`:

```dotenv
VITE_API_URL=http://localhost:8080
```

### 4. Start MongoDB and Redis

Start them locally using the method for your operating system, or provide reachable MongoDB and Redis connection URLs.

### 5. Run the backend

```bash
cd server
npm run dev
```

The development server runs from `src/index.ts`, watches for changes, and listens on `PORT` (default `8080`).

### 6. Run the frontend

Open another terminal:

```bash
cd client
npm run dev
```

Vite serves the client at `http://localhost:3000`.

## Production setup

### 1. Configure production environment files

Create `server/.env.production` with the production MongoDB, Redis, secret key, client URL, and email credentials:

```dotenv
NODE_ENV=production
PORT=8080

DATABASE_URL=mongodb://...
REDIS_URL=redis://...

SECRET_KEY=replace-with-a-strong-production-secret
ACCESS_TOKEN_EXPIRES_IN=86400000
CLIENT_URL=https://your-client-domain.com

EMAIL_PROVIDER=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=mailer@example.com
EMAIL_PASS=your-production-email-password
```

Add the deployed client origin to the CORS configuration in `server/src/config/corsOptions.ts` if it is not already allowed.

### 2. Build and run the backend

```bash
cd server
npm install
npm run build
npm start
```

`npm run build` compiles strict TypeScript from `server/src` into `server/dist`. `npm start` runs `dist/index.js` with `NODE_ENV=production`.

### 3. Build and serve the frontend

```bash
cd client
npm install

# Set VITE_API_URL to the production API origin
npm run build
npm run preview
```

The Vite production files are written to `client/build`. Deploy that directory to a static host or reverse proxy, and ensure `VITE_API_URL` points to the production API origin.

## Available scripts

### Server

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the server in development watch mode |
| `npm run typecheck` | Type-check source files without generating output |
| `npm run build` | Compile TypeScript to `server/dist` |
| `npm start` | Run the compiled production server |

### Client

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `client/build` |
| `npm run preview` | Preview the production build locally |

## API overview

### Health

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | Health response |
| GET | `/health` | Health response |

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/` | Register a user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/verify-email?token=<token>` | Verify email |
| POST | `/api/auth/forgot-password` | Send a password-reset email |
| POST | `/api/auth/reset-password` | Reset password |
| GET | `/api/auth/logout` | Log out |

### Users

All user endpoints require authentication.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/users/me` | Get the current user |
| PATCH | `/api/users/update/me` | Update username or avatar |
| DELETE | `/api/users/delete/me` | Delete the current user |

### Notes

All note endpoints require authentication.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/notes/` | List notes and optional filters |
| POST | `/api/notes/create` | Create a note |
| PATCH | `/api/notes/update/:id` | Update a note |
| DELETE | `/api/notes/delete/:id` | Delete a note |
| GET | `/api/notes/distinct/colors` | Get distinct note colors |

Use the request body, params, and query schemas with Zod as the source of truth for accepted values. Validation failures are returned as a single structured validation error.

## Postman testing

The repository includes the ThinkPad Postman collection in `postman/collections/ThinkPad`, organized into Auth, Note, and User folders. Open the collection in Postman or use the VS Code/Cursor Postman integration to run it.

The collection uses a `URL` collection variable. Set it to:

```text
http://localhost:8080
```

Replace example tokens and note/user IDs in the requests with values generated by the running API. Run the login request before protected requests because authentication uses an HTTP-only `access_token` cookie.

## License

ISC
