# Full-Stack Web Architecture Documentation

## 1. Executive Architecture Overview

The Campus Ministries System implements a decoupled client-server architecture.
The frontend is a React Single Page Application (SPA) served separately from the backend API.
All application data flows through a stateless HTTP API: the frontend sends requests to the backend, the backend handles business logic and database operations, then returns JSON responses to the client.

Key flow:
- User interacts with the frontend UI in the browser.
- Frontend sends REST requests to the Express backend.
- Backend validates requests, enforces authentication/authorization, and reads/writes data in MongoDB.
- Backend may also send email notifications via SMTP or email preview mode.
- The frontend renders updated state and feedback in response to API results.

The architecture is designed for local-premises or containerized server deployment using Docker Compose.

## 2. Frontend (Client-Side) Architecture

### Core Responsibilities
- UI and UX rendering for students, formators, and admins.
- Client-side routing and page navigation.
- API communication and state updates.
- Toast notifications for user feedback.

### Technologies
- React 18
- Vite
- Tailwind CSS
- React Router DOM
- React Context API
- Axios
- React Hot Toast
- Google OAuth client

### Frontend Structure

```text
frontend/
├── public/            # Static public assets
├── src/
│   ├── components/    # Reusable UI and page components
│   ├── context/       # React context providers (AuthContext)
│   ├── services/      # API client configuration and helpers
│   ├── App.jsx        # Application routing and main layout
│   └── index.jsx      # App bootstrap
├── Dockerfile         # Frontend container build definition
├── package.json
└── vite.config.js
```

### Client-Side Features
- Role-specific dashboards for admin, staff/formator, and students.
- Protected routes using auth state from React Context.
- Form handling for login, registration, profile updates, evaluations, and recollection participation.
- Notification UI components and toast feedback.
- API client configured via `frontend/services/api.js`, using `VITE_API_URL`.

## 3. Backend (Server-Side) Architecture

### Core Responsibilities
- Authentication and authorization.
- Business logic for evaluations, recollections, user management, certificates, and reports.
- Database persistence and query handling.
- Integration with email transport and Google OAuth.

### Technologies
- Node.js 20
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs for password hashing
- nodemailer for email delivery
- qrcode for certificate generation

### Architectural Pattern
The backend follows a layered API architecture with the following responsibilities:
- Routing layer: Express routes handle incoming HTTP requests at `/api/auth`, `/api/student`, `/api/formator`, `/api/admin`, `/api/evaluation`, etc.
- Controller/route logic: Each route validates input and decides how to process a request.
- Model/data layer: Mongoose models define MongoDB schemas and perform persistence operations.
- Service-like helper logic: Reuse functions exist in route modules and `services/` for shared actions such as email notification.

### Backend Structure

```text
backend/
├── models/            # Mongoose schemas and models
├── routes/            # Express route handlers
├── services/          # Shared service utilities (email, etc.)
├── Dockerfile
├── package.json
└── server.js          # Application entrypoint
```

### Authentication & Authorization
- Login and registration use JWT tokens issued by the backend.
- Tokens are stored in the browser client and attached to `Authorization: Bearer` requests.
- APIs are protected by middleware that verifies JWT validity.
- Role-based access control is enforced in route modules for admin, staff, and students.

## 4. Data Layer (Database & Caching)

### Primary Database
- MongoDB 6
- Mongoose ODM maps application data to MongoDB documents.

### Data Entities
Key collections include:
- `users` for admin, staff/formator, and student accounts
- `recollections` for schedules and participation data
- `certificateTemplates`, `certificateRecommendations`, and issued certificates
- `evaluations` and submission records

### Schema Strategy
- Schemas are defined in `backend/models/`.
- Relations are modeled using references and embedded fields as appropriate.
- Indexing should be applied for frequent query fields such as `email` or role-based lookups.

### Notes for Production
- Current system does not include a dedicated cache layer such as Redis.
- For local-premises production, MongoDB can be hosted as a standalone service or replica set.

## 5. Infrastructure, DevOps & Deployment

### Current Deployment Approach
The project is configured to run with Docker Compose for local-premises or on-prem server deployment.

`docker-compose.yml` defines:
- `db`: MongoDB container exposed on `27017`
- `backend`: Node/Express service exposed on `5000`
- `frontend`: Vite frontend service exposed on `3000`

Environment variables are injected into both backend and frontend containers.

### Recommended Deployment Layers

| Layer | Technology | Description |
|---|---|---|
| Frontend hosting | Docker/Vite container | Serves React app on port 3000 for local-premises use |
| Backend hosting | Docker/Node container | Serves API on port 5000 |
| Database | MongoDB container | Local data persistence |
| Containerization | Docker Compose | Simple local-premises orchestration |
| Reverse proxy | Nginx (recommended) | SSL termination and routing to frontend/backend |

### Production Readiness Notes
- The current frontend Dockerfile uses `npm start` to run Vite in development mode.
- For a production-ready server, build the frontend with `npm run build` and serve static files with a proper web server or static host.
- Use environment-specific `.env` files and secure secrets management.

## 6. Security Architecture

### Authentication & Secrets
- JWT secrets are configured via environment variables.
- No credentials should be hardcoded in source.
- SMTP credentials and Google OAuth client IDs must be injected at runtime.

### API Security
- CORS is enabled on the backend via `cors()` in `server.js`.
- Role-based route protection is enforced across authenticated endpoints.
- Passwords are hashed using `bcryptjs`.

### Data Protection
- Sensitive data is transmitted over HTTPS in production.
- Input validation and error handling prevent malformed requests.
- The backend should be hardened on local-prem servers with proper firewall and network controls.

## 7. API Design Contract

### Base URL
- Local development: `http://localhost:5000/api`
- Containerized local-premises deployment: `http://<server-host>:5000/api`

### RESTful Principles
The application uses standard REST conventions and JSON payloads.

### Common Response Patterns
- `200 OK` — Successful retrieval or update.
- `201 Created` — Successful resource creation.
- `400 Bad Request` — Validation failure or malformed input.
- `401 Unauthorized` — Missing or invalid authentication.
- `403 Forbidden` — Authenticated user lacks permission.
- `500 Internal Server Error` — Unexpected backend failure.

### Primary Endpoints
- `POST /api/auth/login` — Authenticate user credentials.
- `POST /api/auth/google` — Authenticate with Google sign-in.
- `POST /api/auth/register` — Register new accounts.
- `GET /api/student/dashboard` — Fetch student dashboard data.
- `POST /api/student/recollections/:id/participate` — Register student for recollection.
- `POST /api/evaluation/...` — Manage evaluation creation and participation.
- `POST /api/admin/recollections` — Create recollection schedules.

## 8. Local-Premises Transition Readiness

This system is ready for local-premises deployment with Docker Compose, provided the following are configured:
- Secure environment variables for `MONGO_URI`, `JWT_SECRET`, SMTP, and Google OAuth
- Proper port mapping and firewall rules for the server
- Optional Nginx or reverse proxy for SSL and routing
- Optional static production frontend build for better performance

### Recommended Next Steps
1. Configure production-grade environment variables in an `.env` file or secrets manager.
2. Replace Vite dev-server deployment with a built static frontend served by a production web server.
3. Harden MongoDB access and use a dedicated data volume for persistence.
4. Add monitoring/logging for backend and database health.

---

This document is tailored to the current Campus Ministries System stack and can be extended with diagrams, sequence flows, and deployment checklists as needed.